---
articleId: 'ART-011'
title: 'Clash Verge Rev 完整知识百科'
description: '全面解析 Clash Verge Rev 的 Tauri 架构、Mihomo 内核机制、Service Mode 与 TUN 模式配置、Profiles Merge 覆写及常见故障排查。'
category: '客户端百科'
pillar: 'clients'
tags: ['Clash Verge Rev', 'Mihomo', '桌面客户端', 'Tauri']
pubDate: '2026-12-04'
updatedDate: '2026-12-04'
featured: true
primaryKeyword: 'Clash Verge Rev教程'
secondaryKeywords: ['Clash Verge Rev下载', '2026 Windows Clash替代品', 'Clash Profiles Merge覆写']
researchScope: 'Clash Verge Rev 跨平台桌面代理客户端技术架构与运维指南'
directAnswer: 'Clash Verge Rev 是目前 Windows、macOS 与 Linux 平台上最主流的开源 Clash 继任客户端。它采用 Tauri（Rust）构建图形界面并默认内置 Mihomo（原 Clash.Meta）代理内核，内存占用低，完整支持 VLESS Reality、Hysteria2、AnyTLS 等现代协议以及原生 TUN 虚拟网卡模式与规则覆写。'
relatedSlugs: ['mihomo-core-deep-dive', 'clash-subscription-config-guide', 'tun-mode-vs-system-proxy']
reviewStatus: '编辑部复核通过'
evidence:
  - claim: 'Clash Verge Rev 基于 Tauri 架构并内置 Mihomo 内核，支持 Windows/macOS/Linux'
    sourceLevel: 'A-官方资料'
    verificationStatus: '已核实'
    detail: '核查自 github.com/clash-verge-rev/clash-verge-rev 官方开源仓库。'
references:
  - title: 'Clash Verge Rev 官方 GitHub 仓库'
    url: 'https://github.com/clash-verge-rev/clash-verge-rev'
    sourceType: 'official'
  - title: '机场研究所客户端百科：Clash Verge Rev'
    url: '/clients/clash-verge-rev/'
    sourceType: 'editorial'
faq:
  - question: 'Clash Verge Rev 和已经停更的 Clash for Windows 有什么区别？'
    answer: '原 Clash for Windows 基于 Electron 且已停止维护，底层停留在旧版 Clash Premium 内核；Clash Verge Rev 使用轻量级 Tauri 架构，持续开源维护，内置活跃更新的 Mihomo 内核，原生支持 Hysteria2、VLESS Reality、AnyTLS 等现代协议。'
  - question: '在 Windows 上开启 TUN 模式为什么提示需要先安装服务模式？'
    answer: '创建和接管系统级虚拟网卡（Wintun）需要操作系统管理员权限。安装内置 Service Mode 后，客户端可以在不每次弹出 UAC 权限弹窗的前提下安全稳定地启停 TUN 模式。'
---

## 一、定位与底层架构：为什么它接过了桌面端的接力棒？

2023 年底原版 Clash 与 Clash for Windows（CFW）相继归档停更后，桌面代理客户端生态一度出现短暂的真空期。社区里冒出过不少临时分支，有的把旧版 Electron 壳子换个图标继续打包，有的干脆闭源收费。经过两轮自然淘汰，**Clash Verge Rev** 从最初的 Clash Verge 社区接续分支成长为 Windows、macOS、Linux 三端装机量最高的开源 Clash 系客户端。

它能站稳脚跟，并不是因为界面画得有多花哨，而是工程架构选型恰好踩在了桌面端长期痛点上。

### 1. Tauri（Rust）与 Electron 的本质差异

老一代桌面代理工具（包括 CFW 和早期部分面板工具）大多基于 Electron 构建。Electron 的工作原理是在应用安装包里塞入一整套 Chromium 渲染引擎与 Node.js 运行时。这意味着哪怕你把窗口最小化到系统托盘，后台依然挂着好几个渲染进程与 GPU 进程，日常静默占用几百 MB 内存是家常便饭，安装包体积动辄上百 MB。

Clash Verge Rev 选择了基于 Rust 编写的 **Tauri** 框架（并在大版本演进中全面转向 Tauri v2）：

- **复用系统原生 WebView**：在 Windows 上直接调用微软内置的 Edge WebView2，在 macOS 上调用系统 WKWebView，在 Linux 上调用 WebKitGTK。安装包体积被压缩到十几至二十几 MB，且关闭主窗口退居托盘后，前端渲染层可以彻底释放内存。
- **Rust 负责系统级脏活累活**：系统代理注册表修改、进程生命周期托管、配置文件读写、服务模式通信以及托盘菜单交互全部由 Rust 后端直接执行，避免 Node.js 桥接带来的权限和性能损耗。
- **轻量前端状态同步**：界面层通过 Tauri Command 与 Rust 后端通信，再由后端或前端直接对接内核暴露的外部控制接口（External Controller），实时渲染连接列表、流量曲线和节点延迟。

### 2. GUI 控制层与代理内核的彻底解耦

很多刚接触代理工具的读者会把「客户端」和「内核」混为一谈。在 Clash Verge Rev 的运行机制中，这两者是完全独立的进程：

- **图形控制层（`clash-verge`）**：本身不转发哪怕一个字节的网络代理流量。它的职责是拉取订阅、执行 Merge 与 JavaScript 覆写、合并生成最终的运行时配置（`clash-verge.yaml`）、拉起或重启内核进程，以及接管系统代理和托盘快捷操作。
- **流量转发层（[Mihomo 内核](/clients/mihomo/)）**：以 Sidecar（伴生子进程）形式运行，二进制文件名通常为 `verge-mihomo`（或 `verge-mihomo-alpha`）。它负责读取最终生成的配置，完成加密协议握手、DNS 解析、规则树匹配以及 TUN 虚拟网卡收发包。

