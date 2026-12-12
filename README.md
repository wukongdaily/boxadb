# 盒子助手网页版 [![bilibili](https://img.shields.io/badge/B站·教程-A0AABC?style=flat&logo=bilibili&logoColor=fff&labelColor=FB7299&color=3a3a44)](https://www.bilibili.com/video/BV1RwsG6dEd9)

网页版 ADB 助手，专为电视、电视盒子 / Android TV 设计。
# 主要功能
- 📦 装应用：把手机/电脑上的 .apk / .xapk / .apkm 直接装进盒子（支持批量、自动按盒子架构把关，装错版本会当场提醒你）。
- 🗂 管应用：看已装列表，启动 / 强制停止 / 卸载 / 清除数据，系统应用可禁用。
- 🎮 当遥控器：方向键、返回、主页、菜单、音量、电源、播放/快进退、流媒体info键。
- ⌨️ ADB 终端 + 截图 + 重启，还有完整设备信息（型号、CPU、内存、存储占用等）。
- 📡 无线调试配对：支持无线调试模式下的配对与连接，适用于少部分（约 1%）必须用无线调试的盒子或电视。
- 🔍 局域网扫描：自动发现同网段的盒子与电视，识别品牌图标；电脑 双网口 / 多网段时，上级路由那侧的设备也能一并扫到。
- 🗃️ 设备列表：记住多台设备，置顶 / 重命名 / 一键切换，存 NAS 持久保存，连接状态实时标记。
- ✍️ 中英文文字输入：内置极小输入法 ADBKeyBoard（约 18KB、无广告、不联网），把中文 / 长文本直接打进电视当前聚焦的输入框。
- 🔑 多端一次授权：盒子密钥安全存进 NAS 共享，电脑 / 手机 / 平板配对一次即可通用，换设备免重复授权。
- 🕒 一键改 NTP：修正盒子时间 / 时区，避免安装、登录因时间错乱失败。
- ⭐ 推荐安装：内置常用电视应用入口，手头没有安装包也能直接挑现成的（含 XAPK / APKM 合集）。

按你的设备选一种用法：

