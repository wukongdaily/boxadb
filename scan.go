package main

// 局域网设备扫描。默认值按形态走（桌面开、常驻 NAS 关，理由见 webapp_off.go/on.go）。
//
// 为什么服务端形态默认关：容器没有任何登录态，而开一次扫描
// 等于让这台机器对整段 /24 发 254 次 TCP 探测。隧道那条线我们用
// BRIDGE_PRIVATE_ONLY 收口，这条靠「默认关 + 显式 BRIDGE_SCAN=1」收口。
//
// 关闭时本路径直接 404，前端据此隐藏按钮——与配对能力同一套判定
// （以桥的应答为准，绝不按形态写死），不给用户点了没反应的控件。
//
// 只扫 adbd 的明文端口 5555，并且只扫本机网卡所在的私网 /24：
// 不做任意端口、不做任意网段，免得这个接口被当通用扫描器用。

import (
	"encoding/json"
	"log"
	"net"
	"net/http"
	"os"
	"sort"
	"strconv"
	"strings"
	"sync"
	"time"
)

const (
	scanPort       = 5555                   // 唯一被探测的端口：adb tcpip 之后的明文端口
	scanDialTO     = 450 * time.Millisecond // 单个目标的最长等待
	scanWorkers    = 64                     // 并发探测数
	scanMinGap     = 15 * time.Second       // 两次真实扫描之间的最小间隔（防连点放大）
	scanMaxSubnets = 3                      // 最多扫几个 /24（多网卡机器上封顶）
)

var (
	scanMu   sync.Mutex
	scanLast time.Time
	scanRun  bool
)

// 默认值随形态不同（见 webapp_on.go / webapp_off.go 的 scanDefault），
// BRIDGE_SCAN 显式设 1 或 0 都能覆盖。
// 候选网段 + 它的网卡可信度排名（0 = 物理网卡）
type subnetCand struct {
	sub  string
	rank int
}

func scanEnabled() bool {
	v := strings.TrimSpace(os.Getenv("BRIDGE_SCAN"))
	switch v {
	case "":
		return scanDefault()
	case "1":
		return true
	}
	return strings.EqualFold(v, "true")
}

// 本机网卡上的私网 /24 + 需要排除的自己
//
// 两道处理，缺一不可：
//   - 按网卡名排序并跳过虚拟网卡（复用 tls.go 的 ifaceNameRank）：host 网络下容器会看到
//     宿主机的 docker0 / br-* / veth*，它们也是 172.16/12 私网地址，不排就会把 3 个网段
//     的名额浪费在 Docker 内部网络上，扫出来永远是空。
//   - 仍落在 172.16/12 时给出告警：桥接网络（-p 8765:8765）下容器自己的 eth0 就叫 eth0，
//     名字排不掉，只能把「你扫的可能是 Docker 内部网段」这句话告诉用户。
func scanSubnets() (subs []string, self map[string]bool, seen []string) {
	self = map[string]bool{}
	var cands []subnetCand
	ifs, err := net.Interfaces()
	if err != nil {
		return nil, self, seen
	}
	for _, ifc := range ifs {
		if ifc.Flags&net.FlagUp == 0 || ifc.Flags&net.FlagLoopback != 0 {
			continue
		}
		rank := ifaceNameRank(ifc.Name)
		if scanIfaceSkip(ifc.Name) {
			continue // 只是「确定不是家庭局域网」的接口才跳过，其余都参与，靠 rank 排后
		}
		addrs, err := ifc.Addrs()
		if err != nil {
			continue
		}
		for _, a := range addrs {
			ipn, ok := a.(*net.IPNet)
			if !ok {
				continue
			}
			ip4 := ipn.IP.To4()
			if ip4 == nil {
				continue
			}
			ones, bits := ipn.Mask.Size()
			if ip4.IsPrivate() {
				seen = append(seen, ifc.Name+"/"+ip4.String()+"/"+strconv.Itoa(ones))
			}
			if !ip4.IsPrivate() || bits != 32 || ones > 24 {
				continue // 只处理 /24 及更宽的私网；更窄的（如 /32 的 VPN 地址）扫了没意义
			}
			base := ip4.Mask(net.CIDRMask(24, 32))
			key := net.IPv4(base[0], base[1], base[2], 0).String()
			seg := key[:strings.LastIndex(key, ".")]
			if !contains(cands, seg) {
				cands = append(cands, subnetCand{sub: seg, rank: rank})
			}
			self[ip4.String()] = true
		}
	}
	sort.SliceStable(cands, func(i, j int) bool { return cands[i].rank < cands[j].rank })
	// 有物理口就只扫物理口（别把名额浪费在 vmnet / utun 上）；
	// 一个物理口都没有时才退回全部 —— NAS 的局域网口常叫 br0 / bond0，
	// 它在排序里算「虚拟」，但那是唯一能扫的口子，绝不能因此报「没有私网网段」。
	usable := cands
	if any := rankZero(cands); any > 0 {
		usable = cands[:any]
	}
	for i, c := range usable {
		if i >= scanMaxSubnets {
			break
		}
		subs = append(subs, c.sub)
	}
	return subs, self, seen
}