这种解耦架构带来两个非常现实的好处：第一，即便 GUI 界面偶发卡顿或被你手动关闭，只要内核或系统服务仍在运行，底层连接不会莫名其妙断开；第二，当上游协议栈（例如 AnyTLS、VLESS Reality 变体或新版本 Hysteria2 参数）更新时，你无需等待整个客户端重做，直接在设置里切换内置的 Mihomo 正式版或 Alpha 预览版内核即可跟进。关于内核本身的规则引擎与 DNS 原理，可以配合阅读 [Mihomo 内核深度介绍](/articles/mihomo-core-deep-dive/)。

| 架构维度 | Clash Verge Rev | 旧版 Clash for Windows | 原生命令行 Mihomo |
| :--- | :--- | :--- | :--- |
| **桌面框架** | Tauri (Rust + 系统 WebView) | Electron (内置 Chromium) | 无图形界面 |
| **默认代理内核** | Mihomo（活跃维护，支持新协议） | Clash Premium（已停更） | Mihomo |
| **开源与可审计性** | 完全开源，社区持续维护 | 闭源，已停止维护 | 完全开源 |
| **常驻内存占用** | 极低（退居托盘后主要为内核占用） | 偏高（Chromium 多进程常驻） | 最低 |
| **配置覆写能力** | 原生支持全局/单订阅 Merge 与 JS 脚本 | 支持 Parsers / Mixin | 需手动编辑 YAML 或外部脚本 |
| **系统级 TUN 接管** | 内置 Service Mode，跨平台统一管理 | 内置 Service Mode（仅 Windows） | 需手动配置权限与路由表 |

---

## 二、跨平台安装、来源核验与权限初始化

代理客户端会接管本机几乎全部出站网络流量，甚至在开启 TUN 模式时获得系统级网卡权限。**下载渠道的安全核验永远排在第一步**。市面上存在大量仿冒官网，域名长得和官方仓库几乎一模一样，里面打包的安装包往往被植入了窃取浏览器 Cookie、剪贴板替换钱包地址或后台静默挖矿的恶意代码。

### 1. 官方来源与架构核对

获取安装包的唯一可信路径是官方 GitHub Releases 仓库（`clash-verge-rev/clash-verge-rev`）。下载前请先确认自己设备的处理器架构，并在下载后核对 Release 页面附带的校验信息：

- **Windows 平台**：绝大多数台式机与笔记本选择 `x64-setup.exe`（NSIS 安装版）；搭载高通骁龙 X 系列芯片的 ARM 笔记本选择 `arm64-setup.exe`。如果你习惯把软件放在 U 盘或独立目录里做免安装便携管理，可以选择对应的 Portable 压缩包，但要注意便携版在开启系统服务模式时仍需管理员权限写入服务注册表。
- **macOS 平台**：M1/M2/M3/M4 系列芯片的 Mac 务必下载 `aarch64.dmg`；老款 Intel 芯片 Mac 下载 `x64.dmg`。如果装错架构通过 Rosetta 2 转译运行，不仅功耗偏高，部分内核系统调用和虚拟网卡初始化也会出现莫名其妙的异常。
- **Linux 平台**：Ubuntu/Debian 系选择 `.deb`，Fedora/RHEL 系选择 `.rpm`，Arch Linux 可通过 AUR 维护的合规包安装；跨发行版测试可选 `AppImage`，但要留意 AppImage 模式下自启动和 Polkit 提权需要额外配置路径。

### 2. 三大操作系统的初始化避坑要点

**Windows 初始化注意点：**
安装过程本身很顺畅，但有两个高频拦路虎。第一是系统自带的 Microsoft Defender 或第三方杀毒软件误报——因为 `verge-mihomo.exe` 需要监听本地端口并具备创建虚拟网卡的能力，部分安全软件会直接把它静默隔离，导致打开客户端后提示「内核启动失败」。遇到这种情况，在确认安装包来自官方仓库的前提下，将 Clash Verge Rev 的安装目录与用户数据目录（通常位于 `%APPDATA%\io.github.clash-verge-rev.clash-verge-rev`）加入安全软件排除项即可。第二是极少数精简版 Windows 10 缺少 Edge WebView2 Runtime，会导致打开后白屏，去微软官网补装一份 WebView2 常青引导程序即可解决。

**macOS 初始化注意点：**
开源软件大多没有花钱购买苹果开发者公证签名，首次将应用拖入「应用程序」文件夹并双击时，macOS Gatekeeper 会弹窗提示「应用已损坏，无法打开」或「无法验证开发者」。这不是文件下载坏了，而是苹果的隔离属性（Quarantine）在起作用。打开「终端」，执行以下命令清除该应用的隔离标记即可正常启动：

```bash
sudo xattr -r -d com.apple.quarantine "/Applications/Clash Verge.app"
```

此外，如果你在 macOS 上启用了开机自启和 TUN 模式，系统会在「登录项与扩展」中要求允许后台项运行，请保持允许状态，否则重启电脑后服务守护进程无法拉起。

**Linux 初始化注意点：**
在 Debian/Ubuntu 桌面环境下通过 `sudo apt install ./Clash.Verge_*.deb` 安装通常会自动拉齐 `libwebkit2gtk` 等依赖；若在 Wayland 会话（尤其是搭配 NVIDIA 闭源驱动）下出现界面闪烁或白屏，尝试在启动环境变量中加入 `WEBKIT_DISABLE_DMABUF_RENDERER=1` 往往能立竿见影地解决渲染问题。

---

## 三、从零到可用：订阅导入、策略组与代理模式

安装完成后，千万不要急着把设置里的开关全点一遍。一套干净的初始化流程只需要四步，每一步背后都有明确的网络逻辑。

### 1. 订阅导入与配置激活

在左侧导航栏进入「订阅（Profiles）」页面，将服务商提供的 Clash/Mihomo 订阅链接粘贴到顶部输入框并点击「导入」。导入成功后界面会出现一张配置卡片，**务必用鼠标左键点击该卡片，直到它呈现高亮选中状态**——很多新手导入后发现代理页空空如也，原因仅仅是当前激活的依然是默认的空白配置文件。

