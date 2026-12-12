package main

// 外网访问口令（可选）。
//
// 判定只看一件事：这次请求的 TCP 来源是不是局域网地址。
//   - 局域网（含本机回环）→ 一律不设门槛，行为和从前完全一致；
//   - 非局域网（内网穿透、公网直连、反代转发进来的）→ 必须先用 BRIDGE_PASS 解锁，
//     才能碰「连接 / 扫描 / 取钥匙」这三类真正能操作盒子的接口。
//   - 非局域网但根本没设 BRIDGE_PASS → 直接拒绝，不做「谁都能用」的默认放行。
//
// 为什么不在页面层拦：首页、设备列表只是文本，拦了只会让人以为服务挂了；
// 真正需要挡的是 /adb（把 NAS 变成通往盒子的管道）、/scan（让 NAS 扫内网）、
// /adbkey（下发私钥）以及配对三接口。
//
// 口令只有一位数到六位数字，所以按 IP 做失败限速：连错 6 次锁 60 秒。
// 解锁凭据是内存里的随机 token + 会话 Cookie（关浏览器即失效），不落盘。

import (
	"crypto/rand"
	"crypto/subtle"
	"encoding/hex"
	"encoding/json"
	"io"
	"log"
	"net"
	"net/http"
	"os"
	"regexp"
	"strconv"
	"strings"
	"sync"
	"time"
)

const (
	gateCookie  = "boxadb_gate"
	gateHeader  = "X-BoxADB-Pass-Token"
	gateMaxTry  = 6
	gateLockFor = 60 * time.Second
	gateIdleTTL = 12 * time.Hour
	gateMaxKeys = 4096 // 防止有人拿不同口令刷爆内存
)

var passPattern = regexp.MustCompile(`^[0-9]{6}$`)

type failRec struct {
	count int
	until time.Time
}

type gateState struct {
	mu     sync.Mutex
	tokens map[string]time.Time // token -> 最后使用时间
	fails  map[string]*failRec  // 来源 -> 连错次数与锁定到期
}

var gate = &gateState{tokens: map[string]time.Time{}, fails: map[string]*failRec{}}

// 没设口令 = 不启用这道门（局域网本来也不该被拦）
func passEnabled() bool { return passWanted() != "" }

func passWanted() string { return strings.TrimSpace(os.Getenv("BRIDGE_PASS")) }

// 测试用：把所有人都当成"外网来的"，好在家里验口令 UI
func forceRemote() bool {
	v := strings.TrimSpace(os.Getenv("BRIDGE_FORCE_REMOTE"))
	return v == "1" || strings.EqualFold(v, "true")
}

func trustProxy() bool {
	v := strings.TrimSpace(os.Getenv("BRIDGE_TRUST_PROXY"))
	return v == "1" || strings.EqualFold(v, "true")
}

// 请求的真实来源。只有在用户明确声明"前面有我信任的反代"时才读 XFF，
// 否则那个头是客户端可以随便伪造的。
func clientIP(r *http.Request) string {
	if trustProxy() {
		if xff := r.Header.Get("X-Forwarded-For"); xff != "" {
			first := strings.TrimSpace(strings.Split(xff, ",")[0])
			if ip := net.ParseIP(first); ip != nil {
				return first
			}
		}
		if xr := strings.TrimSpace(r.Header.Get("X-Real-IP")); xr != "" {
			if ip := net.ParseIP(xr); ip != nil {
				return xr
			}
		}
	}
	host, _, err := net.SplitHostPort(r.RemoteAddr)
	if err != nil {
		return r.RemoteAddr
	}
	return host
}

// 局域网 = 回环 + RFC1918 + 链路本地 + Tailscale 的 CGNAT 段
func isLanIP(s string) bool {
	ip := net.ParseIP(s)
	if ip == nil {
		return false
	}
	if ip.IsLoopback() || ip.IsPrivate() || ip.IsLinkLocalUnicast() {
		return true
	}
	if ip4 := ip.To4(); ip4 != nil && ip4[0] == 100 && ip4[1] >= 64 && ip4[1] <= 127 {
		return true // 100.64.0.0/10：Tailscale 等，视为自家网络
	}
	return false
}

