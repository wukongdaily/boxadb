// ── 实时画面：scrcpy-server v5.1 协议（视频通道）+ WebCodecs 硬解 ──
// 画面走 scrcpy 的 H.264 流（1080p/30fps 档），按键复用现有 keyevent 通道，
// 因此不需要控制 socket —— 服务端以 control=false 启动，只 accept 一路视频。
// 协议依据 v5.1 源码逐条核对：
//   tunnel_forward=true → 服务端 bind localabstract:scrcpy_<scid:08x>，按 video 顺序 accept
//   视频流 = [1B dummy][64B 设备名][帧...]
//   帧头 12B 大端：8B pts_and_flags（bit63 会话包 / bit62 配置包 / bit61 关键帧）+ 4B 负载长度
//   负载是 Annex-B H.264 → 转 AVCC 喂 WebCodecs
import { t } from './i18n.js';

const SERVER_PATH = '/data/local/tmp/boxadb-scrcpy-server.jar';   // ART 按 .jar 后缀识别 dex 包，无后缀会 ClassNotFoundException
const SERVER_VER = '5.1';
const QUALITY = {
  std:  { size: 1920, rate: 8000000, fps: 30 },   // 1080p/30fps
  soft: { size: 1280, rate: 2500000, fps: 15 },   // 弱盒子：720p/15fps，编码器压力小一半
};

export function webcodecsOk() {
  return typeof VideoDecoder !== 'undefined' && typeof VideoFrame !== 'undefined';
}

// 从 document.baseURI 取内置服务端（Pages 子路径 / 容器根路径都对）
async function fetchServerBytes() {
  const url = new URL('assets/scrcpy-server', document.baseURI).href;
  const r = await fetch(url);
  if (!r.ok) throw new Error(t('mv.noAsset') + ' HTTP ' + r.status);
  return new Uint8Array(await r.arrayBuffer());
}

// 最小「精确读」包装：ADB socket 的 readable 是任意分块的字节流
function makeReader(readable) {
  const rd = readable.getReader();
  let buf = new Uint8Array(0);
  return {
    async exactly(n) {
      while (buf.length < n) {
        const { done, value } = await rd.read();
        if (done) throw new Error(t('mv.died'));
        const nb = new Uint8Array(buf.length + value.length);
        nb.set(buf); nb.set(value, buf.length); buf = nb;
      }
      const out = buf.subarray(0, n); buf = buf.subarray(n); return out;
    },
    cancel() { try { rd.cancel(); } catch {} },
  };
}

// Annex-B → NAL 数组
function nalUnits(data) {
  const pos = [];
  for (let i = 0; i + 2 < data.length; i++) {
    if (data[i] === 0 && data[i + 1] === 0 && data[i + 2] === 1) { pos.push([i, 3]); i += 2; continue; }
    if (data[i] === 0 && data[i + 1] === 0 && data[i + 2] === 0 && i + 3 < data.length && data[i + 3] === 1) { pos.push([i, 4]); i += 3; }
  }
  const out = [];
  for (let k = 0; k < pos.length; k++) {
    const start = pos[k][0] + pos[k][1];
    const end = k + 1 < pos.length ? pos[k + 1][0] : data.length;
    if (end > start) out.push(data.subarray(start, end));
  }
  return out;
}

// SPS/PPS → avcC（WebCodecs description）
function buildAvcC(nals) {
  const sps = nals.find(n => (n[0] & 0x1f) === 7);
  const pps = nals.find(n => (n[0] & 0x1f) === 8);
  if (!sps || !pps) return null;
  const b = new Uint8Array(11 + sps.length + pps.length);
  let o = 0;
  b[o++] = 1; b[o++] = sps[1]; b[o++] = sps[2]; b[o++] = sps[3];
  b[o++] = 0xff; b[o++] = 0xe1;
  b[o++] = sps.length >> 8; b[o++] = sps.length & 0xff; b.set(sps, o); o += sps.length;
  b[o++] = 1; b[o++] = pps.length >> 8; b[o++] = pps.length & 0xff; b.set(pps, o);
  const hex = (x) => x.toString(16).padStart(2, '0');
  return { desc: b, codec: 'avc1.' + hex(sps[1]) + hex(sps[2]) + hex(sps[3]) };
}