右键点击配置卡片进入「编辑信息」，建议顺手做好三项微调：
- **自动更新间隔（Update Interval）**：一般设为 `720` 分钟（12 小时）或 `1440` 分钟（24 小时）即可。设得太短（例如每 10 分钟拉一次）不仅容易触发机场订阅接口的频率限制，还会频繁重载内核导致正在进行的 SSH 或视频会议断线。
- **订阅拉取代理策略**：如果机场的订阅域名在国内直连经常超时，可以在订阅配置里勾选「使用代理更新」，但前提是当前已有可用节点；一旦全部节点过期，记得取消勾选以防陷入死循环。
- **流量与到期提醒**：只要服务商在 HTTP 响应头里规范返回了 `Subscription-Userinfo` 字段，卡片底部就会自动渲染已用流量、总流量和到期时间。如果你对订阅格式转换或节点字段有更深入的疑问，可以参考 [Clash 订阅与配置管理实战指南](/articles/clash-subscription-config-guide/)。

### 2. 三种代理模式与策略组逻辑

切换到左侧「代理（Proxies）」页面，顶部有三个核心运行模式：

- **规则（Rule，日常必选）**：严格按照配置文件里的 `rules` 列表逐条匹配。国内网站、局域网、银行客户端走 `DIRECT` 直连，海外服务走指定策略组，广告或追踪域名走 `REJECT`。这是兼顾速度、流量成本与国内外兼容性的唯一正解。
- **全局（Global，仅限排障）**：把所有流量（除极少数底层回环和直连保护）统统塞进 `GLOBAL` 策略组指定的单一节点。日常开全局会导致访问国内视频、网盘、微信图片绕道海外，延迟暴涨且白白消耗昂贵的[专线流量](/lines/)。它只适合用来快速判断「某个网站打不开究竟是规则写漏了，还是节点本身挂了」。
- **直连（Direct，临时关闭分流）**：所有流量直接走本地宽带出口，相当于保留客户端运行但暂停代理转发。

在规则模式下，你会看到机场预设的各类策略组，理解它们的类型能帮你少踩很多坑：
- **手动选择（`select`）**：完全由你指定走哪个节点，适合对出口地区有强要求的场景（例如固定香港节点刷日常、固定日本或美国节点用 AI 工具）。
- **自动测速（`url-test`）**：内核会定期向指定测速地址发起轻量 HTTP 请求，自动切到当前延迟最低的节点。注意它的缺点：频繁切换出口 IP 容易触发银行、Steam、PayPal 或 ChatGPT 的风控校验。
- **故障转移（`fallback`）**：按列表顺序优先使用第一个可用节点，只有当它彻底不可达时才切到第二个。比 `url-test` 更稳重，适合需要长期保持单一出口 IP 的办公与开发场景。
- **负载均衡（`load-balance`）**：把不同连接分散到多个节点上。除非明确配置了 `consistent-hashing`（按目标域名哈希粘滞），否则极易造成同一个网站的登录态和静态资源来自不同国家 IP，引发验证码弹窗甚至封号，普通用户不建议开启。

### 3. 系统代理与 TUN 模式该怎么选？

在左侧「设置（Settings）」页面，你会看到两个最核心的接管开关：**系统代理（System Proxy）**与 **TUN 模式（Tun Mode）**。

系统代理的本质，只是往操作系统的网络配置里写了一条记录（Windows 写注册表 `Internet Settings`，macOS 调 `networksetup`），告诉本机软件「本机 `127.0.0.1:7897` 有一个混合 HTTP/SOCKS5 代理端口」。Chrome、Edge、Safari 等浏览器很听话，会自动把流量发给这个端口；但命令行终端（PowerShell、Bash）、Git、Node.js/Python 包管理器、Docker、Cursor/VS Code 的部分扩展以及绝大多数 UWP 应用和 PC 游戏，**压根不读系统代理设置**，它们会直接绕过客户端走本地宽带。

因此，如果你的使用场景仅限于日常浏览器查资料、看视频，只开「系统代理」就足够清爽；但只要你涉及开发工具、命令行、AI 桌面客户端或全流量接管，就必须启用 **TUN 模式**。关于两者在协议栈层级、UDP 支持度与性能开销上的完整剖析，请对照阅读 [TUN 模式与系统代理深度对比](/articles/tun-mode-vs-system-proxy/)。

---

## 四、Service Mode 与 TUN 虚拟网卡深度配置

很多人在 Windows 上点击「TUN 模式」开关时，会发现开关弹了回去，或者右上角弹出「请先安装服务模式」的提示。这不是软件出 Bug，而是操作系统内核安全模型在起作用。

### 1. 为什么 TUN 模式绕不开 Service Mode？

TUN 模式的原理是在操作系统网络栈中注册一块虚拟的 L3 层网卡（Windows 下基于 WireGuard 团队开源的 Wintun 驱动，macOS 下为 `utun` 设备，Linux 下为 `/dev/net/tun`），并修改系统默认路由表，把本机所有符合条件的 TCP/UDP/ICMP 数据包都牵引到这块虚拟网卡里，再交由 Mihomo 内核解包、嗅探、分流并转发。

在现代操作系统里，创建虚拟网卡和改写全局路由表属于高危特权操作，普通用户权限进程绝对不被允许执行。早期客户端的做法是要求用户「以管理员身份运行整个客户端」，但这会带来两个糟糕后果：一是每次开机都会弹刺眼的 UAC 权限确认框，甚至导致开机自启失效；二是把整个带有 WebView 渲染器的 GUI 暴露在管理员权限下，安全攻击面过大。

Clash Verge Rev 引入的 **Service Mode（服务模式）** 给出了标准的工程解法：它在系统中安装一个体积极小、职责单一的后台特权守护服务（Windows 服务名通常为 `clash-verge-service`，macOS 通过 `launchd` 注册，Linux 通过 `systemd` 注册）。日常使用时，GUI 依然以普通用户低权限运行；当你需要开启 TUN 模式时，GUI 通过受限的本地通信通道通知后台服务，由后台服务以高权限拉起 Mihomo 内核并挂载虚拟网卡。