// 这次请求是否需要先解锁
func gateRequired(r *http.Request) bool {
	if !passEnabled() {
		return false
	}
	if gate.hasToken(r) {
		return false
	}
	return forceRemote() || !isLanIP(clientIP(r))
}

// 是否"处于受保护场景"：给前端决定要不要弹框用
func gateStatus(r *http.Request) (needed bool, unlocked bool, lockedUntil time.Duration) {
	if !passEnabled() {
		return false, true, 0
	}
	from := clientIP(r)
	remote := forceRemote() || !isLanIP(from)
	if !remote {
		return false, true, 0 // 局域网：根本没有门，unlocked 不该报 false 让人误判
	}
	unlocked = gate.hasToken(r)
	if unlocked {
		return true, true, 0
	}
	return true, false, gate.lockedFor(from)
}

func (g *gateState) hasToken(r *http.Request) bool {
	tok := ""
	if c, err := r.Cookie(gateCookie); err == nil {
		tok = c.Value
	}
	if tok == "" {
		tok = r.Header.Get(gateHeader)
	}
	if tok == "" {
		return false
	}
	g.mu.Lock()
	defer g.mu.Unlock()
	last, ok := g.tokens[tok]
	if !ok {
		return false
	}
	if time.Since(last) > gateIdleTTL {
		delete(g.tokens, tok)
		return false
	}
	g.tokens[tok] = time.Now()
	return true
}

func (g *gateState) lockedFor(ip string) time.Duration {
	g.mu.Lock()
	defer g.mu.Unlock()
	return g.lockedForLocked(ip)
}

func (g *gateState) lockedForLocked(ip string) time.Duration {
	rec, ok := g.fails[ip]
	if !ok {
		return 0
	}
	if rec.until.IsZero() { // 只有累计次数、还没锁 —— 别把它当过期删掉
		return 0
	}
	left := time.Until(rec.until)
	if left <= 0 {
		delete(g.fails, ip) // 锁定期过了，计数一起清零
		return 0
	}
	return left
}

// 记一次失败，返回剩余锁定时长（0 = 还没锁）
func (g *gateState) onBadPass(ip string) time.Duration {
	g.mu.Lock()
	defer g.mu.Unlock()
	if left := g.lockedForLocked(ip); left > 0 {
		return left
	}
	return g.bumpLocked(ip)
}

// 调用方必须已持锁
func (g *gateState) bumpLocked(ip string) time.Duration {
	rec := g.fails[ip]
	if rec == nil {
		rec = &failRec{}
		g.fails[ip] = rec
	}
	rec.count++
	if rec.count >= gateMaxTry {
		rec.until = time.Now().Add(gateLockFor)
		rec.count = 0
		log.Printf("gate: %s 连续 %d 次口令错误，锁定 %s", ip, gateMaxTry, gateLockFor)
		return gateLockFor
	}
	return 0
}

func (g *gateState) remaining(ip string) int {
	g.mu.Lock()
	defer g.mu.Unlock()
	n := 0
	if rec, ok := g.fails[ip]; ok {
		n = rec.count
	}
	left := gateMaxTry - n
	if left < 1 {
		left = 1
	}
	return left
}

func (g *gateState) issue() (string, error) {
	b := make([]byte, 24)
	if _, err := rand.Read(b); err != nil {
		return "", err
	}
	tok := hex.EncodeToString(b)
	g.mu.Lock()
	defer g.mu.Unlock()
	if len(g.tokens) > gateMaxKeys {
		for k, v := range g.tokens { // 先清过期的，再考虑上限
			if time.Since(v) > gateIdleTTL {
				delete(g.tokens, k)
			}
		}
	}
	g.tokens[tok] = time.Now()
	return tok, nil
}

func (g *gateState) clearByIP(ip string) {
	g.mu.Lock()
	defer g.mu.Unlock()
	delete(g.fails, ip)
}

func gateJSON(w http.ResponseWriter, code int, v map[string]any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.Header().Set("Cache-Control", "no-store")
	w.WriteHeader(code)
	_ = json.NewEncoder(w).Encode(v)
}

