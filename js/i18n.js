// 多语言（第一版）：顶栏、标签、新手引导、我的设备、文字输入、连接失败提示。
// 结构刻意做成「一个 key 对应三种语言」的数组，从根上防止漏译 —— 少写一项就会立刻显形，
// 而不是等用户切到英文才看到半句中文。顺序固定：0=简体、1=英文、2=繁體。
// 未覆盖的界面（终端、应用管理、日志细节等）暂时保持简体，后续版本再搬。
const L = {
  // ── 品牌 / 顶栏 ──
  'brand': ['盒子助手', 'BoxADB', '盒子助手'],
  'hdr.connect': ['连接', 'Connect', '連線'],
  'hdr.disconnect': ['断开', 'Disconnect', '中斷'],
  'hdr.devices': ['📱 我的设备', '📱 My devices', '📱 我的裝置'],
  'hdr.ipPh': ['盒子 IP，如 192.168.66.172', 'Device IP, e.g. 192.168.66.172', '裝置 IP，例如 192.168.66.172'],
  'hdr.usb': ['🔌 USB 直连', '🔌 USB direct', '🔌 USB 直連'],
  'hdr.usbTitle': ['用 USB 数据线直连（需 Chrome / Edge）', 'Connect over a USB cable (Chrome / Edge)', '用 USB 線直連（需 Chrome / Edge）'],
  'hdr.wl': ['📶 无线调试', '📶 Wireless debugging', '📶 無線偵錯'],
  'hdr.wlTitle': ['少数机型才需要：用配对码走无线调试，配对后自动固定 5555', 'Only for a few models: pair over wireless debugging, then port 5555 is pinned automatically', '少數機型才需要：用配對碼走無線偵錯，配對後自動固定 5555'],
  'hdr.tutorial': ['教程', 'Tutorial', '教學'],
  'hdr.news': ['更新日志', 'Changelog', '更新記錄'],
  'hdr.langTitle': ['界面语言', 'Interface language', '介面語言'],
  'pill.off': ['未连接', 'Not connected', '未連線'],
  'pill.busy': ['连接中…', 'Connecting…', '連線中…'],
  'pill.on': ['已连接', 'Connected', '已連線'],
  'pill.demo': ['演示中', 'Demo', '示範中'],

  // ── 标签 ──
  'tab.guide': ['🧭 新手引导', '🧭 Guide', '🧭 新手引導'],
  'tab.device': ['📺 设备信息', '📺 Device', '📺 裝置資訊'],
  'tab.install': ['📦 安装应用', '📦 Install', '📦 安裝應用程式'],
  'tab.text': ['⌨️ 文字输入', '⌨️ Text input', '⌨️ 文字輸入'],
  'tab.terminal': ['ADB 终端', 'ADB terminal', 'ADB 終端機'],
  'tab.apps': ['🗂 应用管理', '🗂 Apps', '🗂 應用程式'],
  'tab.remote': ['🎮 遥控器', '🎮 Remote', '🎮 遙控器'],
  'tab.logcat': ['📜 日志', '📜 Logs', '📜 記錄'],

  // ── 新手引导（NAS / Docker 形态）──
  'g2.title': ['已经装在 NAS 上了，不用再装任何东西', 'Already on your NAS — nothing else to install', '已安裝在 NAS 上，不必再裝任何東西'],
  'g2.lead': ['你打开的是常驻在 NAS 里的版本，界面和连接服务在同一个地址，<b>不需要在电脑上装桥接程序</b>。',
    'This is the version that runs on your NAS: the page and the bridge share one address, so <b>no helper app is needed on your computer</b>.',
    '你開啟的是常駐在 NAS 的版本，介面與連線服務在同一個位置，<b>不需要在電腦上安裝橋接程式</b>。'],
  'g2.s1': ['在电视 / 盒子上：<b>设置 → 开发者选项 → 打开「USB 调试」</b>。绝大多数盒子开这个就够了；少数需要「无线调试」配对的机型，页面会自己引导你填配对码',
    'On the TV or box: <b>Settings → Developer options → turn on USB debugging</b>. That is enough for most devices; for the few that need wireless pairing, the page will walk you through it.',
    '在電視 / 電視盒上：<b>設定 → 開發人員選項 → 開啟「USB 偵錯」</b>。多數裝置開這個就夠了；少數需要「無線偵錯」配對的機型，頁面會自行引導你輸入配對碼。'],
  'g2.s2': ['回到这里<b>填盒子 IP</b>，端口不用管，点「连接」',
    'Come back here, <b>enter the device IP</b>, ignore the port, and tap Connect.',
    '回到這裡<b>輸入裝置 IP</b>，端口不用管，按「連線」。'],
  'g2.s3': ['首次连接时电视会弹「允许 USB 调试」，点<b>允许</b> —— 同一台设备只需一次',
    'On first connect the TV shows "Allow USB debugging" — tap <b>Allow</b>. Once per device, not once per browser.',
    '首次連線時電視會跳出「允許 USB 偵錯」，按<b>允許</b> —— 同一個裝置只需一次。'],
  'g2.tip': ['必须用 <code>https://</code> 地址访问：浏览器不允许不加密的页面生成连接盒子所需的密钥。手机、平板、电视浏览器都可以随时打开这个地址管盒子。',
    'Open it over <code>https://</code>: browsers only allow key generation on secure pages. Any phone, tablet or TV browser can manage the device from this address.',
    '必須用 <code>https://</code> 開啟：瀏覽器不允許未加密的頁面產生連線所需的金鑰。手機、平板、電視瀏覽器都能隨時開啟這個位置管理裝置。'],
  'g2.a1': ['▶ 看部署视频教程', '▶ Deployment video', '▶ 觀看部署教學'],
  'g2.a2': ['飞牛版仓库', 'fnOS repo', '飛牛版倉庫'],
  'g2.a3': ['去连我的盒子 →', 'Connect my device →', '去連線我的裝置 →'],

  // ── 连不上 NAS 服务（bridge 弹框）──
  'b2.title': ['连不上 NAS 上的盒子助手服务', 'Cannot reach BoxADB on your NAS', '連不上 NAS 上的盒子助手服務'],
  'b2.desc': ['你现在用的是常驻在 NAS 上的版本，界面和连接服务在同一个地址里。浏览器连不上它，说明这个应用<b>没在运行</b>，或者访问的地址、端口不对 —— 这种情况下填端口、配对都没用。',
    'You are using the version that runs on your NAS, where the page and the bridge share one address. If the browser cannot reach it, the app is <b>not running</b> or the address/port is wrong — entering a port or pairing will not help.',
    '你現在用的是常駐在 NAS 上的版本，介面與連線服務在同一個位置。瀏覽器連不上它，代表這個應用<b>沒有在執行</b>，或存取的位置、端口不對 —— 這種情況下填端口、配對都沒用。'],
  'b2.s1': ['到 NAS 的<b>应用中心</b>看「盒子助手」状态，应为<b>已启动</b>；被停了就点启动',
    'Check BoxADB in your NAS <b>app center</b> — it should say <b>running</b>; start it if it is stopped.',
    '到 NAS 的<b>應用中心</b>檢視「盒子助手」狀態，應為<b>已啟動</b>；被停了就點啟動。'],
  'b2.s2': ['确认用的是<b>加密地址</b>（<code>https://</code> 开头）。用 <code>http://</code> 打开时，浏览器不允许生成连接盒子所需的密钥',
    'Make sure you use the <b>secure address</b> (<code>https://</code>). Over plain <code>http://</code> the browser will not allow key generation.',
    '確認使用的是<b>加密位置</b>（以 <code>https://</code> 開頭）。用 <code>http://</code> 開啟時，瀏覽器不允許產生連線所需金鑰。'],
  'b2.s3': ['确认盒子与 NAS 在<b>同一网络</b>，并且电视上已开启网络调试',
    'Confirm the device and the NAS are on the <b>same network</b>, and debugging is enabled on the TV.',
    '確認裝置與 NAS 在<b>同一網路</b>，且電視已開啟網路偵錯。'],
  'b2.tip': ['应用刚启动可能要等十几秒；实在不行在应用中心里<b>停止再启动</b>一次，然后点「重试连接」。',
    'A fresh start can take ten seconds or so. If it still fails, <b>stop and start</b> it in the app center, then tap Retry.',
    '剛啟動可能要等十幾秒；真的不行就在應用中心<b>停止再啟動</b>一次，然後按「重試連線」。'],

  // ── 新手引导（网页版 + 本机桥形态）──
  'g1.title': ['本网页版只在电脑上可用', 'This web version only works on a computer', '本网页版只能在電腦上使用'],
  'g1.lead': ['它靠<b>电脑上运行的「BoxADB 桥接」程序</b>跟盒子通信。<b>手机和平板装不了桥接程序</b>，所以用手机打开这个网址，什么都连不上 —— 这不是盒子或网络的问题，是形态限制。',
    'It talks to your device through the <b>BoxADB bridge app running on the computer</b>. <b>Phones and tablets cannot run that app</b>, so opening this page on a phone connects to nothing — that is a limitation of this mode, not a fault of your device or network.',
    '它依賴<b>電腦上執行的「BoxADB 橋接」程式</b>與裝置通訊。<b>手機和平板無法安裝橋接程式</b>，所以用手機開啟這個網址什麼都連不上 —— 這不是裝置或網路的問題，而是形態限制。'],
  'g1.s1': ['用<b>电脑</b>打开本页面，并让它和盒子在<b>同一网络</b>（同一 WiFi / 同一路由器）',
    'Open this page on a <b>computer</b> that is on the <b>same network</b> as the device (same Wi-Fi / router).',
    '用<b>電腦</b>開啟本頁面，並讓它與裝置在<b>同一網路</b>（同一 WiFi / 路由器）。'],
  'g1.s2': ['<b>下载并打开桥接程序</b>：Windows / macOS / Linux 都有，解压即用，不用安装、也不用装 adb',
    '<b>Download and start the bridge app</b>: available for Windows / macOS / Linux, unzip and run — no installer, no adb needed.',
    '<b>下載並開啟橋接程式</b>：提供 Windows / macOS / Linux，解壓即用，不用安裝、也不用裝 adb。'],
  'g1.s3': ['在电视 / 盒子上：<b>设置 → 开发者选项 → 打开「USB 调试」</b>。绝大多数盒子开这个就够了；少数需要「无线调试」配对的机型，页面会自己引导你填配对码',
    'On the TV or box: <b>Settings → Developer options → turn on USB debugging</b>. That is enough for most devices; the few that need wireless pairing will be guided right here.',
    '在電視 / 電視盒上：<b>設定 → 開發人員選項 → 開啟「USB 偵錯」</b>。多數裝置開這個就夠了；少數需要「無線偵錯」配對的機型，頁面會自行引導你輸入配對碼。'],
  'g1.s4': ['回到本页<b>填盒子 IP</b>，端口不用填，点「连接」',
    'Back on this page, <b>enter the device IP</b>, leave the port empty, and tap Connect.',
    '回到本頁<b>輸入裝置 IP</b>，端口不用填，按「連線」。'],
  'g1.tip': ['桥接程序窗口要<b>一直开着</b> —— 可以最小化，<b>别退出</b>；窗口一关端口立刻释放。想在手机 / 平板上随时管盒子，就把盒子助手<b>装进 NAS</b>（Docker 版一行命令，飞牛 fnOS 在应用中心搜「盒子助手」），之后手机打开就能用，还自带加密地址。',
    'Keep the bridge window <b>open</b> — you can minimise it, but <b>do not quit</b> it; closing it frees the port immediately. To manage devices from your phone or tablet, install BoxADB <b>on your NAS</b> (one Docker command, or search "盒子助手" in the fnOS app center); after that any device can open the page, over its own secure address.',
    '橋接程式視窗要<b>一直開著</b> —— 可以最小化，<b>別結束</b>；視窗一關端口立即釋放。想在手機 / 平板隨時管理裝置，就把盒子助手<b>裝進 NAS</b>（Docker 版一行指令，飛牛 fnOS 在應用中心搜尋「盒子助手」），之後手機開啟就能用，還自帶加密位置。'],
  'g1.exc': ['唯一的例外：安卓手机 + Chrome / Edge，并且用数据线把盒子<b>直接接到手机上</b> —— 这种情况可以点页头的「USB 直连」试试，它能绕开桥接程序。条件比较苛刻，多数人用不上。',
    'One exception: an Android phone with Chrome / Edge and the device <b>plugged straight into the phone</b> by cable — then try "USB direct" in the header, which bypasses the bridge. The conditions are strict, so most people will not use it.',
    '唯一的例外：安卓手機 + Chrome / Edge，且用線把裝置<b>直接接到手機上</b> —— 這種情況可以點頁首的「USB 直連」，它能繞過橋接程式。條件較嚴格，多數人用不到。'],
  'g1.a1': ['⬇ 下载桥接程序', '⬇ Download the bridge app', '⬇ 下載橋接程式'],
  'g1.a2': ['▶ 电脑端视频教程', '▶ Desktop video guide', '▶ 電腦端教學影片'],
  'g1.a3': ['▶ NAS 版部署教程', '▶ NAS deployment guide', '▶ NAS 版部署教學'],
  'g1.a4': ['我已准备好 → 看看功能', 'I am ready → see the features', '我已準備好 → 看看功能'],
  'b1.title': ['连不上电脑上的桥接程序', 'Cannot reach the bridge app on this computer', '連不上電腦上的橋接程式'],
  'b1.desc': ['网页只负责界面，真正跟盒子说话的是<b>电脑上运行的桥接程序</b>。浏览器连不上它，填端口、配对都无从下手。',
    'The page is only the interface; the <b>bridge app on your computer</b> is what actually talks to the device. If the browser cannot reach it, ports and pairing are moot.',
    '網頁只負責介面，真正與裝置溝通的是<b>電腦上執行的橋接程式</b>。瀏覽器連不上它，填端口、配對都無從下手。'],
  'b1.s1': ['打开<b>「BoxADB 桥接」</b>程序窗口，保持别关（可以最小化，<b>别退出</b>）',
    'Start the <b>BoxADB bridge</b> window and leave it running (minimise is fine, <b>do not quit</b>).',
    '開啟<b>「BoxADB 橋接」</b>視窗並保持開啟（可最小化，<b>別結束</b>）。'],
  'b1.s2': ['确认盒子与这台电脑在<b>同一网络</b>（同一 WiFi / 同一路由器）',
    'Confirm the device and this computer are on the <b>same network</b> (same Wi-Fi / router).',
    '確認裝置與這台電腦在<b>同一網路</b>（同一 WiFi / 路由器）。'],
  'b1.s3': ['页面上填对盒子 IP 即可，端口不用填',
    'Just enter the correct device IP; leave the port empty.',
    '頁面填對裝置 IP 即可，端口不用填。'],
  'b1.tip': ['桥接程序窗口一关端口就立即释放；重新打开即可连上，<b>不用刷新本页</b>。如果你是在手机上打开这个网址，桥接程序装不了，请改用电脑或把盒子助手装进 NAS。',
    'Closing the bridge window frees the port at once; reopening it connects again — <b>no need to reload this page</b>. If you opened this URL on a phone, the bridge app cannot be installed there: use a computer, or install BoxADB on your NAS.',
    '橋接程式視窗一關端口立即釋放；重新開啟即可連線，<b>不用重新整理本頁</b>。如果你是在手機開啟這個網址，橋接程式無法安裝，請改用電腦或把盒子助手裝進 NAS。'],
  'b.retry': ['重试连接', 'Retry', '重試連線'],
  'b.close': ['知道了', 'Got it', '知道了'],
  'b.addr': ['连不上：', 'Cannot reach: ', '連不上：'],

  // ── 我的设备 ──
  'dev.title': ['我的设备', 'My devices', '我的裝置'],
  'dev.scopeServer': ['存在这台 NAS，手机 / 电脑共用同一份', 'Saved on this NAS — shared by phone and computer', '存在這台 NAS，手機 / 電腦共用同一份'],
  'dev.scopeLocal': ['存在这台电脑的浏览器里，换浏览器或无痕窗口不会有', 'Saved in this browser only — not shared with another browser or a private window', '存在這台電腦的瀏覽器裡，換瀏覽器或無痕視窗不會有'],
  'dev.scan': ['🔍 扫描局域网', '🔍 Scan local network', '🔍 掃描區域網路'],
  'dev.scanning': ['🔍 扫描中…', '🔍 Scanning…', '🔍 掃描中…'],
  'dev.rescan': ['🔍 重新扫描', '🔍 Scan again', '🔍 重新掃描'],
  'dev.scanHint': ['正在扫描本机所在网段的 5555 端口…', 'Probing port 5555 across this machine\u2019s subnet…', '正在掃描本機所在網段的 5555 端口…'],
  'dev.keyOn': ['🔑 已启用统一授权：这台 NAS 后面的所有浏览器共用一把钥匙，盒子只需允许一次',
    '🔑 Shared authorization is on: every browser behind this NAS uses one key, so each device approves only once',
    '🔑 已啟用統一授權：這台 NAS 後面的所有瀏覽器共用一把金鑰，裝置只需允許一次'],
  'dev.keyLocked': ['🔒 输入口令解锁后才会启用统一授权', '🔒 Shared authorization turns on after you enter the passphrase', '🔒 輸入口令解鎖後才會啟用統一授權'],
  'dev.empty': ['还没有保存的设备。连上任意一台会自动收录，或点下方「＋ 添加新设备」。<br>注意：这份列表只存在<b>当前这个浏览器</b>里，换浏览器或无痕窗口不会有。',
    'No saved devices yet. Connect one and it is added automatically, or use “＋ Add a device” below.<br>Note: this list lives only in <b>the current browser</b> — another browser or a private window will not see it.',
    '還沒有儲存的裝置。連線任意一台會自動收錄，或按下方「＋ 新增裝置」。<br>注意：這份清單只存在<b>目前這個瀏覽器</b>裡，換瀏覽器或無痕視窗不會有。'],
  'dev.emptyServer': ['还没有保存的设备。连上任意一台会自动收录，或点下方「＋ 添加新设备」。',
    'No saved devices yet. Connect one and it is added automatically, or use “＋ Add a device” below.',
    '還沒有儲存的裝置。連線任意一台會自動收錄，或按下方「＋ 新增裝置」。'],
  'dev.add': ['＋ 添加新设备', '＋ Add a device', '＋ 新增裝置'],
  'dev.cancel': ['取消', 'Cancel', '取消'],
  'dev.ok': ['确定', 'OK', '確定'],
  'dev.connect': ['连接 ›', 'Connect ›', '連線 ›'],
  'dev.pair': ['配对 ›', 'Pair ›', '配對 ›'],
  'dev.disconnect': ['断开', 'Disconnect', '中斷'],
  'dev.connected': ['● 已连接', '● Connected', '● 已連線'],
  'dev.approved': ['已授权·免弹窗', 'Approved · no prompt', '已授權·免彈窗'],
  'dev.tcp': ['5555 应答', 'Answering on 5555', '5555 應答'],
  'dev.pairedTag': ['已配对 · 可直连', 'Paired · direct connect', '已配對 · 可直連'],
  'dev.needPair': ['需配对', 'Needs pairing', '需配對'],
  'dev.wtag': ['📶 重启需重开无线调试', '📶 Re-enable wireless debugging after a reboot', '📶 重啟需重開無線偵錯'],
  'dev.found': ['发现的新设备 · ', 'New devices found · ', '發現的新裝置 · '],
  'dev.pin': ['置顶', 'Pin', '置頂'],
  'dev.unpin': ['取消置顶', 'Unpin', '取消置頂'],
  'dev.rename': ['重命名', 'Rename', '重新命名'],
  'dev.del': ['删除', 'Delete', '刪除'],
  'dev.delAsk': ['删除设备「', 'Delete device “', '刪除裝置「'],
  'dev.delAsk2': ['」？', '”? ', '」？'],
  'dev.namePh': ['设备名称', 'Device name', '裝置名稱'],
  'dev.badIp': ['请输入合法 IPv4，如 192.168.66.172', 'Enter a valid IPv4 address, e.g. 192.168.66.172', '請輸入有效 IPv4，例如 192.168.66.172'],
  'dev.actFail': ['操作失败：', 'Action failed: ', '操作失敗：'],
  'dev.scanFail': ['扫描失败：', 'Scan failed: ', '掃描失敗：'],
  'dev.scanNone': ['没发现新设备。确认盒子已开 USB 调试（或无线调试）、与本机同网段，且已在网络上监听。已收录过的不会再重复出现。',
    'Nothing new found. Check that debugging is on, the device is on this subnet, and it is listening on the network. Saved devices are never listed twice.',
    '沒有發現新裝置。請確認裝置已開 USB 偵錯（或無線偵錯）、與本機同網段，且已在網路上監聽。已收錄過的不會重複出現。'],
  'dev.scanNoMdns': ['当前环境查不到局域网广播（需与设备同网段），而且 5555 上没探到应答。确认盒子已开调试、与本机同网段。',
    'No local broadcasts visible here (you must be on the same subnet), and nothing answered on 5555. Check debugging is on and the device shares this subnet.',
    '目前環境查不到區域網路廣播（需與裝置同網段），而且 5555 上沒探到回應。請確認裝置已開偵錯、與本機同網段。'],
  'dev.scanNoSubnet': ['这个桥没有开启局域网扫描（设 ', 'This bridge has LAN scanning disabled (set ', '這個橋沒有開啟區域網路掃描（設 '],
  'dev.scanNoSubnet2': [' 再重启容器）', '" and restart the container)', ' 後重啟容器）'],

  // ── 文字输入 ──
  'ti.head': ['把中文 / 长文本直接打进电视上当前聚焦的输入框，比遥控器一个键一个键敲快得多。',
    'Send Chinese text or long strings straight into the field the TV is focused on — far faster than pecking with a remote.',
    '把中文 / 長文字直接打进電視目前聚焦的輸入框，比遙控器一個鍵一個鍵敲快得多。'],
  'ti.notConn': ['未连接设备', 'No device connected', '未連線裝置'],
  'ti.needConn': ['先连接一台盒子，才能使用文字输入。', 'Connect a device before using text input.', '先連線一個裝置，才能使用文字輸入。'],
  'ti.ready': ['✅ 文字输入已就绪', '✅ Text input is ready', '✅ 文字輸入已就緒'],
  'ti.readySub': ['ADBKeyBoard 已是当前输入法，可直接把文字发进电视聚焦的输入框。用完点下方「恢复原输入法」。',
    'ADBKeyBoard is the active input method — type into the focused field right away. Use “Restore previous input method” when you are done.',
    'ADBKeyBoard 已是目前輸入法，可直接把文字送進電視聚焦的輸入框。用完按下方「恢復原輸入法」。'],
  'ti.installed': ['⚠️ 已安装，但未设为当前输入法', '⚠️ Installed, but not the active input method', '⚠️ 已安裝，但未設為目前輸入法'],
  'ti.installedSub': ['ADBKeyBoard 已装，但当前输入法不是它。点「启用」切过去即可发送。',
    'ADBKeyBoard is installed but not active. Tap Enable to switch to it, then send.',
    'ADBKeyBoard 已安裝，但目前輸入法不是它。按「啟用」切過去即可傳送。'],
  'ti.setNow': ['⚡ 设为当前输入法', '⚡ Set as active input method', '⚡ 設為目前輸入法'],
  'ti.off': ['⚠️ 文字输入未启用', '⚠️ Text input not enabled', '⚠️ 文字輸入未啟用'],
  'ti.offSub': ['需要一个极小的输入法 <b>ADBKeyBoard</b>（已内置，约 18 KB，无广告、不联网）。点「启用」会自动安装并设为当前输入法。',
    'It needs a tiny input method, <b>ADBKeyBoard</b> (bundled, about 18 KB, no ads, no network). Tap Enable to install and switch to it automatically.',
    '需要一個極小的輸入法 <b>ADBKeyBoard</b>（已內建，約 18 KB，無廣告、不連網）。按「啟用」會自動安裝並設為目前輸入法。'],
  'ti.enable': ['⚡ 一键启用文字输入', '⚡ Enable text input', '⚡ 一鍵啟用文字輸入'],
  'ti.ph': ['输入要发送到盒子的文字…', 'Type the text to send to the device…', '輸入要傳送到裝置的文字…'],
  'ti.send': ['发送 ›', 'Send ›', '傳送 ›'],
  'ti.paste': ['📋 粘贴并发送', '📋 Paste and send', '📋 貼上並傳送'],
  'ti.restore': ['↩️ 恢复原输入法', '↩️ Restore previous input method', '↩️ 恢復原輸入法'],
  'ti.grpEdit': ['编辑', 'Edit', '編輯'],
  'ti.grpAct': ['动作（发送文字并触发输入框的按钮）', 'Actions (send the text, then trigger the field button)', '動作（傳送文字並觸發輸入框的按鈕）'],
  'ti.clear': ['清空输入框', 'Clear field', '清空輸入框'],
  'ti.clearTitle': ['清空电视输入框里已输入的内容', 'Clear what is already typed in the TV field', '清空電視輸入框裡已輸入的內容'],
  'ti.back': ['退格 ⌫', 'Backspace ⌫', '退格 ⌫'],
  'ti.backTitle': ['删除一个字符', 'Delete one character', '刪除一個字元'],
  'ti.all': ['全选', 'Select all', '全選'],
  'ti.allTitle': ['全选当前输入框内容', 'Select everything in the current field', '全選目前輸入框內容'],
  'ti.search': ['🔍 搜索', '🔍 Search', '🔍 搜尋'],
  'ti.done': ['✅ 完成', '✅ Done', '✅ 完成'],
  'ti.enter': ['⏎ 回车', '⏎ Enter', '⏎ Enter'],
  'ti.hint': ['💡 先用<b>遥控器</b>把光标移到电视上的输入框再发送。发多了用「清空 / 退格」直接删，<b>不用退回原输入法</b>。',
    '💡 Move the cursor into the field with the <b>remote</b> first, then send. Sent too much? Use Clear / Backspace — <b>no need to switch back</b>.',
    '💡 先用<b>遙控器</b>把游標移到電視上的輸入框再傳送。送多了用「清空 / 退格」直接刪，<b>不用退回原輸入法</b>。'],
  'ti.curIme': ['当前输入法：', 'Current input method: ', '目前輸入法：'],
  'ti.sysDefault': ['系统默认', 'System default', '系統預設'],
  'ti.credit': ['文字输入基于开源 <b>ADBKeyBoard</b>（GPL-2.0，© senzhk），已内置于本应用。',
    'Text input is built on the open-source <b>ADBKeyBoard</b> (GPL-2.0, © senzhk), bundled with this app.',
    '文字輸入基於開源 <b>ADBKeyBoard</b>（GPL-2.0，© senzhk），已內建於本應用。'],
  'ti.installing': ['安装 ADBKeyBoard…', 'Installing ADBKeyBoard…', '正在安裝 ADBKeyBoard…'],
  'ti.switching': ['切换输入法…', 'Switching input method…', '切換輸入法…'],
  'ti.enabled': ['已启用 · 现在可发送文字', 'Enabled — you can send text now', '已啟用 · 現在可傳送文字'],
  'ti.enableFail': ['启用失败：', 'Enable failed: ', '啟用失敗：'],
  'ti.sent': ['已发送', 'Sent', '已傳送'],
  'ti.sentAct': ['已发送并触发', 'Sent and triggered', '已傳送並觸發'],
  'ti.sendFail': ['发送失败：', 'Send failed: ', '傳送失敗：'],
  'ti.needText': ['请输入文字', 'Type something first', '請先輸入文字'],
  'ti.cleared': ['已清空', 'Cleared', '已清空'],
  'ti.restored': ['已恢复原输入法', 'Previous input method restored', '已恢復原輸入法'],
  'ti.restoreFail': ['恢复失败：', 'Restore failed: ', '恢復失敗：'],
  'ti.clipEmpty': ['剪贴板为空', 'Clipboard is empty', '剪貼簿是空的'],
  'ti.clipFail': ['读剪贴板失败：', 'Could not read the clipboard: ', '讀取剪貼簿失敗：'],

  // ── 外网口令 ──
  'gt.title': ['这个地址不是从家里网络打开的', 'This address is not being reached from your home network', '這個位置不是從家庭網路開啟的'],
  'gt.need': ['需要口令', 'Passphrase required', '需要口令'],
  'gt.desc': ['你像是通过内网穿透或公网地址在访问。盒子助手能把这台机器变成进入你家盒子的通道，所以这种来源要先输口令。局域网里打开则完全不会看到这一屏。',
    'You appear to be reaching this bridge through a tunnel or a public address. BoxADB can turn this machine into a door into your devices, so such sources must unlock first. Opened from your LAN, this screen never appears.',
    '你似乎是透過內網穿透或公網位置存取。盒子助手能把這台機器變成進入你家裝置的通道，所以這種來源要先輸入口令。在區域網路內開啟則完全不會看到這一頁。'],
  'gt.sub': ['6 位口令，由部署的人写在容器的 ', 'The 6-digit passphrase is set in the container\u2019s ', '6 位口令，由部署者寫在容器的 '],
  'gt.sub2': [' 里', ' environment.', ' 裡'],
  'gt.unlock': ['解锁', 'Unlock', '解鎖'],
  'gt.checking': ['校验中…', 'Checking…', '驗證中…'],
  'gt.lanQ': ['我明明是在局域网打开的，为什么被拦？', 'I am on my LAN — why am I blocked?', '我明明是在區域網路開啟，為什麼被攔？'],
  'gt.lanTip': ['NAS 前面套了反代（群晖 / 极空间的网关）时，来源地址会变成 127.0.0.1 之外的那台代理机；部署的人需要给容器加 <code>BRIDGE_TRUST_PROXY=1</code>，否则只能换个入口访问。',
    'If a reverse proxy sits in front of your NAS (Synology / ZSpace gateway), the bridge sees the proxy instead of your LAN address. The person who deployed it needs to set <code>BRIDGE_TRUST_PROXY=1</code>, or use a different entry point.',
    'NAS 前面套了反代（群暉 / 極空間的閘道器）時，來源位置會變成那台代理主機；部署者需要為容器加上 <code>BRIDGE_TRUST_PROXY=1</code>，否則只能改用其他入口。'],
  'gt.badPass': ['口令不对', 'Wrong passphrase', '口令不對'],
  'gt.left': ['（还剩 ', ' (', '（還剩 '],
  'gt.left2': [' 次）', ' tries left)', ' 次）'],
  'gt.short': ['还差几位：口令是 6 个数字', 'Almost — the passphrase is 6 digits', '還差幾位：口令是 6 個數字'],
  'gt.unlocked': ['已解锁，可以继续连盒子了', 'Unlocked — you can connect now', '已解鎖，可以繼續連線'],
  'gt.relocked': ['已重新锁定，下次连接会再要口令', 'Locked again — the next action will ask for the passphrase', '已重新上鎖，下次連線會再要求口令'],
  'gt.netFail': ['解锁请求没发出去：', 'Could not send the unlock request: ', '解鎖請求沒有送出：'],
  'gt.badCfg': ['服务端口令设置无效（需要 6 位数字），请联系部署者', 'The server passphrase is invalid (6 digits required) — contact whoever deployed this', '服務端口令設定無效（需 6 位數字），請聯絡部署者'],
  'gt.chipOn': ['🔓 外网已解锁', '🔓 Remote access unlocked', '🔓 外網已解鎖'],
  'gt.chipOff': ['🔒 未解锁 · 点输入口令', '🔒 Locked · tap to unlock', '🔒 未解鎖 · 點此輸入口令'],
  'gt.chipTitleOn': ['点一下立刻重新上锁', 'Tap to lock again', '點一下立即重新上鎖'],
  'gt.chipTitleOff': ['连接、扫描前需要先解锁', 'Unlock before connecting or scanning', '連線、掃描前需要先解鎖'],
  'gt.needScan': ['扫描需要先解锁口令。', 'Scanning needs the passphrase first.', '掃描需要先輸入口令。'],

  // ── 其它常用提示 ──
  'err.connectFail': ['连接失败：', 'Connection failed: ', '連線失敗：'],
  'err.disconnected': ['已断开', 'Disconnected', '已中斷'],
  'err.connectedTo': ['已连接：', 'Connected: ', '已連線：'],
};