**安装与校验步骤：**
在「设置 → Clash 设置」中点击「服务模式」旁边的盾牌图标进行安装。安装完成后，图标会变成绿色实心盾牌，此时无需重启电脑，即可直接打开「TUN 模式」开关。如果升级系统大版本或重装客户端后发现盾牌变灰或提示版本不匹配，点击「卸载服务」再重新安装一次，通常 10 秒内即可恢复正常。

### 2. TUN 核心参数调优指南

点击「TUN 模式」右侧的齿轮图标，可以看到几项直接决定稳定性和吞吐量的关键参数：

- **网络栈（Stack）**：有 `system`、`gvisor` 和 `mixed` 三个选项。
  - `system` 栈直接复用操作系统内核的 TCP/IP 协议栈，吞吐量最高、CPU 占用最低，适合千兆宽带大文件下载，但在某些装了奇葩防火墙或杀毒驱动的 Windows 机器上可能出现连不上网的情况。
  - `gvisor` 栈完全在用户态用 Go 语言模拟协议栈，兼容性极强，不受宿主机防火墙干扰，代价是高并发下载时 CPU 占用偏高。
  - **`mixed` 栈（强烈推荐默认选用）**：TCP 流量走 `system` 栈保证高吞吐和低延迟，UDP 流量走 `gvisor` 栈保证游戏联机、QUIC（HTTP/3）与语音通话的稳定性，是桌面端的黄金平衡点。
- **自动设置全局路由（`auto-route`）**：必须开启，否则虚拟网卡建好了但系统路由表不会把流量导向它。
- **严格路由（`strict-route`）**：开启后会更彻底地防止流量从物理网卡侧漏，但如果你同时开启了本地局域网共享、或者需要访问宿主机上跑的 WSL2 / Hyper-V 虚拟机，开启 `strict-route` 反而可能把本地子网流量锁死，遇到局域网不通时建议先关闭它测试。
- **自动选择流量出口接口（`auto-detect-interface`）**：必须开启，它能防止 Mihomo 自己发出的代理加密流量又被路由表吸回 TUN 网卡，彻底杜绝「自己代理自己」的死循环。
- **DNS 劫持（`dns-hijack`）**：建议保持默认的 `any:53` 与 `tcp://any:53`。这样哪怕某个软件硬编码了 `8.8.8.8` 或 `114.114.114.114` 发起 DNS 查询，也会被 TUN 网卡精准拦截并送入 Mihomo 的内置 DNS 引擎，避免规则失效。

### 3. WSL2、Docker 与企业 VPN 共存方案

Windows 开发者最常遇到的尴尬是：一开 Clash Verge Rev 的 TUN 模式，WSL2 里就 `ping` 不通外网，或者 `apt update` 直接卡死。

在 Windows 11 22H2 及以上版本中，最省心的根治方案是启用 WSL2 的 **镜像网络模式（Mirrored Networking）**。在用户主目录（`C:\Users\<你的用户名>\.wslconfig`）中写入以下配置，然后执行 `wsl --shutdown` 重启子系统：

```ini
[wsl2]
networkingMode=mirrored
dnsTunneling=true
autoProxy=true
```

开启 `mirrored` 模式后，WSL2 与 Windows 宿主机共享同一套网络接口视图，Clash Verge Rev 的 TUN 模式可以直接无缝接管 WSL2 内的全部 TCP/UDP 与 DNS 请求，不再需要手动写 `export http_proxy` 环境变量，也不用操心宿主机虚拟网桥的防火墙放行规则。同时，记得在 TUN 设置的「排除网段（`route-exclude-address`）」中保留局域网与 Docker 默认网段（如 `192.168.0.0/16`、`172.16.0.0/12`、`10.0.0.0/8`），以免容器间通信被误伤。

如果工作中必须临时连接公司的 Cisco AnyConnect、FortiClient 或 WireGuard 企业 VPN，**请先关闭 Clash Verge Rev 的 TUN 模式**。两块虚拟网卡同时争夺系统默认路由表几乎必然导致断网或内网丢包。这种场景下的稳妥做法是：让企业 VPN 独占虚拟网卡，Clash Verge Rev 退回「系统代理」模式，仅接管浏览器流量，并在系统代理忽略列表（Bypass）里把公司内网域名和网段全部放行。

---

## 五、进阶核心武器：Profiles Merge 与 JavaScript 覆写

绝大多数机场下发的订阅文件都是面向大众的通用模板，很难完全贴合你的个性化需求：也许你希望把公司内部 GitLab 域名强制直连，也许你想把 Cursor、Claude 或某款小众学术数据库固定走美国住宅节点，又或者你嫌机场默认给的 DNS 配置在本地解析太慢。

如果你直接右键订阅卡片选择「编辑文件」去硬改 YAML，确实当下能生效，但只要过几个小时订阅自动更新一次，所有心血就会瞬间被机场的新文件覆盖得一干二净。

Clash Verge Rev 解决这个痛点的核心机制，就是**非侵入式配置覆写体系**，包含 **Merge（YAML 合并）** 与 **Script（JavaScript 动态脚本）** 两种方式，并且每种都支持「全局生效（作用于所有订阅）」和「单订阅生效（仅作用于某一张订阅卡片）」。

### 1. 覆写执行顺序与合并规则

当你切换或更新订阅时，Clash Verge Rev 会按固定流水线拼装最终交给 Mihomo 内核的运行时配置：

1. 读取原始订阅 YAML 文件；
2. 依次应用「全局扩展覆写配置（Global Merge）」与「单订阅 Merge」；
3. 依次执行「全局扩展脚本（Global Script）」与「单订阅 Script」里的 `main(config, profileName)` 函数；
4. 叠加客户端「设置」面板中的 GUI 开关（如端口、允许局域网、TUN 开关、日志级别）；
5. 写入最终的运行时配置并通知 Mihomo 重载。