// Annex-B 帧 → AVCC 帧（每 NAL 前缀 4 字节长度）
function annexBToAvcc(data) {
  const nals = nalUnits(data);
  let size = 0; for (const n of nals) size += n.length + 4;
  const out = new Uint8Array(size); let o = 0;
  for (const n of nals) {
    out[o++] = n.length >>> 24; out[o++] = (n.length >>> 16) & 0xff;
    out[o++] = (n.length >>> 8) & 0xff; out[o++] = n.length & 0xff;
    out.set(n, o); o += n.length;
  }
  return out;
}

let active = null;   // 同一时刻只允许一路投屏
// ?diag=1 面板读这里：投屏到底卡在哪一段，一目了然
const mvDiag = { running: false, stage: '', scid: '', fed: 0, decoded: 0, bytes: 0, config: 0, startedAt: 0, lastErr: '' };
export function getMirrorDiag() { return Object.assign({}, mvDiag, active ? {} : { running: false }); }

// 返回 { stop(), info } ；onFrame(VideoFrame) 负责画与 close
export async function startMirror({ onFrame, onInfo, onStats, onLog, quality }) {
  mvDiag.stage = 'begin';
  if (!webcodecsOk()) throw new Error(t('mv.noCodec'));
  if (active) await stopMirror();
  const { adbHandle, pushFileToDevice, shell } = await import('./tango.js');
  const a = adbHandle();
  if (!a) throw new Error(t('mv.notConn'));

  // 服务端用有符号 parseInt(hex) 解析 scid：>0x7FFFFFFF 会直接 NumberFormatException 崩掉（实测一半概率）
  let scid = (Math.floor(Math.random() * 0x7ffffffe) + 1).toString(16).padStart(8, '0');
  mvDiag.stage = 'go';
    Object.assign(mvDiag, { running: true, scid, fed: 0, decoded: 0, bytes: 0, config: 0, startedAt: Date.now(), lastErr: '' });
  const q = QUALITY[quality] || QUALITY.std;
  let sockName = 'localabstract:scrcpy_' + scid;

  // 1) 推送服务端（大小一致就跳过，734KB 不该每次重推）
  mvDiag.stage = 'fetch';
  const bytes = await fetchServerBytes();
  onLog && onLog(t('mv.pushing'));
  // 不做 stat 跳过：Chromecast 类盒子会随时清 /data/local/tmp，stat 与启动之间被清一次
  // 就是「服务端起不来→重试→多等十几秒」。局域网重推 734KB 只要一两秒，每次直推更稳。
  mvDiag.stage = 'push';
  await pushFileToDevice(SERVER_PATH, bytes);

  // 2) 拉起服务端；exec 流保持打开 = 进程存活，关掉即回收
  const cmd = `CLASSPATH=${SERVER_PATH} app_process / com.genymobile.scrcpy.Server ${SERVER_VER} ` +
    `log_level=info audio=false video=true control=true tunnel_forward=true send_dummy_byte=true ` +
    `max_size=${q.size} video_bit_rate=${q.rate} max_fps=${q.fps} scid=${scid} > /dev/null 2>&1`;
  mvDiag.stage = 'launch';
  let launch = await a.createSocket('exec:' + cmd);
  const drain = (async () => { try { const r = launch.readable.getReader(); for (;;) { const { done } = await r.read(); if (done) break; } } catch {} })();

  // 3) 连视频通道。每次尝试换新 scid 重拉：createSocket 的超时 race 有个实测陷阱——
  //    迟到的 OPEN 成功会悄悄占掉服务端 accept，孤儿连接把 dummy/视频吞掉，
  //    「正主」连到的其实是 control 通道，永远读不到数据。新 scid = 新服务端，孤儿作废。
  onLog && onLog(t('mv.launching'));
  const withTimeout = (pr, ms) => Promise.race([pr, new Promise((_, rej) => setTimeout(() => rej(new Error('sock-timeout')), ms))]);
  let video = null;
  for (let attempt = 1; attempt <= 3 && !video; attempt++) {
    // adbd 对不存在的 abstract socket 是毫秒级拒绝，不会挂——直接等服务端起来再连
    await new Promise(r => setTimeout(r, 1200));
    try { video = await a.createSocket(sockName); } catch (e) { video = null; }
    if (video) break;
    mvDiag.stage = 'retry' + attempt;
    try { launch.close().catch(() => {}); } catch {}
    await new Promise(r => setTimeout(r, 400));
    await pushFileToDevice(SERVER_PATH, bytes);              // 可能被盒子清理器删了
    scid = (Math.floor(Math.random() * 0x7ffffffe) + 1).toString(16).padStart(8, '0');
    mvDiag.scid = scid;
    sockName = 'localabstract:scrcpy_' + scid;
    launch = await a.createSocket('exec:' + cmd.replace(/scid=[0-9a-f]+/, 'scid=' + scid));
    (async () => { try { const rr = launch.readable.getReader(); for (;;) { const d = await rr.read(); if (d.done) break; } } catch {} })();
  }
  if (!video) { try { launch.close().catch(() => {}); } catch {} throw new Error(t('mv.noStart')); }

  mvDiag.stage = 'sock-ok';
  // 控制通道 = 第二路 accept（audio=false 时紧跟 video）。按键走这里：常驻 socket 直注，
  // 比 shell:input keyevent（每次起进程）快一个数量级——「不跟手」的主因就在这。
  let control = null;
  try { control = await withTimeout(a.createSocket(sockName), 4000); } catch {}
  let cwriter = control ? control.writable.getWriter() : null;
  function keyMsg(action, keycode) {
    const m = new Uint8Array(14);
    const dv = new DataView(m.buffer);
    m[0] = 0; m[1] = action;                 // TYPE_INJECT_KEYCODE, ACTION_DOWN=0 / ACTION_UP=1
    dv.setInt32(2, keycode, false); dv.setInt32(6, 0, false); dv.setInt32(10, 0, false);
    return m;
  }
  const sendKey = (keycode) => {
    if (!cwriter) return false;
    try { cwriter.write(keyMsg(0, keycode)); cwriter.write(keyMsg(1, keycode)); return true; }
    catch { return false; }
  };
  const rd = makeReader(video.readable);
  await withTimeout(rd.exactly(1), 8000);                    // dummy byte
  mvDiag.stage = 'dummy-ok';
  const nameBytes = await rd.exactly(64);                    // 设备名（定长 64）
  const deviceName = new TextDecoder().decode(nameBytes).replace(/\0.*$/, '');
  const codecId = new TextDecoder().decode(await rd.exactly(4));   // v5.1：4 字节 codec meta（"h264"）
  if (codecId !== 'h264') throw new Error(t('mv.badCodec') + codecId);

  let decoder = null, avc = null, lastConfig = null, frames = 0, decFail = 0, lastStat = Date.now();
  const st = { frames: 0, bytes: 0 };

  const loop = (async () => {
    const h = new DataView(new ArrayBuffer(12));
    for (;;) {
      const head = await rd.exactly(12);
      new Uint8Array(h.buffer).set(head);
      const b0 = h.getUint8(0);
      if (b0 & 0x80) {                        // 会话头：宽/高
        const w = h.getUint32(4), hh = h.getUint32(8);
        onInfo && onInfo({ name: deviceName, width: w, height: hh });
        continue;
      }
      const flags = b0 & 0x60;                // bit62 配置 / bit61 关键帧
      const pts = Number(h.getBigUint64(0) & 0x1fffffffffffffffn);
      const size = h.getUint32(8);
      const payload = await rd.exactly(size);
      st.bytes += 12 + size; mvDiag.bytes += 12 + size;
      if (flags & 0x40) {                     // 配置包 = SPS/PPS：留作下一帧关键帧的前缀
        mvDiag.config++; avc = buildAvcC(nalUnits(payload));
        lastConfig = payload;
        if (avc && (!decoder || decoder.state === 'closed')) decoder = newDecoder();
        continue;
      }
      if (!avc) continue;                     // 还没等到 SPS/PPS
      if (!decoder || decoder.state === 'closed') decoder = newDecoder();
      // 官方客户端对 H.264 会把配置包并入关键帧一起送解码器；漏了会在关键帧处绿闪
      let avccData;
      if ((flags & 0x20) && lastConfig) {
        const merged = new Uint8Array(lastConfig.length + payload.length);
        merged.set(lastConfig); merged.set(payload, lastConfig.length);
        avccData = annexBToAvcc(merged);
      } else avccData = annexBToAvcc(payload);
      try {
        decoder.decode(new EncodedVideoChunk({
          type: (flags & 0x20) ? 'key' : 'delta', timestamp: pts, data: avccData,
        }));
        decFail = 0; mvDiag.fed++;
      } catch (e) {
        if (++decFail === 3) throw new Error(t('mv.noCodec') + '（' + e.message + '）');
        try { decoder.close(); } catch {} decoder = null;
      }
      frames++;
      if (frames === 1) onStats && onStats({ fps: 1, kbps: 0 });   // 静态画面不会再推帧，首帧必须立刻报
      const now = Date.now();
      if (now - lastStat > 1000) {
        onStats && onStats({ fps: Math.round(frames * 1000 / (now - lastStat)), kbps: Math.round(st.bytes * 8 / (now - lastStat) / 100) / 10 });
        frames = 0; st.bytes = 0; lastStat = now;
      }
    }
  })();
  loop.catch((e) => { mvDiag.lastErr = 'loop: ' + (e && e.message); if (!/cancel|closed|eof/i.test(String(e && e.message))) onLog && onLog('[loop] ' + (e && e.message)); });

  function newDecoder() {
    const d = new VideoDecoder({
      output: (frame) => { mvDiag.decoded++; try { onFrame && onFrame(frame); } catch { try { frame.close(); } catch {} } },
      error: (e) => { mvDiag.lastErr = String(e && e.message || e); onLog && onLog(t('mv.decFail') + e.message); },
    });
    d.configure({ codec: avc.codec, optimizeForLatency: true, description: avc.desc });
    return d;
  }

  active = { video, control, launch, rd, drain, sendKey, get decoder() { return decoder; } };
  onInfo && onInfo({ name: deviceName, width: 0, height: 0 });
  return {
    deviceName,
    async stop() { await stopMirror(); },
  };
}

export async function stopMirror() {
  const s = active; active = null; mvDiag.running = false;
  if (!s) return;
  try { if (s.decoder && s.decoder.state !== 'closed') s.decoder.close(); } catch {}
  try { s.rd && s.rd.cancel(); } catch {}
  try { await s.video.close(); } catch {}
  try { await s.control.close(); } catch {}
  try { await s.launch.close(); } catch {}   // exec 流关闭 → adbd 尝试带走服务端进程
  // 实测部分设备（Chromecast 等）exec 流关闭后 java 进程并不会死；
  // 硬件编码器是独占资源，僵尸服务端会让下一次投屏「连得上、零帧」，必须点名清掉
  try {
    const { adbHandle } = await import('./tango.js');
    const a = adbHandle();
    if (a) {
      const k = await a.createSocket('exec:pkill -f "scrcpy.Server 5.1" ; true');
      try { await k.close(); } catch {}
    }
  } catch {}
}

export function mirroring() { return !!active; }
export function mirrorKey(keycode) { return active ? active.sendKey(Number(keycode)) : false; }