// 只跳「确定不是家庭局域网」的接口：Docker / CNI 自己造的网桥。
//
// 刻意不复用 tls.go 的 ifaceNameRank 做排除：那是给「启动时建议哪个地址」排序用的，
// 它把 br 前缀也算虚拟网卡 —— 而 NAS 上 br0 / bond0 常常就是真实局域网口
// （网桥、LXC、群晖 vSwitch）。拿它来过滤会误报「本机没有私网网段」，扫描整条功能失效。
// rank 只用于排序：物理口优先占用网段名额。
func rankZero(list []subnetCand) int {
	n := 0
	for _, c := range list {
		if c.rank == 0 {
			n++
		}
	}
	return n
}

func scanIfaceSkip(name string) bool {
	n := strings.ToLower(name)
	for _, bad := range []string{"docker0", "docker-", "br-", "veth", "virbr", "cni", "flannel", "kube", "lo"} {
		if n == bad || strings.HasPrefix(n, bad) {
			return true
		}
	}
	return false
}

func contains(list []subnetCand, seg string) bool {
	for _, c := range list {
		if c.sub == seg {
			return true
		}
	}
	return false
}

// 网段落在 Docker 默认桥接范围内（172.16.0.0/12）时提醒一句
func scanDockerWarn(subs []string) string {
	for _, s := range subs {
		p := strings.Split(s, ".")
		if len(p) != 2 {
			continue
		}
		a, _ := strconv.Atoi(p[0])
		b, _ := strconv.Atoi(p[1])
		if a == 172 && b >= 16 && b <= 31 {
			return "注意：扫描范围包含 " + s + ".0/24，这通常是 Docker 内部网段。" +
				"若容器不是 host 网络，扫到的不是你的家庭局域网 —— 请改用 network_mode: host。"
		}
	}
	return ""
}

func portOpen(ip string, port int, to time.Duration) bool {
	c, err := net.DialTimeout("tcp", net.JoinHostPort(ip, strconv.Itoa(port)), to)
	if err != nil {
		return false
	}
	_ = c.Close()
	return true
}

type scanHit struct {
	IP   string `json:"ip"`
	Port int    `json:"port"`
	Kind string `json:"kind"`
}

type scanResult struct {
	Devices   []scanHit `json:"devices"`
	Subnets   []string  `json:"subnets"`
	Scanned   int       `json:"scanned"`
	ElapsedMs int64     `json:"elapsedMs"`
	Discover  bool      `json:"discoverable"`
	Warn      string    `json:"warn,omitempty"`
	Probe     bool      `json:"probe,omitempty"`
	Reason    string    `json:"reason,omitempty"`
	Hint      string    `json:"hint,omitempty"`
}