理解这个顺序非常关键：对于简单静态的字段补充（例如追加几条分流规则、往 `fake-ip-filter` 里加几个内网域名），用 **Merge** 最直观；而当你需要按正则表达式批量筛选节点、动态生成新的地区策略组、或者根据不同订阅名称做条件判断时，**JavaScript 脚本**才是降维打击。

### 2. Profiles Merge 实战：追加规则与覆写 DNS

在「订阅」页面右键点击你的主订阅（或在底部找到「全局扩展覆写配置」），选择「编辑 Merge」。Clash Verge Rev 支持 `prepend-rules`（插在原有规则最前面，优先级最高）、`append-rules`（追加在末尾）以及同名字段深度合并。下面是一份经过生产环境验证的 Merge 模板：

```yaml
# 优先级最高：插入在机场原有 rules 列表的最前方
prepend-rules:
  # 强制公司内网与本地开发域名直连，防止误走代理导致内网拒绝访问
  - DOMAIN-SUFFIX,corp.example.com,DIRECT
  - DOMAIN-SUFFIX,local.dev,DIRECT
  - IP-CIDR,10.20.0.0/16,DIRECT,no-resolve

  # 强制指定 AI 与开发相关域名走自定义策略组（假设订阅中存在 "AI 专用" 或 "🇺🇸 美国节点"）
  - DOMAIN-SUFFIX,openai.com,🇺🇸 美国节点
  - DOMAIN-SUFFIX,chatgpt.com,🇺🇸 美国节点
  - DOMAIN-SUFFIX,anthropic.com,🇺🇸 美国节点
  - DOMAIN-SUFFIX,claude.ai,🇺🇸 美国节点
  - DOMAIN-SUFFIX,cursor.sh,🇺🇸 美国节点

# 深度合并 DNS 设置，补全 Fake-IP 放行名单
dns:
  enable: true
  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16
  # 在原有过滤列表基础上，重点放行内网、NTP 对时、打印机与局域网服务
  fake-ip-filter:
    - '*.lan'
    - '*.local'
    - '*.localdomain'
    - '*.corp.example.com'
    - 'time.*.com'
    - 'ntp.*.com'
    - '+.msftconnecttest.com'
    - '+.msftncsi.com'
    - 'localhost.ptlogin2.qq.com'
```

写完保存后，不需要重启软件，点击订阅卡片上的刷新或重新选中即可立即生效。你可以右键订阅选择「查看运行配置（Runtime Config）」来检查最终合并后的 YAML，确认你加的规则确实排在了 `rules:` 的最顶部。

### 3. JavaScript 扩展脚本实战：动态分组与节点清洗

很多机场的订阅里混杂着「剩余流量：XXX GB」「官网地址」「过期提醒」这类假节点，或者没有把日本、新加坡、美国节点单独拆成自动测速组，每次换一家机场都要手动改规则，非常折腾。通过「全局扩展脚本」，你可以写一段通用的 JavaScript，无论以后换哪家机场订阅，都能自动洗净节点、统一开启域名嗅探，并动态组装出你顺手的 AI 专用策略组：

```javascript
// Clash Verge Rev 全局扩展脚本示例
function main(config, profileName) {
  if (!config || !Array.isArray(config.proxies)) {
    return config;
  }

  // 1. 过滤掉常见的流量/到期提示等非真实节点
  const excludePattern = /剩余流量|套餐到期|官网|失联|重置|Traffic|Expire|Direct/i;
  const validProxies = config.proxies.filter(
    (p) => p && p.name && !excludePattern.test(p.name)
  );
  config.proxies = validProxies;

  // 2. 按关键词提取适合 AI 服务的地区节点（美/日/新/台）
  const aiNodeNames = validProxies
    .filter((p) => /美国|US|日本|JP|新加坡|SG|台湾|TW/i.test(p.name))
    .map((p) => p.name);

  // 3. 若匹配到节点，注入一个名为 "AI-Route" 的故障转移组
  if (aiNodeNames.length > 0 && Array.isArray(config['proxy-groups'])) {
    const aiGroup = {
      name: 'AI-Route',
      type: 'fallback',
      proxies: aiNodeNames,
      url: 'https://www.gstatic.com/generate_204',
      interval: 300,
      lazy: true,
    };
    // 防止重复注入
    config['proxy-groups'] = config['proxy-groups'].filter(
      (g) => g.name !== 'AI-Route'
    );
    config['proxy-groups'].unshift(aiGroup);

    // 4. 在规则最顶部注入 AI 域名分流规则
    const aiRules = [
      'DOMAIN-SUFFIX,openai.com,AI-Route',
      'DOMAIN-SUFFIX,chatgpt.com,AI-Route',
      'DOMAIN-SUFFIX,claude.ai,AI-Route',
      'DOMAIN-SUFFIX,anthropic.com,AI-Route',
      'DOMAIN-SUFFIX,gemini.google.com,AI-Route',
    ];
    config.rules = [...aiRules, ...(config.rules || [])];
  }

  // 5. 强制开启流量嗅探，避免部分应用直连 IP 导致域名规则失效
  config.sniffer = {
    enable: true,
    'force-dns-mapping': true,
    'parse-pure-ip': true,
    sniff: {
      HTTP: { ports: [80, '8080-8880'], 'override-destination': true },
      TLS: { ports: [443, 8443] },
      QUIC: { ports: [443, 8443] },
    },
    'skip-domain': ['Mijia Cloud', '+.push.apple.com'],
  };

  return config;
}
```

**脚本排错小技巧**：如果保存脚本后提示「Script Error」，绝大多数情况是机场原始配置里某个字段为空（比如 `config.rules` 未定义），或者你在脚本里引用了一个不存在的策略组名称导致 Mihomo 校验失败。养成在脚本里先做 `Array.isArray(...)` 判空保护的习惯，并随时打开左侧「日志（Logs）」面板查看具体的报错行号，几秒钟就能定位根因。

