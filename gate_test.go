package main

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"net/url"
	"strings"
	"testing"
)

func TestIsLanIP(t *testing.T) {
	lan := []string{"127.0.0.1", "::1", "192.168.66.20", "10.1.2.3", "172.17.0.1", "172.31.9.9",
		"169.254.1.1", "100.64.5.6", "100.127.255.1"}
	pub := []string{"8.8.8.8", "100.128.0.1", "172.32.0.1", "11.0.0.1", "not-an-ip", ""}
	for _, s := range lan {
		if !isLanIP(s) {
			t.Errorf("%q 应判为局域网", s)
		}
	}
	for _, s := range pub {
		if isLanIP(s) {
			t.Errorf("%q 不应判为局域网", s)
		}
	}
}

// 反代头只在显式信任时才生效，否则任何人都能伪造成内网地址
func TestClientIPTrustProxy(t *testing.T) {
	t.Setenv("BRIDGE_TRUST_PROXY", "0")
	r := httptest.NewRequest("GET", "/gate", strings.NewReader(""))
	r.RemoteAddr = "203.0.113.9:4444"
	r.Header.Set("X-Forwarded-For", "192.168.66.20")
	if clientIP(r) != "203.0.113.9" {
		t.Errorf("不信任反代时应取 TCP 来源，实得 %s", clientIP(r))
	}
	t.Setenv("BRIDGE_TRUST_PROXY", "1")
	if clientIP(r) != "192.168.66.20" {
		t.Errorf("信任反代时应取 XFF 第一个地址，实得 %s", clientIP(r))
	}
}

func TestGateStatusWithoutPass(t *testing.T) {
	t.Setenv("BRIDGE_PASS", "")
	rec := httptest.NewRecorder()
	req := httptest.NewRequest("GET", "/gate", nil)
	req.RemoteAddr = "203.0.113.9:1234"
	handleGateStatus(rec, req)
	var out map[string]any
	_ = json.Unmarshal(rec.Body.Bytes(), &out)
	if out["required"] != false || out["unlocked"] != true {
		t.Errorf("没设口令时不该拦任何人：%v", out)
	}
}

func TestGateRemoteNeedsPassAndLocksAfterSix(t *testing.T) {
	t.Setenv("BRIDGE_PASS", "246813")
	t.Setenv("BRIDGE_TRUST_PROXY", "0")
	// 连错 6 次应锁定
	rec := httptest.NewRecorder()
	rec2 := httptest.NewRecorder()
	newBad := func() *http.Request {
		r := httptest.NewRequest("POST", "/gate/unlock", strings.NewReader(`{"pass":"000000"}`))
		r.Header.Set("Content-Type", "application/json")
		r.RemoteAddr = "198.51.100.7:5555"
		return r
	}
	for i := 0; i < 6; i++ { // 每轮都要新请求：body 被读过一次就空了，第二轮会当成 bad-json
		rec = httptest.NewRecorder()
		handleGateUnlock(rec, newBad())
	}
	if rec.Code != http.StatusTooManyRequests {
		t.Fatalf("连错 6 次应锁住，实得 %d", rec.Code)
	}
	var locked map[string]any
	_ = json.Unmarshal(rec.Body.Bytes(), &locked)
	if lf, _ := locked["lockLeft"].(float64); lf < 1 {
		t.Errorf("锁定响应应带剩余秒数，实得 %v", locked["lockLeft"])
	}

	// 正确口令（锁定解除后）能拿到 token 并种上 Cookie
	t.Setenv("BRIDGE_PASS", "246813")
	okReq := httptest.NewRequest("POST", "/gate/unlock", strings.NewReader("pass=246813"))
	okReq.Header.Set("Content-Type", "application/x-www-form-urlencoded")
	okReq.RemoteAddr = "198.51.100.8:5555"
	rec2 = httptest.NewRecorder()
	handleGateUnlock(rec2, okReq)
	if rec2.Code != http.StatusOK {
		t.Fatalf("正确口令应 200，实得 %d body=%s", rec2.Code, rec2.Body.String())
	}
	var body map[string]any
	_ = json.Unmarshal(rec2.Body.Bytes(), &body)
	tok, _ := body["token"].(string)
	if len(tok) < 32 {
		t.Errorf("应发回随机 token，实得 %q", tok)
	}
	ck := rec2.Result().Cookies()
	found := false
	for _, c := range ck {
		if c.Name == gateCookie && c.HttpOnly && c.Path == "/" {
			found = true
		}
	}
	if !found {
		t.Errorf("应种上 HttpOnly 会话 Cookie（关浏览器即失效）：%+v", ck)
	}

	// 带着 token 再问一次状态：不再要求解锁
	authed := httptest.NewRequest("GET", "/gate", nil)
	authed.RemoteAddr = "198.51.100.8:5555"
	authed.AddCookie(&http.Cookie{Name: gateCookie, Value: tok})
	rec3 := httptest.NewRecorder()
	handleGateStatus(rec3, authed)
	var st map[string]any
	_ = json.Unmarshal(rec3.Body.Bytes(), &st)
	if st["unlocked"] != true {
		t.Errorf("已解锁应返回 unlocked=true：%v", st)
	}
}

func TestGateRejectsWhenConfigBroken(t *testing.T) {
	t.Setenv("BRIDGE_PASS", "1234") // 不是 6 位
	r := httptest.NewRequest("POST", "/gate/unlock", strings.NewReader("pass=1234"))
	r.Header.Set("Content-Type", "application/x-www-form-urlencoded")
	r.RemoteAddr = "198.51.100.9:1"
	rec := httptest.NewRecorder()
	handleGateUnlock(rec, r)
	// passEnabled() 只看非空，所以会走到「格式非法 → 503 拒绝」这条分支
	if rec.Code != http.StatusServiceUnavailable {
		t.Errorf("口令格式非法时应拒绝而不是放行，实得 %d", rec.Code)
	}
}

func TestUnlockPathEscapesNothing(t *testing.T) {
	// 防回归：口令不能出现在日志或响应里
	t.Setenv("BRIDGE_PASS", "987654")
	r := httptest.NewRequest("POST", "/gate/unlock", strings.NewReader(url.Values{"pass": {"987654"}}.Encode()))
	r.Header.Set("Content-Type", "application/x-www-form-urlencoded")
	r.RemoteAddr = "198.51.100.10:1"
	rec := httptest.NewRecorder()
	handleGateUnlock(rec, r)
	if strings.Contains(rec.Body.String(), "987654") {
		t.Errorf("响应体里出现了明文口令")
	}
}
