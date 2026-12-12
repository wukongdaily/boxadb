package main

import "testing"

// 这张表是从一次真实回归里长出来的：NAS 上把 ifaceNameRank（只用于排序）当成排除条件，
// 导致 br0 这种「真实局域网网桥口」被跳过，用户看到「没找到本机在用的私网网段」，
// 而手填 IP 又能连——最难查的那种。所以物理口/网桥口必须参与，只跳容器自己造的接口。
func TestScanIfaceSkip(t *testing.T) {
	keep := []string{"eth0", "eth1", "enp3s0", "eno1", "en1", "br0", "br1", "bond0",
		"vmbr0", "em0", "igb0", "vlan10", "tun0", "utun4", "wg0"}
	skip := []string{"lo", "docker0", "br-a1b2c3d4e5f6", "veth1234@@if5", "virbr0",
		"cni0", "flannel.1", "kube-ipvs0"}
	for _, n := range keep {
		if scanIfaceSkip(n) {
			t.Errorf("不该跳过真实/可用接口 %q", n)
		}
	}
	for _, n := range skip {
		if !scanIfaceSkip(n) {
			t.Errorf("该跳过容器内部接口 %q", n)
		}
	}
}

// 有物理口时，Docker 网段不能占掉 3 个名额中的任何一个
func TestScanDockerWarnOnlyOnDockerRange(t *testing.T) {
	if scanDockerWarn([]string{"192.168.66", "10.0.5"}) != "" {
		t.Errorf("家网段不该触发 Docker 告警")
	}
	if scanDockerWarn([]string{"172.17"}) == "" {
		t.Errorf("172.17（Docker 默认桥接）应触发告警")
	}
	if scanDockerWarn([]string{"172.32"}) != "" {
		t.Errorf("172.32 不在 172.16/12 内，不该告警")
	}
}