---

## 六、DNS 分流、Fake-IP 机制与防泄漏调优

在日常排障统计中，超过一半「明明节点延迟很低，但网页转半天打不开」或者「开了代理反而连不上公司内网和 NAS」的疑难杂症，根源都不在代理节点本身，而在 **DNS 解析链路的错配**。

### 1. Fake-IP 与 Redir-Host 的日常取舍

Clash Verge Rev 底层依赖 Mihomo 内置的 DNS 服务器，在开启 TUN 模式时主要运行在两种增强模式下：

- **Fake-IP 模式（桌面端默认推荐）**：当浏览器询问 `github.com` 的 IP 时，Mihomo 不会真的等上游 DNS 返回结果，而是瞬间分配一个 `198.18.0.x` 保留段的虚假 IP 塞给系统，同时在内存里记下「`198.18.0.x` = `github.com`」。紧接着浏览器向这个假 IP 发包，包进入 TUN 网卡后，Mihomo 查表还原出 `github.com`，命中代理规则，直接把域名发给海外节点由远端解析。整个过程**彻底消除了本地 DNS 往返延迟**，也杜绝了本地运营商 DNS 污染或泄漏你访问过的海外域名。
- **Redir-Host 模式（内网重度用户备选）**：Mihomo 必须先向配置的 `nameserver` 拿到真实 IP，再根据规则放行或转发。它的缺点是首次访问冷门域名时会多出一轮 DNS 查询耗时，且如果 DNS 配置不当，可能把海外域名发给国内 DNS 导致污染或暴露查询记录；优点是本机看到的永远是真实 IP，对那些极其挑剔 IP 归属的奇葩内网认证软件、局域网共享工具最友好。

### 2. 酒店 Wi-Fi、NAS 与企业内网放行实操

使用 Fake-IP 模式时，最大的坑是**公共 Wi-Fi 的 Captive Portal（认证弹窗页面）打不开**，以及**局域网域名（如 `nas.local`、路由器管理页 `miwifi.com`）解析成 `198.18.0.x` 后无法访问**。

解决办法非常清晰：
1. 将常见的局域网后缀（`*.lan`、`*.local`）、路由器域名、Windows 网络连通性探测域名（`+.msftconnecttest.com`、`+.msftncsi.com`）以及苹果探测域名（`captive.apple.com`）全部写进 `dns.fake-ip-filter`。
2. 在机场配置或 Merge 覆写中，明确区分三组 DNS 服务器：`default-nameserver` 只放纯 IP 的国内快速 DNS（如 `223.5.5.5`、`119.29.29.29`），用于解析加密 DNS 域名本身；`proxy-server-nameserver` 用于解析机场节点的落地域名，确保连接节点前不会陷入循环；`nameserver` 与 `nameserver-policy` 则按国内外域名分流，国内走阿里/腾讯 DoH，国外走 Cloudflare/Google DoH 或直接交由节点远端解析。
3. 开启 `dns.respect-rules: true`（需要搭配 `proxy-server-nameserver`），让 DNS 查询请求本身也遵循分流规则，从根本上杜绝访问海外网站时 DNS 请求偷偷从国内宽带明文溜出去的 **DNS Leak（DNS 泄漏）**。

### 3. IPv6 与 WebRTC 的隐患控制

如今国内家庭宽带与校园网普遍分配了公网 IPv6 地址。如果你的本地网络有 IPv6，但机场节点仅支持 IPv4 转发，浏览器在访问同时支持双栈的海外网站（如 Google、YouTube、Cloudflare 托管站点）时，可能会尝试通过本地直连 IPv6 握手，导致卡顿、超时甚至真实地理位置暴露。如果你不确信当前机场全线支持 IPv6 代理，建议在 Clash Verge Rev 的设置里将「IPv6」开关保持关闭，或在 DNS 覆写中设置 `ipv6: false`。

至于浏览器端的 WebRTC 真实内网/公网 IP 泄漏，代理客户端本身无法替浏览器改写应用层信令，建议在 Chrome/Edge 中配合开源隐私扩展将 WebRTC 路由策略限制为「仅使用默认公共接口」或「禁用非代理 UDP」。

---

## 七、高频实战场景配置指南

不同人群对代理客户端的诉求截然不同。下面把四类最常见的桌面使用场景拆解为可直接落地的配置思路。

### 1. 程序员与全栈开发者环境

开发者最怕三件事：`git push` 卡死、`npm/pip/cargo/go get` 报错超时、以及本地调试 `localhost:3000` 被代理误劫持。

- **优先开启 TUN 模式（`mixed` 栈）**：省去在 PowerShell、Git Bash、WSL2、IDEA、Cursor、Docker 里逐一配置 `HTTP_PROXY` 和 `HTTPS_PROXY` 环境变量的麻烦，避免某个子进程忘了读环境变量导致构建中途失败。
- **妥善处理 Git SSH（22 端口）**：部分机场出于防滥用策略，会在节点出口封禁 22 端口。如果你开启 TUN 模式后 `git clone git@github.com:...` 报 `Connection reset by peer`，最简单的解决方式不是找客服开端口，而是在本地 `~/.ssh/config` 中将 GitHub SSH 改为走 443 端口：

```sshconfig
Host github.com
  Hostname ssh.github.com
  Port 443
  User git
```

- **排除本地开发回环**：确保系统代理忽略列表与 TUN 规则中，`127.0.0.0/8`、`localhost`、`::1` 以及你的局域网测试服务器网段处于直连放行状态，否则抓包工具（如 Charles、Proxyman、Fiddler）与本地微服务联调时会互相抢端口。

### 2. AI 工具重度用户（ChatGPT / Claude / Cursor / Gemini）

AI 服务的风控模型对 **IP 纯净度** 和 **出口地区稳定性** 极其敏感。如果你把 AI 流量留在默认的 `url-test` 自动测速组里，今天上午走香港、中午自动切新加坡、下午跳美国，账号极易触发人机验证甚至被直接封禁。