export const DICT = L;   // 供构建期校验漏译用
const ORDER = ['zh', 'en', 'tw'];
let idx = 0;

// 系统语言 → 我们的三档：zh-TW/HK/Hant 走繁体，其余 zh 走简体，其他一律英文
export function detectLang() {
  const n = (typeof navigator !== 'undefined' && (navigator.language || navigator.userLanguage || '')) || '';
  if (/^zh-(TW|HK|MO|Hant)/i.test(n) || /Hant/i.test(n)) return 2;
  if (/^zh/i.test(n)) return 0;
  return 1;
}
export function setLang(i) { idx = ORDER.includes(i) ? i : (typeof i === 'number' ? i : 0); document.documentElement.lang = ['zh-CN', 'en', 'zh-TW'][idx]; }
export function getLang() { return ORDER[idx]; }
export function langIndex() { return idx; }
export function initLang(saved) {
  const i = ORDER.includes(saved) ? saved : (typeof saved === 'number' && saved >= 0 && saved < 3 ? saved : detectLang());
  setLang(i);
  return ORDER[i];
}
export function t(key, fallback) {
  const row = L[key];
  if (!row) return fallback !== undefined ? fallback : key;
  return row[idx] || row[0];
}
// 静态标记：data-i18n 换文本，data-i18n-ph 换 placeholder，data-i18n-title 换 title
export function applyStatic(root) {
  const r = root || document;
  r.querySelectorAll('[data-i18n]').forEach((el) => {
    // 里面有带 id 的子节点（计数徽标一类）时不能整体覆盖，否则那个控件会被抹掉
    if (el.querySelector('[id]')) return;
    el.innerHTML = t(el.dataset.i18n, el.innerHTML);
  });
  r.querySelectorAll('[data-i18n-ph]').forEach((el) => { el.placeholder = t(el.dataset.i18nPh, el.placeholder); });
  r.querySelectorAll('[data-i18n-title]').forEach((el) => { el.title = t(el.dataset.i18nTitle, el.title); });
  const b = document.querySelector('.brand-name'); if (b) b.textContent = t('brand');
}
export const LANG_NAMES = ['简体中文', 'English', '繁體中文'];
export const LANG_SHORT = ['简体', 'EN', '繁中'];