// 拦下来时给前端的固定响应：401 + error=pass-required，前端据此弹口令框
func gateReject(w http.ResponseWriter, r *http.Request) {
	_, _, left := gateStatus(r)
	gateJSON(w, http.StatusUnauthorized, map[string]any{
		"error":    "pass-required",
		"hint":     "这个地址不是从局域网访问的，请先输入访问口令。",
		"lockLeft": int(left.Seconds()),
	})
}

// GET /gate —— 前端开局问一次：我要不要口令。绝不触发任何实际操作
func handleGateStatus(w http.ResponseWriter, r *http.Request) {
	needed, unlocked, left := gateStatus(r)
	out := map[string]any{"required": needed, "unlocked": unlocked, "remote": needed || !isLanIP(clientIP(r))}
	if left > 0 {
		out["lockLeft"] = int(left.Seconds())
	}
	gateJSON(w, http.StatusOK, out)
}

// POST /gate/unlock {pass:"123456"}
func handleGateUnlock(w http.ResponseWriter, r *http.Request) {
	from := clientIP(r)
	if !passEnabled() {
		gateJSON(w, http.StatusNotFound, map[string]any{"error": "not-enabled", "hint": "这台服务没有设置访问口令"})
		return
	}
	if left := gate.lockedFor(from); left > 0 {
		gateJSON(w, http.StatusTooManyRequests, map[string]any{
			"error": "locked", "hint": "已暂时锁定，请 " + itoaSec(left) + " 秒后再试", "lockLeft": int(left.Seconds())})
		return
	}
	var body struct {
		Pass string `json:"pass"`
	}
	// 也支持表单，方便没有 JS 时手工验证
	if strings.Contains(r.Header.Get("Content-Type"), "application/x-www-form-urlencoded") {
		body.Pass = r.FormValue("pass")
	} else if err := json.NewDecoder(io.LimitReader(r.Body, 512)).Decode(&body); err != nil {
		gateJSON(w, http.StatusBadRequest, map[string]any{"error": "bad-json", "hint": "请求格式不对"})
		return
	}
	want := passWanted()
	if !passPattern.MatchString(want) {
		log.Printf("gate: BRIDGE_PASS 不是 6 位数字，按「拒绝外网」处理")
		gateJSON(w, http.StatusServiceUnavailable, map[string]any{
			"error": "bad-config", "hint": "服务端口令设置无效（需要 6 位数字），请联系部署者"})
		return
	}
	if subtle.ConstantTimeCompare([]byte(body.Pass), []byte(want)) == 1 {
		tok, err := gate.issue()
		if err != nil {
			gateJSON(w, http.StatusInternalServerError, map[string]any{"error": "internal"})
			return
		}
		gate.clearByIP(from)
		http.SetCookie(w, &http.Cookie{Name: gateCookie, Value: tok, Path: "/", HttpOnly: true,
			SameSite: http.SameSiteLaxMode, Secure: r.TLS != nil})
		log.Printf("gate: %s 解锁成功", from)
		gateJSON(w, http.StatusOK, map[string]any{"ok": true, "token": tok})
		return
	}
	left := gate.onBadPass(from)
	if left > 0 {
		gateJSON(w, http.StatusTooManyRequests, map[string]any{
			"error": "locked", "hint": "口令连续错误，已锁定 " + itoaSec(left) + " 秒", "lockLeft": int(left.Seconds())})
		return
	}
	gateJSON(w, http.StatusUnauthorized, map[string]any{
		"error": "bad-pass", "hint": "口令不对", "left": gate.remaining(from)})
}

// POST /gate/lock —— 用户自己点顶栏那颗锁
func handleGateLock(w http.ResponseWriter, r *http.Request) {
	if c, err := r.Cookie(gateCookie); err == nil {
		gate.mu.Lock()
		delete(gate.tokens, c.Value)
		gate.mu.Unlock()
	}
	http.SetCookie(w, &http.Cookie{Name: gateCookie, Value: "", Path: "/", MaxAge: -1})
	gateJSON(w, http.StatusOK, map[string]any{"ok": true})
}

func itoaSec(d time.Duration) string {
	n := int(d.Seconds())
	if n < 1 {
		n = 1
	}
	return strconv.Itoa(n)
}