最佳实践是用第五节提到的 Merge 或 JS 脚本，单独划分一个「AI 专用」策略组：
- 策略组类型优先选 `select`（手动锁死一个低风控的美国、日本或台湾优质节点）或 `fallback`（主备切换，平时死守第一节点不乱跳）；
- 彻底把香港节点排除在 AI 策略组之外（绝大多数主流闭源大模型均不支持香港地区直连）；
- 务必在规则里把相关验证域名（如 `auth0.com`、`oaistatic.com`、`oaiusercontent.com`、`sentry.io` 或相关 CDN）与主域名放在同一个策略组下，防止主页面走美国、登录校验走香港导致的 `Access Denied`。更多关于 AI 服务的网络风控与节点选择策略，可延伸阅读 [AI 工具网络连通性与风控研究](/articles/ai-tools-network-connectivity-study/)。

### 3. 4K 流媒体解锁（Netflix / Disney+ / YouTube）

流媒体平台对线路的要求集中在两点：**持续稳定的大带宽吞吐**与**原生/解锁 DNS 出口**。在 Clash Verge Rev 里，建议将 `YouTube`、`Netflix`、`Disney+`、`Bahamut` 等流媒体规则分别指向支持对应地区解锁的专用策略组，避免把高流量视频请求塞进按倍率计费的高价 IPLC 节点里白白烧流量。如果你想弄懂为什么有些节点能看 Netflix 非自制剧、有些只能看自制剧，可以查阅 [流媒体解锁兼容性专题研究](/articles/streaming-unlock-compatibility-study/)。

### 4. 局域网共享（手机、Switch、PS5、Apple TV）

当你家里有不便安装代理客户端的设备（例如 Nintendo Switch、PS5、智能电视或未装软件的平板），可以把运行 Clash Verge Rev 的电脑当成临时局域网网关：

1. 在「设置 → Clash 设置」中打开 **允许局域网连接（Allow LAN）**，记下你的混合代理端口（默认 `7897`）和电脑的局域网 IP（例如 `192.168.1.50`）。
2. 在 Windows 防火墙（或 macOS 防火墙）中，允许 `verge-mihomo` 进程在「专用网络」下接收来自局域网的入站连接；**切记不要在公共咖啡馆 Wi-Fi 下长期开启 Allow LAN**，如果必须开启，务必在运行时配置里补上 `authentication: ["用户名:密码"]` 开启代理鉴权，防止同网段陌生人蹭流量。
3. 在 Switch 或手机的 Wi-Fi 详情里，将 HTTP 代理设为「手动」，服务器填 `192.168.1.50`，端口填 `7897` 即可共享电脑端的全部规则与节点。

---

## 八、高频故障排查手册：从日志定位到根治

网络排障最忌讳「瞎重启、乱重装」。Clash Verge Rev 已经把内核的实时观测能力完整搬到了图形界面里，遇到任何异常，按 **「看连接（Connections）→ 看日志（Logs）→ 查内核状态」** 三步走，90% 的问题都能在两分钟内水落石出。

### 1. 八类典型报错与精准修复表

| 故障现象 / 常见日志关键词 | 根本原因 | 一步到位的修复动作 |
| :--- | :--- | :--- |
| **订阅更新失败 / `connection refused` 或超时** | 系统代理开着但当前节点全挂了，客户端拉订阅走了坏代理；或机场订阅域名被本地屏蔽 | 右键订阅卡片取消勾选「使用代理更新」再试；若直连也超时，确认机场是否更换了最新备用订阅域名 |
| **全部节点测速 `Timeout`，网页打不开** | 本机系统时间偏差超过 90 秒（VMess/TLS 握手直接拒签）；或机场套餐已到期/流量耗尽 | 打开系统设置重新同步网络时间（NTP）；检查订阅卡片底部剩余流量与到期日期 |
| **`bind: Only one usage of each socket address`** | 默认端口 `7897` 被残留的旧内核进程或其他代理软件（如 v2rayN、Shadowrocket 共享端口）占用 | 在「设置 → 端口设置」中将混合端口改为 `17897` 等未占用端口，或进任务管理器结束残留的 `mihomo` 进程 |
| **开启 TUN 后所有网页打不开，但关掉 TUN 正常** | `strict-route` 与本地虚拟网卡冲突；或 DNS 劫持后上游 DNS 不可达；或与企业 VPN 抢路由 | 先在 TUN 设置里切换 Stack 为 `gvisor` 并关闭 `strict-route` 测试；确认已退出其他 VPN 软件 |
| **Service Mode 盾牌变灰 / 安装服务失败** | Windows 大版本更新重置了服务权限，或杀毒软件拦截了 `clash-verge-service.exe` 的注册 | 临时放行安全软件拦截，以管理员身份启动一次 Clash Verge Rev，点击「卸载服务」后再「安装服务」 |
| **目标网站未按预期分流，依旧提示地区不可用** | 机场原有规则里排在前面的某条宽泛规则抢先命中了；或浏览器缓存了旧 DNS / 走了 QUIC | 打开「连接」页搜索该域名，看右侧「规则」列到底命中了哪一行；用 Merge 的 `prepend-rules` 置顶覆写并清空浏览器缓存 |
| **客户端退居后台后内存持续飙升** | 订阅中引入了体积巨大的文本版 GeoSite/Rule-Provider 且频繁重载，或存在死循环规则 | 确认 Mihomo 内核已更新至新版；优先使用 `.mrs` 二进制规则集替换数万行的文本规则集 |
| **异常崩溃退出后，电脑彻底断网（浏览器报错代理服务器拒绝连接）** | 客户端异常退出前没来得及清理操作系统的「系统代理」设置，系统仍把流量发往已关闭的 `127.0.0.1:7897` | Windows 进入「设置 → 网络和 Internet → 代理」手动关闭代理服务器；macOS 进入「网络 → 代理」取消勾选网页与安全网页代理 |