| 用法 | 适合谁 | 需要准备什么 |
|---|---|---|
| **[网页版 + 本机桥](https://www.bilibili.com/video/BV1RwsG6dEd9)** | 只在电脑上用（windows/macOS/Linux） | 双击打开桥接程序，再开网页 |
| **[NAS / Docker 版](https://hub.docker.com/r/wukongdaily/boxadb)** 🆕 | 家里有 NAS / 软路由，想让手机平板也能随时用 | 一行 `docker run`，之后只开浏览器 |
| **[飞牛 fnOS 原生版](https://github.com/wukongdaily/boxadb-fnos)** | 用飞牛的人 | 装 fpk或应用商店下载，从飞牛桌面点图标 |
| **[iStoreOS 版](https://github.com/wukongdaily/boxadb-istoreos)** | 用iStoreOS软路由的人 | 装 apk/ipk 应用商店手动安装，服务菜单点盒子助手 |



## 快速开始
电脑打开桥接程序，再打开网页，就能用了<br>
### 桥接程序 https://github.com/wukongdaily/boxadb/releases
1. 双击桌面「BoxADB 桥接」快捷方式 → 弹窗口跑桥（保持别关）
2. 浏览器打开 https://wukongdaily.github.io/boxadb/ ，填盒子 IP（端口 5555 自动补）→ 点「连接设备」
3. 用完关掉那个窗口，端口立即释放，不留后台

## 文字输入 · 我的设备 · 扫描局域网 🆕

### 文字输入

往电视上**当前聚焦的输入框**里灌中文、长文本，不用拿遥控器一个键一个键敲。

- 页面**内置**了一个约 18 KB 的开源输入法 [ADBKeyBoard](https://github.com/senzhk/ADBKeyBoard)，点「一键启用」会自动装好并切成当前输入法 —— 你自己不用去找安装包、不用装 adb、盒子也不用联网下载。
- 有的操作：发送、粘贴并发送、清空输入框、退格、全选，以及「搜索 / 完成 / 回车」三个动作按钮（框里有字就先发出去再触发动作，一步到位）。
- 中文和 emoji 走 base64 广播，不会发成一串问号。
- 用完点「恢复原输入法」，不会把电视的输入法留在 ADBKeyBoard 上。
- 有一点省不掉：**先用遥控器把光标移到输入框里**，再发送。

### 我的设备

连过一次的盒子自动收录，下次点一下就切过去，不用再翻 IP。

- 卡片带**品牌图标**、机型、安卓版本和 IP；当前连着的那台标「● 已连接」，点它是断开。
- 支持置顶、改名、删除；弹层里也能直接填 IP 连一台新设备。
- 走「无线调试」的设备会多标一行「📶 重启需重开无线调试」——电视重启后那个开关会自动关掉。
- **存在哪里**：**NAS / Docker 版存在容器的 `/data/devices.json`**，手机、平板、电脑打开同一个地址看到同一份；弹层标题那行会实时告诉你现在存在哪儿。只有没带 Node 运行时的部署（旧版网页 + 老桥）才退回当前浏览器 —— 那种情况换浏览器、开无痕、清站点数据就不会有。
- **统一 adb 授权**（NAS / Docker 版）：盒子助手把自己那把 adb 密钥下发给每个浏览器共用，所以**每台盒子只需在电视上点一次「允许 USB 调试」**，换设备、换浏览器不必再跑到电视前。用不上的部署会自动退回每浏览器一把，连接照常。

### 扫描局域网

「我的设备」弹层里可以一键找出本网段内**已经开着调试、在 5555 端口应答**的盒子，点一下就连。

- **电脑上的桥接程序开箱就有**，不用设任何东西；但**需要新版桥**（当前已发布的 v0.1.8 还没有这个接口，旧桥会把按钮自动藏起来）。
- **NAS / Docker 版默认关闭**：在容器上加 `-e BRIDGE_SCAN=1` 才会出现这个按钮。
- 无论哪种形态，范围都锁死：只扫这台机器自己所在的 /24 网段、只探 5555 一个端口，15 秒内不重复扫。
- 为什么 NAS 版默认关：这个服务**没有登录密码**，开着等于任何能打开页面的人都能让这台机器扫一遍内网。**只在自家网络打开，别放到公网或多人网络。** 电脑版没这个问题（桥只监听本机回环，且它本来就能连任意端口），所以默认开。

## NAS / Docker 版 🆕 [![bilibili](https://img.shields.io/badge/B站·视频教学docker部署-A0AABC?style=flat&logo=bilibili&logoColor=fff&labelColor=FB7299&color=3a3a44)](https://www.bilibili.com/video/BV1Bg1Ez7EUC/)

网页和桥装在同一个容器里，**局域网内任何设备打开网址就能用**，不用每台电脑再开桥。

```bash
docker run -d --name boxadb --restart unless-stopped \
  --network host \
  -v boxadb-data:/data \
  -e BRIDGE_HOST=0.0.0.0 \
  -e BRIDGE_PORT=8765 \
  -e BRIDGE_HTTPS_PORT=8766 \
  -e BRIDGE_PRIVATE_ONLY=1 \
  -e BRIDGE_STATE_DIR=/data \
  -e BRIDGE_SCAN=1 \
  -e TZ=Asia/Shanghai \
  wukongdaily/boxadb:latest
```

上面这段是「只在家里用」的推荐写法，直接粘贴就能跑。两个可选参数**没有**写进命令里，需要就自己补一行：

- `-e BRIDGE_SCAN=1` 已经带上了 → 网页「我的设备」里会出现「扫描局域网」按钮；不想要就删掉这行。
- 做了内网穿透 / 地址可能被别人访问到 → 加 `-e BRIDGE_PASS=你的6位数字`（别用示例里的号）。
  非局域网来源要先输这个口令才能连接、扫描、取钥匙，家里访问完全不受影响。

然后打开 NAS 在局域网里的加密地址，把下面的 `你的NAS地址` 换成 NAS 的 IP（例如 `192.168.66.218`）：

```
https://你的NAS地址:8766/
```

第一次会提示"连接不是私密连接"，点 **高级 → 继续访问**，只需点这一次。

几点说明：

- 镜像同时发到两个仓库，内容完全一致：`wukongdaily/boxadb`（Docker Hub）和 `ghcr.io/wukongdaily/boxadb`。国内网络经常连不上 GHCR，拉不到就用 Docker Hub 这份。
- **为什么一定要用 https 打开**：浏览器只在加密页面里开放"生成连接盒子所需密钥"的能力，用 `http://` 打开的页面连不上盒子。所以容器自带一张自签证书，并把 `http://你的NAS地址:8765/` 自动跳到上面的加密地址。
- 默认只允许连接局域网内的设备，且这个服务本身没有登录密码 —— **不要把端口开放到公网**，只在家庭网络里用。
- **`--network host` 不是可选项**：Docker 默认桥接会把连接来源改写成 docker0 虚拟地址，盒子上的 adb 授权就被记到那个假地址上，出现忽好忽坏的未授权；而且「无线调试」的端口广播也收不到，配对时只能手填端口。系统图形界面不支持 host 网络时，退成 `-p 8765:8765 -p 8766:8766` 也能用，只是每次都要自己抄端口。
- 挂了 `-v boxadb-data:/data` 这个卷，重启容器不会换证书，不用反复点"继续访问"。**配对凭据也存在这里**，删卷等于重新配一次对。
- **设备列表和统一 adb 钥匙都在 `/data` 里**（`devices.json` + `adb-peer.json`）：所以手机收录的盒子电脑上直接有，删卷则两样一起没（要重新录列表、每台盒子重新点一次「允许 USB 调试」）。
- 「扫描局域网」按钮由 `-e BRIDGE_SCAN=1` 决定（上面的命令已经带上；电脑上的桥接程序默认就是开的）。
- 完整参数、Docker Compose 写法和常见问题见 [INSTALL-docker.md](INSTALL-docker.md)。

## Docker Compose 部署
```bash
services:
  boxadb:
    image: wukongdaily/boxadb:latest
    container_name: boxadb
    restart: unless-stopped
    network_mode: host          # ← 关键：用 host模式 这样才能完整使用
    volumes:
      - boxadb-data:/data
    environment:
      BRIDGE_HOST: 0.0.0.0
      BRIDGE_PORT: "8765"
      BRIDGE_HTTPS_PORT: "8766"
      BRIDGE_PRIVATE_ONLY: "1"   # 限制「能连哪些目标地址」，不是限制「你在哪访问」：
                                 # 人在外面用穿透连回 NAS、再连家里的 192.168.x.x，不受影响。
                                 # 只有要连同网段外的设备（异地 / 公网 IP）才设 "0"，那时务必同时配口令
      BRIDGE_STATE_DIR: /data
      BRIDGE_SCAN: "1"           # 「扫描局域网」按钮；只扫本机所在 /24、只探 5555、15 秒限频
      # BRIDGE_PASS: "246813"    # 6 位数字。做了内网穿透 / 地址可能被别人访问到才需要：
                                 # 非局域网来源要先输口令才能连接、扫描、取钥匙；家里访问不弹
      # BRIDGE_TRUST_PROXY: "1"  # NAS 前有反代（群晖 / 极空间网关）时加上，否则局域网也会被要求口令
      # BRIDGE_TLS_HOSTS: nas.example.com
      #                        ↑ 一般不用填：签证书时会自动带上本机所有局域网 IP。
      #                          只有用域名访问，或证书已落盘后 NAS 换了 IP，才需要填
      TZ: Asia/Shanghai    
volumes:
  boxadb-data:
```

## 无线调试配对 🆕 [![bilibili](https://img.shields.io/badge/B站·视频教学无线配对-A0AABC?style=flat&logo=bilibili&logoColor=fff&labelColor=FB7299&color=3a3a44)](https://www.bilibili.com/video/BV1Bg1Ez7EUC/)

这一节**只适用于带「无线调试」的设备**。市面上很多电视/盒子只需要打开 USB 调试开关即可，无需关注。

### 三种电视/盒子，开哪个开关

| 类型 | 典型机型 | 电视上要开的开关 | 网页上怎么连 |
|---|---|---|---|
| ① 有「无线调试」的选项,但是开了「USB 调试」就能连 | 多数安卓盒子（如 ONN 4K Plus）、大部分老电视 | 设置 → 开发者选项 → **USB 调试**（开了就通，不用碰无线调试） | 填 IP → 连接 |
| ② 有且必须「无线调试」配对 | 2020 款 Google TV、新款索尼电视等 | 设置 → 开发者选项 → **无线调试** 打开；弹窗提示配对时，进「使用配对码配对设备」，把电视显示的码填进网页 | 填 IP → 连接 → 按弹窗提示补配对码 |
| ③ 没有「无线调试」这个选项 | 较老的电视/盒子 | 只有 **USB 调试** 可开，开了就能连（同 ①） | 填 IP → 连接 |

分不清是哪类？**不用分**。先把电视上能找到的调试开关打开，网页里填 IP 点连接——连不上时页面会自动告诉你下一步该开哪个开关、填什么。

需要配对的设备，「无线调试」的端口是随机的，而且**每开关一次就换一个**（实测同一台电视连续出现过 44189、40709、38393、45169…）。配对一次，就是把这个麻烦一次性解决掉。

**哪些版本有配对入口**：NAS / Docker 版、飞牛 fnOS 版、绿联 UGOS 版，以及 v0.1.5 起的电脑桥接程序（网页 + 本机桥）。

**怎么做**（全程在网页上完成，不装 adb、不敲命令）：

1. 电视：**设置 → 开发者选项 → 无线调试**，打开。列表里找不到这一项，就说明这台设备没有这层能力，不用在此耗时。
2. 选 **「使用配对码配对设备」**，第二屏会给出 **6 位配对码** 和 **配对端口**。这个窗口别关，码会过期。
3. 打开盒子助手，填盒子的局域网 IP → 连接：
   - 桥和盒子在同一网段时（NAS 版配了 host 网络、电脑桥默认就是），点 **自动填端口** 就能把端口替你填好；
   - 查不到广播时才需要手填：① 连接端口，② 配对端口 + 6 位配对码。
4. 提交。配对成功后盒子助手会**把连接端口固定成 5555**，以后重开「无线调试」开关就能直接连，**不用再输配对码**。

> 电视上弹的授权窗写的是「**允许 USB 调试**」——连的是网络端口它也这么写，不是走错了路，点允许就行。

电视重启后要留意：无线调试开关会自动回到关闭状态，重新打开即可，这一步不需要重新输码（NAS / Docker 版的凭据在 `boxadb-data` 卷里，删卷才要重配；电脑版的凭据存在桥接程序自己的数据目录，重启电脑、换浏览器都还在）。

屏幕上的提示怎么读：

| 提示 | 该怎么办 |
|---|---|
| 配对码不对或已过期 | 回电视上那个窗口，重新抄一遍 6 位码 |
| 没查到无线调试广播 | 确认电视「无线调试」已打开；或手填端口 |
| 这台配过对，② 留空即可 | 凭据还在，把 ① 连上就行 |

## 支持的浏览器

| 浏览器 | 网页版（Pages） | NAS / Docker 版 |
|---|---|---|
| **Chrome / Edge** | ✅ 推荐 | ✅ |
| **Firefox** | ⚠️ 理论上支持，暂未充分实测 | ⚠️ 同上 |
| **Safari** | ❌ 暂不支持 | ✅ 走加密同源，没有上面那条限制 |

> 网页版打不开 Safari 的原因是它从加密页面连本机明文端口，被浏览器拦掉了；NAS / Docker 版整条链路都是加密同源的，不存在这个问题。

## 飞牛 NAS 版

有飞牛 fnOS 的话，盒子助手还有常驻 NAS 的原生版 [boxadb-fnos](https://github.com/wukongdaily/boxadb-fnos)：经统一网关同源，**手机在客厅也能开网页连盒子**，不必在每台电脑另开桥。

## 第三方组件致谢与许可

本项目站在这些优秀开源项目的肩膀上。三组东西的许可**不一样**，分开说：

### 前端引擎（MIT）

- **[@yume-chan/ya-webadb (Tango)](https://github.com/yume-chan/ya-webadb)** —— ADB 协议引擎，感谢 [@yume-chan](https://github.com/yume-chan)（Simon Chan）
- **[@yume-chan/adb-daemon-webusb](https://github.com/yume-chan/ya-webadb)** —— USB 数据线直连（WebUSB）传输组件
- **[xterm.js](https://xtermjs.org/)** —— 浏览器终端
- **[fflate](https://github.com/101arrowz/fflate)** —— APK/XAPK 解包

以上均为 MIT 许可，版权声明与许可全文见 [`js/vendor/THIRD-PARTY-LICENSES.md`](js/vendor/THIRD-PARTY-LICENSES.md)。

### 内置输入法 ADBKeyBoard（GPL-2.0）

「文字输入」用的 [senzhk/ADBKeyBoard](https://github.com/senzhk/ADBKeyBoard)（release v2.5-dev）**原样内置**在 `assets/ADBKeyboard.apk`，**未做任何修改**。

- 它按 **GNU GPL-2.0** 分发，许可全文见 [`assets/ADBKeyboard-GPL-2.0.txt`](assets/ADBKeyboard-GPL-2.0.txt)，说明见 [`assets/ADBKeyboard-NOTICE.txt`](assets/ADBKeyboard-NOTICE.txt)，源码可从上面的仓库获取。
- 本项目只是通过 Android 系统广播（`am broadcast -a ADB_INPUT_*`）**调用**它，两者代码不链接：本仓库自身的 MIT 许可不受它影响。
- 它也**不会替本项目收集任何东西**：这个输入法不联网，只接收 adb 广播。

### 设备品牌图标（各品牌权利人所有）

`assets/brands/` 下有 **36 个品牌标志**，只用于设备列表里**标识用户设备是什么牌子**，来源如下：

| 来源 | 品牌 | 许可 |
|---|---|---|
| [Simple Icons](https://simpleicons.org/) | 小米、索尼、Google、三星、LG、华为、荣耀、联想、亚马逊、魅族、vivo、OPPO、一加、华硕 | 图标 SVG 为 **CC0（公共领域）** |
| Wikimedia Commons | 海信、TCL、创维、长虹、海尔、乐视、飞利浦、极米、酷开、海美迪、ONN | 见各文件在 Commons 的页面（多为商标性图像） |
| 官方渠道 / 提供 | 夏普、PPTV、康佳、当贝、天猫、东芝、腾讯极光、斐讯、芝杜、松下、NVIDIA | 商标性图像 |

三条要说清：

1. **这些标志和名称归各自权利人所有**。本项目以*指示性合理使用*的方式展示，仅为告诉用户"这台是哪家的盒子"，**不代表任何官方授权、赞助或隶属关系**。
2. **本项目自己的标识是 `assets/logo.png`（盒子助手图标）**，不使用、也不冒用上述任何品牌标志。
3. 图标**不做改名、不改配色、不裁剪变形**，只等比缩放显示。若相关权利人希望移除某个图标，提 Issue 说明即可，我们会及时下架。

完整清单与声明见 [`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md)。

## 许可

本项目自身代码以 [MIT](LICENSE) 许可开源。

需要留意的是：镜像与网页里**内置分发**的 ADBKeyBoard 独立遵循其 **GPL-2.0**；`assets/brands/` 下的品牌标志归**各自商标权利人**所有，不在 MIT 授权范围内。三者的边界见上一节与 [`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md)。

## ❤️ 想支持作者 ☕️
<a href="https://wkdaily.cpolar.top/01" target="_blank">
  <img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png"
       alt="Buy Me A Coffee"
       style="width:15%; height:auto;">
</a>