func scanJSON(w http.ResponseWriter, code int, v scanResult) {
	if v.Devices == nil {
		v.Devices = []scanHit{}
	}
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.Header().Set("Cache-Control", "no-store")
	w.WriteHeader(code)
	_ = json.NewEncoder(w).Encode(v)
}

// GET /scan?probe=1 —— 只回答「这个桥会不会扫描」，不真的动手。
// 前端靠它决定按钮出不出（必须看到 devices 数组才算支持）。
func handleScan(w http.ResponseWriter, r *http.Request) {
	subs, self, seen := scanSubnets()
	if r.URL.Query().Get("probe") == "1" {
		scanJSON(w, http.StatusOK, scanResult{Subnets: subs, Probe: true, Discover: len(subs) > 0, Warn: scanDockerWarn(subs)})
		return
	}
	if len(subs) == 0 {
		// 把「本机到底看到些什么」回出去：这种时候没有这一串，用户和支持者都只能猜
		log.Printf("scan: 没有可用网段；本机私网地址 = %v", seen)
		hint := "没找到可扫描的私网 /24 网段。"
		if len(seen) > 0 {
			hint += "本机看到的私网地址：" + strings.Join(seen, "、") + "（掩码窄于 /24 或非 IPv4 的会被跳过）"
		} else {
			hint += "这个进程在本机看不到任何私网 IPv4 地址——容器多半不是 host 网络，请改用 network_mode: host 后重建。"
		}
		scanJSON(w, http.StatusOK, scanResult{Reason: "no-private-subnet", Hint: hint, Warn: scanDockerWarn(nil)})
		return
	}

	scanMu.Lock()
	if scanRun {
		scanMu.Unlock()
		scanJSON(w, http.StatusTooManyRequests, scanResult{Subnets: subs, Discover: len(subs) > 0,
			Reason: "scanning", Hint: "上一次扫描还没结束，稍等几秒再点"})
		return
	}
	if !scanLast.IsZero() && time.Since(scanLast) < scanMinGap {
		left := int((scanMinGap - time.Since(scanLast)).Seconds())
		scanMu.Unlock()
		scanJSON(w, http.StatusTooManyRequests, scanResult{Subnets: subs, Discover: len(subs) > 0,
			Reason: "too-often", Hint: "扫描太频繁了，请 " + strconv.Itoa(left+1) + " 秒后再点"})
		return
	}
	scanRun, scanLast = true, time.Now()
	scanMu.Unlock()
	defer func() { scanMu.Lock(); scanRun = false; scanMu.Unlock() }()

	targets := make([]string, 0, 254*len(subs))
	for _, s := range subs {
		for i := 1; i <= 254; i++ {
			ip := s + "." + strconv.Itoa(i)
			if self[ip] {
				continue
			}
			targets = append(targets, ip)
		}
	}

	var (
		mu    sync.Mutex
		hits  []scanHit
		wg    sync.WaitGroup
		idx   int
		start = time.Now()
	)
	next := func() (string, bool) {
		mu.Lock()
		defer mu.Unlock()
		if idx >= len(targets) {
			return "", false
		}
		t := targets[idx]
		idx++
		return t, true
	}
	for w := 0; w < scanWorkers; w++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for {
				ip, ok := next()
				if !ok {
					return
				}
				if portOpen(ip, scanPort, scanDialTO) {
					mu.Lock()
					hits = append(hits, scanHit{IP: ip, Port: scanPort, Kind: "tcp"})
					mu.Unlock()
				}
			}
		}()
	}
	wg.Wait()

	log.Printf("lan scan: %d 个地址 / %dms → %d 台在 5555 应答", len(targets), time.Since(start).Milliseconds(), len(hits))
	scanJSON(w, http.StatusOK, scanResult{Devices: hits, Subnets: subs, Scanned: len(targets),
		ElapsedMs: time.Since(start).Milliseconds(), Discover: true, Warn: scanDockerWarn(subs)})
}