### 2. 善用「连接」面板做秒级诊断

当你发现某个应用（比如 Spotify、Steam 或某个国内 App）行为异常时，打开左侧「连接（Connections）」面板，在顶部搜索框输入域名关键字或进程名（例如 `steam.exe`）。你会清晰地看到每一条 TCP/UDP 连接的**源进程、目标域名/IP、命中的具体规则行、最终走的节点链路以及实时上下行字节数**：

- 如果目标显示为纯 IP 而非域名，且走错了链路，说明该应用绕过了系统 DNS，开启第五节中的 `sniffer` 域名嗅探即可拉回正轨；
- 如果看到连接命中了正确节点，但只有上行（Upload）没有下行（Download），说明节点落地端不通或目标网站正在丢弃该节点 IP 的数据包，直接切换节点即可，无需折腾本地配置；
- 修改完规则后想让已有长连接立刻按新规则重连，直接点击连接面板右上角的「关闭全部连接」图标，强制客户端重新握手。

### 3. 跨设备迁移与配置备份清单

重装系统或更换新电脑时，不必从头再写一遍 Merge 规则和 JS 脚本。在 Clash Verge Rev 的「设置 → 备份与恢复（Backup & Restore）」中，可以直接将全部配置打包导出到本地压缩包，或者配置 WebDAV（如坚果云、自建 Alist/Nextcloud）实现多台电脑之间的加密同步。备份文件里包含你的订阅链接（含个人鉴权 Token），**切记不要把未脱敏的备份包直接上传到公开 GitHub 仓库或网盘公开分享链接**，以免订阅被他人盗刷流量。

如果你希望在了解完 Clash Verge Rev 的图形化操作后，进一步吃透底层规则引擎、MRS 二进制规则集以及软路由命令行部署，可以继续阅读 [Mihomo 内核深度介绍](/articles/mihomo-core-deep-dive/)；如果同时还在对比 iOS、Android 或轻量化跨端方案，不妨横向查看 [客户端总览页](/clients/) 与 [sing-box 技术与功能百科](/articles/sing-box-encyclopedia/)，根据自己的主力设备组合做出最顺手的长期选择。

---

## 九、安全边界、权限最小化与长期维护最佳实践

把代理客户端装好并且跑通分流只是第一步。对于一台每天承载办公代码、邮件、网银与个人隐私数据的主力电脑来说，长期稳定运行的背后离不开清晰的权限边界与资源控制习惯。

### 1. 收紧外部控制接口（External Controller）的暴露面

Clash Verge Rev 依赖 Mihomo 暴露的外部控制接口来刷新界面数据和切换节点。在默认安全配置下，桌面客户端会通过本地命名管道（Windows Named Pipe）、Unix Domain Socket（macOS/Linux）或仅绑定本机回环的 `127.0.0.1` 端口与内核通信。

需要警惕的是，有些用户为了方便在手机浏览器里远程控制电脑节点，会手动在配置文件或 Merge 覆写里把 `external-controller` 改成 `0.0.0.0:9090`，却忘记设置 `secret` 鉴权密钥。一旦你在咖啡馆、酒店、校园网等公共 Wi-Fi 下连接网络，同局域网里的任何一台设备都可以直接调用你的控制接口，不仅能一览你的全部实时访问记录，还能直接读取机场节点密码、甚至通过 API 修改你的 DNS 和路由规则实施中间人劫持。

**安全底线**：
- 桌面端没有明确远程管理需求时，绝不将 `external-controller` 绑定到 `0.0.0.0`；
- 如确需跨设备管理或开启 `allow-lan` 局域网共享，必须同步配置高强度 `secret` 密钥与 `authentication` 代理账号密码，并在操作系统防火墙中仅针对「家庭专用网络」放行对应端口，在「公用网络」配置档中彻底禁止入站。

### 2. 笔记本续航优化与休眠唤醒稳定性

在 macOS 笔记本和轻薄 Windows 笔记本上，代理软件配置不当往往是后台隐性掉电的元凶之一。最常见的耗电来源有两个：一是机场默认订阅里给十几个 `url-test` 策略组设置了极短的测速周期（比如每 60 秒轮询测速一次），导致网卡和 CPU 频繁被唤醒；二是电脑合盖休眠再打开时，旧的 TCP 长连接与 TUN 虚拟网卡状态没有及时刷新，导致醒来后前 30 秒网页转圈。

实战优化建议非常直接：
- 在全局 Merge 或 JS 覆写脚本中，将所有自动测速组的 `interval` 放宽至 `300`～`600` 秒，并确保开启 `lazy: true`（仅当某个策略组真正有流量经过时才触发测速，平时静默休眠，既省电又避免频繁并发探测触发机场连接数限制）；
- 在 `profile:` 中开启 `store-selected: true` 与 `store-fake-ip: true`，这样笔记本合盖重启或客户端更新后，你手动选中的节点和浏览器缓存的 Fake-IP 映射都能瞬间无缝衔接；
- 若在 macOS 上偶发休眠唤醒后 TUN 模式假死，只需在系统托盘右键菜单里快速关闭再开启一次 TUN 开关，或触发一次内核轻量重载即可瞬间恢复，无需重启电脑。

### 3. 内核版本升级策略：Stable 与 Alpha 如何取舍？

Clash Verge Rev 允许用户在「设置 → Clash 内核」中一键切换 Mihomo 正式版（Stable）与预览版（Alpha）。日常办公与生产环境强烈建议**锁定 Stable 正式版**，只有在明确需要尝鲜某个刚刚合入上游的新协议（例如新版 AnyTLS 参数、特定传输层补丁）或修复某个已确认的严重 Bug 时，再临时切到 Alpha 版测试。同时，保持客户端本体的适度更新（每 1～2 个月核对一次 GitHub Releases 的更新日志），既能及时拿到 Tauri 安全补丁与系统适配修复，又能避开大版本刚发布首日的边缘兼容波动。
