---
articleId: 'ART-017'
title: 'TUN 模式与系统代理的区别'
description: '从操作系统网络栈层剖析系统代理（HTTP/SOCKS5）与 TUN 虚拟网卡模式的工作机理、接管范围、性能开销及常见故障修复。'
category: '教程中心'
pillar: 'guide'
tags: ['TUN模式', '系统代理', '虚拟网卡', '故障排查']
pubDate: '2026-12-04'
updatedDate: '2026-12-04'
featured: false
primaryKeyword: 'TUN模式和系统代理区别'
secondaryKeywords: ['Clash开启TUN模式无法上网', '终端命令行不走代理怎么办', '浏览器插件与系统代理冲突']
researchScope: '桌面端代理流量接管机制对比'
directAnswer: '系统代理是在应用层设置操作系统默认的 HTTP/SOCKS 端口，轻量省资源但仅对主动读取系统代理的软件（如浏览器）生效；TUN 模式则在操作系统三层（IP 层）创建一张虚拟网卡，能够强制接管几乎所有软件的 TCP/UDP 流量（包括终端命令行、Git、Cursor、Docker、桌面游戏），是解决「浏览器能开但命令行/App 连不上」的根本方案。'
relatedSlugs: ['clash-verge-rev-encyclopedia', 'mihomo-core-deep-dive', 'clash-subscription-config-guide']
reviewStatus: '编辑部复核通过'
evidence:
  - claim: '应用层系统代理（HTTP/SOCKS）与三层虚拟网卡（Wintun/utun）的操作系统网络栈差异'
    sourceLevel: 'B-第三方资料'
    verificationStatus: '已核实'
    detail: '依据 Windows Wintun、macOS utun 及 Clash Verge Rev / sing-box 官方实现说明。'
references:
  - title: 'Clash Verge Rev 完整知识百科'
    url: '/articles/clash-verge-rev-encyclopedia/'
    sourceType: 'editorial'
faq:
  - question: '系统代理和 TUN 模式可以同时打开吗？'
    answer: '一般无需同时开启。开启 TUN 模式后系统所有流量已被虚拟网卡接管，同时开启系统代理有时反而会造成部分应用双层绕行或浏览器插件冲突；日常二选一即可。'
---

## 一、系统代理与 TUN 模式核心差异全景表

在使用 [Clash Verge Rev](/clients/clash-verge-rev/) 或其他基于 [Mihomo](/clients/mihomo/)、[sing-box](/clients/sing-box/) 内核的桌面客户端时，主界面上最醒目的两个开关永远是**「系统代理（System Proxy）」**与**「TUN 模式（虚拟网卡）」**。很多用户不知道该开哪一个，甚至干脆两个一起打开，结果要么遇到终端拉代码一直超时，要么开完 TUN 整个电脑彻底断网。

先把两者的底层差异浓缩到一张对照表里，建立直观坐标系：

| 对比维度 | 系统代理（System Proxy） | TUN 模式（虚拟网卡 / Virtual NIC） |
| :--- | :--- | :--- |
| **工作网络层级** | 应用层（本地 HTTP / SOCKS5 监听端口） | 网络层 / 三层（操作系统内核创建虚拟网卡接管 IP 数据包） |
| **流量接管方式** | 礼貌通知（仅对主动读取系统代理设置的应用生效） | 路由级强制接管（通过修改系统路由表拦下几乎全部出站流量） |
| **接管软件范围** | 浏览器、部分桌面客户端（Telegram、微信等部分支持） | 几乎全部系统进程（终端、Git、SSH、Cursor、Docker、UWP、桌面游戏） |
| **UDP 与 ICMP 支持** | 极弱（标准 HTTP 代理不支持 UDP，SOCKS5 需应用专门适配） | 原生全面支持（无缝接管 UDP 语音、QUIC、DNS、游戏与 Ping） |
| **系统权限要求** | 普通用户权限即可，开箱即用 | 需要管理员权限、macOS 授权或 Windows 安装 Service Mode 服务 |
| **系统路由与 DNS 影响** | 极小，仅改写系统代理注册表/偏好设置，不动网卡和路由表 | 会新增虚拟网卡、改写系统路由表并接管系统 DNS 解析 |
| **CPU 与内存开销** | 极轻 | 存在轻微的用户态/内核态数据包拷贝与协议栈解析开销 |
| **典型适用场景** | 仅需浏览器查资料、看视频、轻度网页办公 | 开发者终端/IDE、AI 编程工具、跨国游戏联机、不认系统代理的 App |

## 二、操作系统网络栈视角：数据包到底走了哪条路？

理解为什么一个“管不住终端”、另一个“一开就可能引发路由冲突”，必须掀开图形界面的盖子，看看数据包在操作系统网络协议栈里到底是怎么流转的。

### 1. 系统代理（System Proxy）：本质是一张“君子协定”告示牌

当你点击客户端里的「开启系统代理」时，代理软件并没有对你的物理网卡做任何手脚，它只做了两件事：
1. 在本机回环地址上监听一个本地端口（例如 `127.0.0.1:7897`）；
2. 向操作系统的网络配置中心写入一条记录——在 Windows 上是修改注册表 `HKCU\Software\Microsoft\Windows\CurrentVersion\Internet Settings` 里的 `ProxyEnable=1` 和 `ProxyServer=127.0.0.1:7897`；在 macOS 上则是调用 `networksetup` 写入当前网卡的 HTTP/HTTPS/SOCKS 代理配置。

注意，**操作系统本身并不会替任何软件把流量转到 7897 端口**。这条记录只相当于在系统公告栏里贴了一张纸条：“各位应用程序请注意，如果你们想上网，建议先把请求发给 `127.0.0.1:7897`。”

Chrome、Edge、Safari 这类现代浏览器非常“懂礼貌”，启动时会主动去读系统公告栏，于是乖乖把网页请求通过 HTTP `CONNECT` 隧道发给本地 7897 端口，由代理内核按 [分流规则](/articles/clash-subscription-config-guide/) 转发。但操作系统里还有大量“根本不看公告栏”的程序：
- 绝大多数命令行工具（`curl`、`git`、`ssh`、`ping`、`go get`、`pip`、`npm`、`docker`）；
- 基于底层 Socket 直接通信的游戏客户端（Steam 联机局内流量、Valorant、Apex 等）；
- Windows 商店下载的 UWP 沙盒应用（受系统回环网络隔离限制，默认甚至被禁止访问 `127.0.0.1`）；
- 大量使用 UDP 协议的语音与实时通信客户端。

这些程序发出的流量直接跳过 `127.0.0.1:7897`，沿着默认物理网卡直奔公网，于是就出现了新手最困惑的经典一幕：**Chrome 浏览器秒开 Google 和 GitHub，旁边黑框框里的 `git clone` 却卡死报 `Connection timed out`**。

### 2. TUN 模式（虚拟网卡）：把整个操作系统的流量“全盘兜底”

为了彻底治好那些不听话的程序，代理内核必须把拦截点从应用层下沉到操作系统的**网络层（OSI 三层 / IP 层）**——这就是 **TUN（Network TUNnel）虚拟网卡**的原理。

开启 TUN 模式后，代理内核会在底层完成一套精密的“三步连招”：

1. **创建虚拟三层网卡**：在 Windows 上通过 WireGuard 团队开源的 **Wintun** 驱动创建一张虚拟网络适配器，在 macOS 上分配一个 `utun` 接口（如 `utun4`），在 Linux 上打开 `/dev/net/tun` 设备，并给这张虚拟网卡配上一个私有网段 IP（例如 `198.18.0.1/30`）。
2. **注入更高优先级的分裂默认路由（Split Default Route）**：内核不会粗暴删掉你原本物理网卡（Wi-Fi 或有线网口）的默认路由 `0.0.0.0/0`，而是极其巧妙地往系统路由表里插入两条更精确的路由规则：`0.0.0.0/1`（覆盖前半段所有 IPv4 地址）和 `128.0.0.0/1`（覆盖后半段所有 IPv4 地址），把它们的下一跳全部指向新建的 TUN 虚拟网卡。根据路由表“最长前缀匹配（Longest Prefix Match）”原则，`/1` 永远压过 `/0`，因此**电脑上任何一个进程发出的任何 TCP、UDP 或 ICMP 数据包，哪怕它压根不知道什么是代理，都会被操作系统内核毫不留情地送进 TUN 虚拟网卡**。
3. **防回环逃生机制（Bypass / Auto-Detect Interface）**：你可能会立刻反应过来一个逻辑悖论——既然全机所有流量都被抓进了 TUN 虚拟网卡，那代理内核自己要发往海外机场服务器的加密流量，岂不是也会再次掉进 TUN 网卡里形成无限死循环？
   现代内核（[Mihomo](/clients/mihomo/) 与 [sing-box](/clients/sing-box/)）通过底层套接字绑定技术完美避开了回环：开启 `auto-route: true` 与 `auto-detect-interface: true` 后，内核在向外发送真正的代理隧道加密包时，会直接把底层 Socket 强制绑定到真实的物理网卡接口（Windows 的 `IP_UNICAST_IF`、macOS 的 `IP_BOUND_IF`、Linux 的 `SO_BINDTODEVICE` 或 `fwmark` 策略路由表），绕开 TUN 虚拟网卡直接从物理宽带出海！

## 三、开发者高频痛点：终端、Git、Cursor 与“双开冲突”

搞懂了原理，日常开发工作流里的两个高频抉择立刻就清晰了。

### 1. 终端命令行不走代理：环境变量 vs TUN 模式怎么选？
如果你平时只偶尔在终端拉一次 GitHub 仓库，不想动系统网卡权限，完全可以在当前终端会话里临时注入环境变量，强制命令行工具走系统代理端口（假设混合端口为 `7897`）：

```bash
# macOS / Linux (Bash / Zsh)
export HTTP_PROXY="http://127.0.0.1:7897"
export HTTPS_PROXY="http://127.0.0.1:7897"
export ALL_PROXY="socks5://127.0.0.1:7897"
export NO_PROXY="localhost,127.0.0.1,192.168.0.0/16,10.0.0.0/8"
```

```powershell
# Windows PowerShell
$env:HTTP_PROXY="http://127.0.0.1:7897"
$env:HTTPS_PROXY="http://127.0.0.1:7897"
```

但环境变量方案的局限性同样明显：第一，不同工具对大小写（`http_proxy` vs `HTTP_PROXY`）和协议前缀支持极其混乱，很多 Go/Rust/Python 子进程甚至根本不认 `ALL_PROXY`；第二，SSH 协议（`git@github.com:user/repo.git` 走 TCP 22 端口）默认完全无视 `HTTP_PROXY`，还得单独去写 `~/.ssh/config` 的 `ProxyCommand`；第三，像 Cursor、VS Code 远程插件、Docker 拉镜像、Android Studio Gradle 同步等复杂工具链往往同时拉起十几个不同语言写的子进程，手动逐个配代理简直是噩梦。

因此，**只要你是开发者、AI 编程工具重度用户，或者经常使用需要 UDP 通信的桌面软件，直接关闭系统代理、开启 TUN 模式，是最彻底的一劳永逸方案。**

### 2. 为什么不建议同时开启「系统代理」和「TUN 模式」？
很多新手觉得“两个开关一起打开是不是更稳、双重保险”？实际结果恰恰相反：
- **多余的协议封装与双层绕行**：浏览器看到系统代理开着，会先按 HTTP 代理协议封装请求发给 `127.0.0.1:7897`；而没有读取系统代理的进程走 TUN 虚拟网卡。虽然客户端内核通常能处理这种混跑，但一旦你在浏览器里还装了 SwitchyOmega/ZeroOmega 等代理插件，极易触发端口冲突、规则重复判断或个别网站连接重置。
- **异常崩溃后的“断网残留”陷阱**：如果电脑突然蓝屏、强制关机或代理进程意外闪退，纯 TUN 模式下操作系统会在进程销毁时自动回收虚拟网卡并恢复原物理网卡路由，重启即可联网；而如果同时开着系统代理，Windows 注册表里残留的 `127.0.0.1:7897` 代理地址没人监听，会导致你下次开机打开浏览器直接报 `ERR_PROXY_CONNECTION_FAILED`，误以为家里宽带断网了。

所以日常最佳实践非常明确：**二选一即可——轻度浏览网页开系统代理；开发/游戏/全应用接管关掉系统代理，单开 TUN 模式。**

## 四、三大桌面平台 TUN 底层实现与专属排障手册

虽然同样叫“TUN 模式”，但 Windows、macOS 与 Linux 在内核驱动、权限模型与 DNS 托管机制上截然不同。遇到“TUN 开关点不动”或“开了 TUN 反而全网断联”时，对照你所用的操作系统按图索骥，往往两分钟就能定位根因。

### 1. Windows 平台：Wintun 驱动与 Service Mode 服务模式

Windows 操作系统不允许普通非管理员权限的桌面程序直接向内核注册网卡驱动或修改全局路由表。因此，在 [Clash Verge Rev](/clients/clash-verge-rev/) 等现代客户端里，想在 Windows 上稳定开启 TUN，有两条路：要么每次都右键“以管理员身份运行”客户端（非常繁琐，且无法随系统静默自启），要么在客户端设置中**安装并启动服务模式（Service Mode）**。

Service Mode 的本质是在 Windows 系统后台注册一个拥有 `SYSTEM` 高权限的守护服务，平时图形界面依然以普通权限运行，只有当你需要打开 TUN 时，前端通过本地 IPC 通知后台服务去加载 `wintun.dll` 驱动、拉起内核并接管路由表。

Windows 下开启 TUN 的四个最高频坑位与解法：

- **坑位一：点了 TUN 开关毫无反应，或瞬间自动弹回关闭状态**
  九成是 **Service Mode 未安装/未启动**，或者 `wintun.dll` 被杀毒软件（如 360、火绒、某些企业终端安全软件）当成可疑驱动悄悄隔离了。先在客户端设置里重装服务模式，并将客户端安装目录加入杀软白名单；若依然报错，打开 PowerShell 运行 `Get-NetAdapter` 或按 `Win+R` 输入 `ncpa.cpl`，检查网络适配器列表里是否残留了多个僵尸虚拟网卡（如 `Meta`、`Mihomo`、`sing-box`），卸载残留适配器后重启客户端即可。
- **坑位二：开启 TUN 后，右下角 Wi-Fi 图标变成“无 Internet 访问”小地球，但浏览器其实能上网**
  这是 Windows 的 **NCSI（网络连接状态指示器）** 机制触发了误判。Windows 会定期请求 `www.msftconnecttest.com` 与 `dns.msftncsi.com` 来探测是否联网；如果你的配置开启了 `fake-ip` 模式且没有把这两个域名放进 `fake-ip-filter` 白名单，Windows 拿到了一个 `198.18.x.x` 虚拟地址，就会误以为处于离线内网状态（这会导致 Microsoft Store、OneDrive、Office 365 拒绝联网）。把 `+.msftconnecttest.com` 和 `+.msftncsi.com` 加入 `fake-ip-filter` 后重启 TUN 即可秒解。
- **坑位三：微软商店（UWP 应用）在系统代理下打不开，开 TUN 后正常**
  Windows 沙盒机制默认禁止 UWP 应用访问本机回环地址 `127.0.0.1`，所以开系统代理时微软商店和部分 UWP 软件会直接报网络错误（必须用专门的 Loopback Exemption 工具手动解禁）。而 TUN 模式走的是三层虚拟网卡路由，根本不经过 `127.0.0.1` 端口，天然绕过了 UWP 回环限制。
- **坑位四：如何用命令行一眼看穿 Windows 路由表是否生效？**
  打开 PowerShell 执行 `route print -4`，盯着最上方的 `活动路由` 看：只要看到网络目标 `0.0.0.0`（掩码 `128.0.0.0`）与 `128.0.0.0`（掩码 `128.0.0.0`）的接口指向了虚拟网卡 IP（如 `198.18.0.1`），就说明 TUN 已经成功接管全机流量。

### 2. macOS 平台：`utun` 接口、系统 DNS 接管与休眠唤醒故障

macOS 内核（Darwin/XNU）原生内置了 `utun`（User-space Tunnel）虚拟点对点接口机制，无需像 Windows 那样外挂第三方驱动。不过 macOS 的系统服务本身也会创建好几个 `utun` 接口（比如 `utun0`、`utun1` 常被 Apple 自己的 iCloud 专用代理、Back to My Mac 或系统 VPN 占用），代理客户端开启 TUN 时通常会顺延分配到 `utun3`、`utun4` 等编号。

macOS 下开启 TUN 最容易碰到的三个典型故障与命令行急救包：

- **故障一：代理客户端异常闪退或强杀后，Safari 和所有软件彻底断网（但微信可能还能收消息）**
  这是 macOS 下最经典的 **DNS 残留断网**。开启 TUN 时，客户端会把当前 Wi-Fi 的系统 DNS 改成代理内核监听的地址（如 `198.18.0.2` 或 `127.0.0.1`）；一旦客户端意外崩溃没来得及把系统 DNS 还原成“自动获取”，系统所有域名解析请求都发往了一个已经死掉的本地地址，自然全网瘫痪。
  - **10 秒急救命令**：打开终端执行：
    ```bash
    networksetup -setdnsservers Wi-Fi empty
    ```
    （如果是有线网卡，把 `Wi-Fi` 换成 `networksetup -listallnetworkservices` 查到的对应网卡名）。执行完毕后 DNS 立刻恢复由路由器 DHCP 自动分配，网络瞬间复活。
- **故障二：MacBook 合盖休眠一晚上，第二天开盖后 TUN 处于“假死”状态**
  macOS 在深度休眠唤醒或切换不同 Wi-Fi 热点时，底层物理出口网卡的网关 IP 和 DHCP 租约会发生变化，部分旧版内核未能及时重新绑定出口接口或刷新 `utun` 路由。养成检查内核更新的习惯，或在唤醒异常时直接关开一次 TUN 开关，即可重建 `utun` 路由。
- **故障三：如何用 macOS 终端核查当前路由与 DNS 状态？**
  运行 `netstat -nr -f inet | head -n 20` 可查看默认路由与 `0/1`、`128.0/1` 分裂路由是否指向 `utunX`；运行 `scutil --dns | head -n 30` 可一眼确认当前系统主 DNS 解析器究竟指向了物理路由器还是 TUN 虚拟 DNS。此外，如果开启了苹果自带的 **iCloud 专用代理（Private Relay）**，建议在开启代理客户端 TUN 时将其关闭，避免两套隧道在 Safari 内部互相打架。

### 3. Linux 平台：`/dev/net/tun`、策略路由与 `systemd-resolved` 冲突

对于使用 Ubuntu、Debian、Arch Linux 或 Fedora 的开发者，以及在 Linux 软路由上部署透明代理的进阶玩家，Linux 下的 TUN 模式拥有极高的可玩性与性能上限，但权限与 DNS 架构也最讲究规范。

- **免 root 安全赋权运行**：出于安全规范，不建议长期用 `root` 身份直接跑桌面代理软件。在 Linux 下可以只给代理内核二进制文件赋予“网络管理”与“绑定特权端口”两项精确的 Capability 权限：
  ```bash
  sudo setcap cap_net_admin,cap_net_bind_service+ep /path/to/mihomo
  ```
  赋权后，普通用户启动的代理进程就能正常操作 `/dev/net/tun` 和写入路由规则，而无需获得整机 `root` 权限。
- **如何排查 Linux 策略路由是否生效？**
  新版 Mihomo 和 [sing-box](/clients/sing-box/) 在 Linux 下通常不再粗暴覆盖 `main` 主路由表，而是利用 **`ip rule`（策略路由）+ `fwmark`（防火墙数据包标记）** 在独立路由表中接管流量。你可以用两条命令精准核查：
  ```bash
  ip rule list
  ip route show table all | grep -E "utun|Meta|tun"
  ```
  如果发现只有 `ping` 通但网页打不开，或者本机 Docker 容器流量进不去 TUN，大概率是防火墙（`ufw` / `firewalld` / `nftables`）的 `FORWARD` 链或 `rp_filter`（反向路径过滤）拦截了虚拟网卡的转发包，将对应 TUN 接口加入防火墙信任区域并将 `net.ipv4.conf.all.rp_filter` 调为松散模式（`2`）或关闭（`0`）即可解决。
- **`systemd-resolved` 抢占 53 端口冲突**：Ubuntu 等现代发行版默认启用 `systemd-resolved` 并监听在 `127.0.0.53:53`。如果你的 Mihomo 配置在 `dns.listen` 里硬写了 `0.0.0.0:53`，内核启动时会直接报 `address already in use` 失败。最省心的做法是让代理内核 DNS 监听在非特权端口（如 `0.0.0.0:1053`），通过 TUN 模式的 `dns-hijack: ['any:53']` 自动劫持所有发往 53 端口的 DNS 查询并透明重定向给内置 DNS 引擎，既不破坏系统自带的 `systemd-resolved`，又彻底避免了端口抢占。

## 五、进阶调优：TUN 协议栈（`system` / `gvisor` / `mixed`）与 MTU 分片黑洞

在 [Mihomo](/clients/mihomo/) 或 [sing-box](/clients/sing-box/) 的配置文件中，标准的 `tun` 区块通常长这样：

```yaml
tun:
  enable: true
  stack: mixed                    # 协议栈模式：system / gvisor / mixed（推荐 mixed）
  auto-route: true                # 自动注入全局分裂默认路由
  auto-detect-interface: true     # 自动探测真实物理出口网卡，防止流量死循环
  strict-route: true              # 严格路由模式，防止部分应用绕过 TUN 泄露 DNS
  dns-hijack:
    - "any:53"                    # 透明劫持全部发往 53 端口的 UDP/TCP DNS 查询
    - "tcp://any:53"
  mtu: 1500                       # 最大传输单元，遇大包上传卡死可降至 1400 或 1280
  route-exclude-address:          # 排除不需要进入 TUN 的特殊网段（如公司 VPN 内网）
    - 192.168.0.0/16
    - 10.0.0.0/8
```

这里面有两个看似不起眼、却直接决定高并发稳不稳、上传大文件卡不卡的核心参数：**`stack`（协议栈）**与 **`mtu`（最大传输单元）**。

### 1. `system`、`gvisor` 与 `mixed` 协议栈怎么选？
TUN 虚拟网卡截获上来的是原始的三层 IP 数据包（Raw IP Packets），而代理内核（如 Shadowsocks、VLESS、Trojan）需要的是四层 TCP 流和 UDP 数据报。把三层 IP 包重新组装成四层 TCP/UDP 连接的组件，就是协议栈（Stack）：

- **`system`（系统内核协议栈）**：直接借助操作系统原生 TCP/IP 协议栈处理数据包。优点是吞吐极限最高、CPU 与内存占用极低；缺点是强依赖宿主操作系统的底层网络特性，在部分精简版 Windows 系统、严苛防火墙或复杂 UDP 转发场景下偶尔容易出现兼容性抽风或连接泄漏。
- **`gvisor`（纯用户态协议栈）**：借用 Google 开源的 gVisor 网络栈，在代理程序自己的进程内存里完整实现一套独立的 TCP/IP 协议栈。优点是跨平台一致性极强、完全不受宿主机奇葩网卡驱动或防火墙干扰，对 UDP 与容器/游戏流量兼容性极佳；缺点是在千兆满速大流量下载时，CPU 占用率和内存消耗明显高于 `system` 栈。
- **`mixed`（混合协议栈，当前桌面端最推荐）**：取两者之长——**TCP 流量交给 `system` 栈以保住极限吞吐与低占用，UDP 流量交给 `gvisor` 栈以换取极佳的兼容性和 NAT 映射稳定性**。绝大多数 Windows、macOS、Linux 用户把 `stack` 设为 `mixed` 就是兼顾速度与稳健的最优甜点。

### 2. 网页能开但 `git push` 或上传文件卡死？警惕 MTU 黑洞
不少开发者遇到过一种非常诡异的现象：开启 TUN 模式后，刷网页、看视频、执行 `git pull` 全部正常，但只要一执行 `git push` 上传稍大一点的代码提交、向云端传大文件、或者打开远程桌面，连接立刻卡死不动。

这往往是典型的 **MTU（Maximum Transmission Unit，最大传输单元）分片黑洞**。
常规以太网的 MTU 是 `1500` 字节，家庭 PPPoE 光猫拨号由于多了 8 字节 PPPoE 头部，真实可用 MTU 只有 `1492` 字节；如果数据包还要再套上一层代理隧道封装（特别是基于 UDP/QUIC 的 [Hysteria2](/articles/protocols-ss-trojan-vless-comparison/) 或公司 VPN 的 WireGuard/IPSec 隧道），外层封装头还会吃掉几十字节。

部分客户端默认把 TUN 虚拟网卡的 MTU 设为 `9000`（巨型帧）以图减少系统调用次数。当本机程序发出的大包超过实际广域网链路承载上限，而中间某些运营商路由器又错误地丢弃了 ICMP “需要分片（Fragmentation Needed）”提示包时，就会形成路径 MTU 探测黑洞——小包（Ping、HTTP GET、DNS）畅通无阻，大包（上传文件、TLS 大证书、Git Push）全部石沉大海。

**解决办法极其简单**：在 TUN 配置中把 `mtu` 明确调低至 `1400`（如果嵌套了公司 VPN 或 PPPoE 双层隧道，可进一步降至 `1280`），重启 TUN 后上传卡死现象通常会瞬间消失。

## 六、企业 VPN、Tailscale、WSL2 与 Docker 共存实战

对于职场开发者，最头疼的莫过于“电脑里同时装了公司内网 VPN、WSL2 子系统、Docker 和代理客户端，一开 TUN 互相打架”。下面给出针对三类高频共存场景的工程解法。

### 1. 同时使用公司内网 VPN（EasyConnect / Cisco AnyConnect / OpenVPN / WireGuard / Tailscale）
为什么公司 VPN 和代理客户端的 TUN 模式一同时开就会断网？道理很简单：**两者的底层工作原理一模一样——都在操作系统里注册了一张虚拟网卡，并试图把全局默认路由（`0.0.0.0/1`）和系统 DNS 抢到自己手里！** 谁后启动谁就覆盖了前者的路由表，结果要么公司内网 OA/代码库失联，要么海外代理彻底失效。

想让它们和平共处，核心原则是**明确路由边界，谁负责全局、谁只负责内网网段**：
- **针对 Tailscale / WireGuard 等点对点组网工具**：这类工具通常只接管特定私有网段（如 Tailscale 的 `100.64.0.0/10`）。只需在代理客户端的 TUN 配置里，把 `100.64.0.0/10` 写入 `route-exclude-address`（路由排除列表），同时把内网域名（如 `*.ts.net`）加入 `fake-ip-filter` 与 `DIRECT` 规则置顶，两者即可完美共存、互不干扰。
- **针对强行劫持全局路由的传统企业 VPN（如 EasyConnect / AnyConnect）**：如果公司 VPN 强制抢占默认路由，建议在需要连公司内网的时段**临时关闭代理客户端的 TUN 模式，切回轻量级「系统代理」模式**，并在系统代理忽略列表（Bypass）里加上公司内网网段与内网域名。这样浏览器访问海外技术文档走系统代理，公司内网客户端走企业 VPN 虚拟网卡，彻底避免两张虚拟网卡在三层路由表里肉搏。

### 2. Windows WSL2 子系统如何无缝吃上宿主机 TUN 代理？
老版本 Windows 下的 WSL2 默认采用 NAT 虚拟交换机模式，WSL2 里的 Linux 拥有独立的虚拟内网 IP，常常无法直接命中宿主机代理，开发者不得不每次开机写脚本去读取 `/etc/resolv.conf` 里的宿主机 IP 再手动导出 `HTTP_PROXY`，痛苦不堪。

在 **Windows 11（22H2 及以上版本）** 中，微软引入了革命性的 **镜像网络模式（Mirrored Networking）**。只需在 Windows 用户主目录（`C:\Users\你的用户名\.wslconfig`）下创建或编辑配置文件：

```ini
[wsl2]
networkingMode=mirrored
dnsTunneling=true
autoProxy=true
```

保存后在 PowerShell 执行 `wsl --shutdown` 重启子系统。开启镜像模式后，WSL2 与 Windows 宿主机共享同一套网络接口和路由栈：宿主机打开 TUN 模式（甚至开启系统代理），WSL2 里的 `apt`、`curl`、`git`、`docker` 全部零配置自动走代理，再也不用手动配环境变量了。

### 3. Docker Desktop 与本地容器拉取镜像
如果在 Windows/macOS 上使用 Docker Desktop，开启宿主机 TUN 模式后，Docker 虚拟机发出的外部镜像拉取流量绝大多数情况下都能被宿主机 TUN 透明接管（尤其是配合 Windows 11 的镜像模式）。如果你在本地跑的容器需要互相通信或访问宿主机局域网服务，务必确认 `172.16.0.0/12`（Docker 默认桥接网段 `172.17.0.0/16` 位于其中）已经写入了 `rules` 顶部的 `DIRECT` 直连规则和 `route-exclude-address`，防止容器内部互访流量被误抓进代理隧道。

## 七、开启 TUN 模式后无法上网的 6 步黄金自查清单

无论你在哪台电脑上遇到“开了 TUN 就断网”或“部分软件连不上”，按下面 6 步从易到难依次排查，基本无需重装系统或四处盲目求助：

1. **查权限与服务状态**：Windows 下确认 [Clash Verge Rev](/clients/clash-verge-rev/) 的 Service Mode 已安装且图标呈激活状态；macOS 下确认已通过管理员密码授权；Linux 下确认二进制具备 `cap_net_admin` 权限。
2. **查 DNS 模块是否启用且无死循环**：TUN 模式强依赖内置 DNS 引擎。打开你的配置核查 `dns.enable` 必须为 `true`，且 `default-nameserver` 里只能填国内可达的纯 IP（如 `223.5.5.5`、`119.29.29.29`），绝不能填域名形式的 DoH（详细原理见 [Clash 订阅格式与配置知识](/articles/clash-subscription-config-guide/)）。
3. **关掉多余的「系统代理」与浏览器代理插件**：确认没有同时挂着旧端口的系统代理或 SwitchyOmega 冲突规则；排查时先用浏览器无痕窗口或终端 `curl -I https://www.google.com` 直接测试，排除浏览器插件干扰。
4. **查是否与杀软/企业 VPN/残余虚拟网卡冲突**：暂时退出公司 VPN、Tailscale、UU 加速器等同样会创建虚拟网卡的软件；Windows 下检查 `ncpa.cpl` 清理多余残留虚拟适配器。
5. **切换协议栈并降低 MTU 测试**：如果现象是“能 Ping 通但网页打不开”或“能看网页但传文件卡死”，将 `tun.stack` 切换为 `mixed`（或尝试 `gvisor`），并将 `tun.mtu` 设为 `1400` 或 `1280` 重试。
6. **检查节点本身是否存活**：最后别忘了最朴素的一步——打开客户端“代理”页面测一次延迟，或在“连接”日志里看请求是否全报 `timeout` / `EOF`。如果底层节点线路本身已经宕机或过期，TUN 模式把流量接管得再完美也发不出去；此时应结合 [客户端百科](/clients/) 与 [线路原理指南](/articles/iepl-iplc-bgp-transit-explained/) 检查节点健康度并切换可用出口。

## 八、局域网共享与软路由透明代理：单机 TUN、局域网端口与 TPROXY 的边界

搞定单台电脑后，很多人会顺着往下问：既然我的电脑已经开了代理，家里的 iPad、Apple TV、任天堂 Switch、PS5 或者另一台办公本能不能直接蹭这台电脑的网络？这涉及到从“单机代理”向“多设备局域网共享”延伸时的三种典型架构选择。

### 1. 开启 `allow-lan: true` 共享系统代理端口（最轻量，但短板明显）
在配置文件中把 `allow-lan: true` 打开，同一局域网下的手机或平板只需在 Wi-Fi 设置里填入电脑的局域网 IP（例如 `192.168.1.100`）和混合端口 `7897`，就能把 HTTP/HTTPS 网页流量发给电脑代为转发。
- **优点**：完全不改路由器设置，配置只需 10 秒，电脑端甚至不需要开 TUN 模式。
- **硬伤**：它本质上依然是**应用层 HTTP 代理**。手机上的绝大多数原生 App、Apple TV 流媒体客户端和游戏主机（Switch/PS5）对手动 Wi-Fi HTTP 代理的支持极差，不仅经常忽略代理直连，而且**完全无法转发 UDP 游戏联机与语音流量**。一旦电脑合盖休眠，所有指向这台电脑的设备立刻断网。

### 2. 用电脑开 TUN 充当临时旁路由（应急可用，不建议长期）
部分极客喜欢在台式机开启 TUN 模式后，开启网卡共享或 IP 转发，把手机/主机的默认网关手工改指向这台台式机，强行让台式机充当“临时透明网关”。这种玩法在临时给主机下游戏或激活新设备时确实能救急，但缺点在于台式机功耗高、不能关机，且 Windows 防火墙与网卡转发策略极易在系统更新后失效。

### 3. 专用软路由 / 旁路由：Linux 下的 `TUN` 与 `TPROXY` 之争
如果你家里有十台以上设备（手机、电视盒子、游戏主机、智能家居、NAS）都需要长期稳定的无感分流，终极解法是把代理内核（如 [Mihomo](/clients/mihomo/) 或 [sing-box](/clients/sing-box/)）部署在 24 小时开机的 OpenWrt 软路由或 Linux 旁路由上。在 Linux 网关上实现透明代理时，主要存在两种核心接管模式：

- **软路由 TUN 模式**：配置直观、规则统一，直接通过虚拟网卡和路由表接管局域网转发流量。缺点是数据包必须经历“物理网卡 → 内核态 → 拷贝进用户态 TUN → 协议栈解析 → 发往代理出口”的多次上下文切换与内存拷贝，在弱鸡 ARM 硬路由上跑满千兆宽带时 CPU 容易吃紧。
- **Linux `TPROXY`（透明代理）模式**：直接利用 Linux 内核原生的 `iptables` / `nftables` `TPROXY` 目标，在内核网络协议栈层面把符合条件的 TCP 与 UDP 数据包直接透明重定向到本地监听端口，**免去了创建虚拟网卡和额外用户态三层封包/解包的开销**。在同款硬件上，`TPROXY` 模式的极限转发吞吐更高、CPU 占用更低、且天然完美支持 IPv6 与 Full Cone UDP 游戏转发；唯一的门槛是 `nftables` 策略路由脚本配置比单机 TUN 略微复杂，更适合有一定 Linux 网络基础的进阶玩家。

## 九、浏览器代理插件（SwitchyOmega / ZeroOmega）与系统代理、TUN 的三角纠葛

在社区求助帖里，至少有三成“我明明开了 TUN / 系统代理，为什么 Chrome 还是打不开网页”的乌龙，罪魁祸首都是浏览器里装了代理切换插件（如早年的 Proxy SwitchyOmega 或现代维护分支 ZeroOmega），却忘了自己以前在插件里点过某个自定义情景模式。

理清这三者的优先级关系，就能彻底避免它们互相打架：

1. **浏览器插件的接管优先级高于「操作系统系统代理」**：一旦你在 Chrome 里把插件切换到了某个自定义情景模式（例如手动指向 `127.0.0.1:7890`），Chrome 就会完全无视操作系统的系统代理开关。如果后来你换了 [Clash Verge Rev](/clients/clash-verge-rev/)（默认端口变成了 `7897`），而插件依然死盯着旧的 `7890` 端口，Chrome 就会立刻报 `ERR_PROXY_CONNECTION_FAILED`，哪怕你把客户端的 TUN 模式开到天荒地老，Chrome 依然拒绝联网——因为 Chrome 压根没往外发正常目标 IP 的包，而是执拗地往一个没人监听的本地回环死端口撞墙。
2. **开启 TUN 模式时，插件应该怎么摆？**：当你决定以 TUN 模式作为桌面主力时，最干净的做法是把浏览器代理插件切回**「直接连接（Direct）」**或**「系统代理（System Proxy）」**（前提是系统代理已关闭），甚至直接停用插件。让浏览器像一个普通原生应用一样直接对外发包，交由底层的 TUN 虚拟网卡和 Mihomo 规则引擎统一做精细分流，省心且零冲突。
3. **什么时候才真正需要浏览器插件配合？**：有一种非常高级的进阶工作流——**浏览器多配置档分流隔离**。比如你在做跨境电商运营或同时维护多个不同地区的海外开发者账号，希望 A 浏览器窗口永远走美国静态节点、B 浏览器窗口永远走日本节点，而电脑其他软件依然走默认规则。此时可以在 Mihomo 配置里通过 `listeners` 开启多个独立的本地混合端口（例如 `7891` 绑定美国出口、`7892` 绑定日本出口），再分别在两个浏览器 Profile 的插件里指向 `7891` 和 `7892`。这种“多入口端口绑定”是纯单机 TUN 无法直接按浏览器标签页粒度替代的独特价值。

## 十、移动端天生就是 TUN？以及桌面游戏与反作弊避坑细节

最后补齐两个非常容易被忽略、但在日常跨平台使用中极为关键的认知盲区。

### 1. 为什么 iPhone 和 Android 手机开代理时，顶部总会亮起一个“VPN”图标？
很多新手疑惑：“我明明在手机上用的是 Shadowsocks / VLESS 机场，怎么状态栏上写着 VPN？”
答案非常简单：**无论是 iOS 还是 Android，移动操作系统压根没有像桌面端那样能被所有 App 遵守的全局“系统代理”机制**。Wi-Fi 设置里虽然藏着一个手动 HTTP 代理输入框，但绝大多数移动端原生 App 和游戏根本不走它。

因此，你在 iOS 上使用的 Shadowrocket、Stash、Quantumult X、sing-box，以及在 Android 上使用的 Clash Meta for Android、v2rayNG、FlClash，它们在系统底层调用的分别是苹果的 **`NEPacketTunnelProvider`（Network Extension）** 和谷歌的 **`VpnService`** 接口——**它们本质上全都是移动端原生的 TUN 虚拟网卡模式**！理解了这一点，你就能瞬间明白移动端上的两个铁律：
- **为什么手机无法同时开启代理软件和公司移动 VPN（如钉钉/飞书/企业微信内置 VPN 或 WireGuard）？** 因为 iOS 和 Android 操作系统在任意时刻只允许激活一个全局 `VpnService` / `PacketTunnel` 实例，后启动的一定会把先启动的挤下线。
- **为什么 iOS 客户端导入超大规则集时经常闪退断联？** 苹果对 `NEPacketTunnelProvider` 后台扩展进程施加了极其严苛的**内存上限限制（通常仅几十 MB）**。如果你在 iOS 订阅里塞进了几十万条未优化的纯文本规则，或者开启了沉重的全量内存缓存，系统会毫不留情地强杀扩展进程，表现为状态栏 VPN 图标突然消失断网。因此在移动端务必使用精简规则集或现代二进制规则集（`.mrs` / `.srs`）。

### 2. 桌面游戏联机、语音与内核级反作弊驱动的 TUN 注意事项
对于喜欢在 Windows 上玩海外网游（如 Steam 外服、Valorant、Apex Legends、魔兽世界亚服）或使用 Discord 语音的玩家，TUN 模式虽然能接管游戏的 UDP 局内流量，但有三个实战细节务必提前处理：
- **警惕内核级反作弊（Anti-Cheat）与 `strict-route` 冲突**：部分竞技游戏的内核级反作弊驱动（如 Riot Vanguard、Easy Anti-Cheat、BattlEye）在启动时会扫描系统网络栈和异常路由拦截。如果发现开 TUN 后游戏启动报错或频繁掉线，尝试关闭配置里的 `strict-route: false`，并将游戏主程序进程名（如 `cs2.exe`、`r5apex.exe`）或大型游戏下载平台（Steam 下载 CDN、Epic 更新域名）根据需求明确分流。
- **国内网游与大型更新包务必设直连**：玩国服游戏（如英雄联盟国服、原神国服、永劫无间国服）或使用国内加速节点下载几十 GB 的游戏本体时，切忌让这些高频高吞吐流量穿过 TUN 虚拟网卡走一遍用户态转发——不仅浪费 CPU、增加几毫秒本地转发抖动，还可能白白消耗机场流量。通过 `PROCESS-NAME` 规则或 `GEOSITE,cn` 规则将其直连，或者在纯玩国服竞技游戏时直接关闭 TUN，是最稳妥的习惯。
- **联机 NAT 类型依赖外层与落地共同支持**：开 TUN 只是把游戏 UDP 包送进了代理内核，最终能否在主机或 PC 联机测试里拿到理想的 NAT Type A（Full Cone），依然取决于你当前所选的 [代理协议与落地机房是否支持原生 Full Cone UDP 转发](/articles/protocols-ss-trojan-vless-comparison/)。

从操作系统网络栈到三大桌面平台排障，再到协议栈、MTU、企业 VPN 共存与移动端本质，系统代理和 TUN 模式其实并无高下之分——**前者轻盈无侵入，适合纯网页浏览与兼容强占路由的公司 VPN；后者霸道全接管，是开发者终端、AI 工具链与全应用分流不可或缺的基础设施**。根据自己手头的真实工作流按需切换，再配合一份干净严谨的 [Clash/Mihomo 分流配置](/articles/clash-subscription-config-guide/)，桌面网络体验就能真正做到“开着感觉不到它的存在，却处处畅通无阻”。

## 十一、隐私与防泄露补遗：开了 TUN 为什么还会出现 DNS 或 WebRTC 泄露？

不少用户以为只要点亮了 TUN 虚拟网卡开关，电脑上所有的隐私泄露风险就自动清零了。实际上，在真实的网络安全检测中，即便是全流量接管的 TUN 模式，依然有两个非常隐蔽的漏网之鱼需要顺手堵住：

### 1. 浏览器内置 DoH（安全 DNS）导致的隐性绕行与泄露
现代 Chrome、Edge 和 Firefox 浏览器默认开启了“使用安全 DNS（DNS over HTTPS）”功能，并且常常自动选用国内公共 DoH 或本地运营商提供的加密解析接口。因为 DoH 走的是标准的 TCP 443 端口 HTTPS 流量，它压根不走传统 53 端口，所以 `dns-hijack: ['any:53']` 根本拦不住它！如果浏览器把你的海外域名查询通过直连规则发给了国内 DoH 服务器，不仅会暴露你的访问记录，还会导致海外域名解析出受污染或跨洲绕路的错误 IP。

**标准堵漏做法**：进入浏览器的隐私与安全设置，关闭浏览器自带的“安全 DNS”开关，把全部域名解析权统一交回操作系统与代理内核的 `fake-ip` DNS 模块管理。

### 2. WebRTC 探测泄露真实本地/公网 IP
在进行海外账号注册、风控极严的金融站点操作或远程验证时，网页脚本可能会通过浏览器的 **WebRTC（Web Real-Time Communication）** 接口发起 STUN 探测。如果此时你的代理节点不支持 UDP 转发（或者浏览器通过特定本地接口回退到了直连 UDP），STUN 服务器就可能直接看到你本地宽带的真实国内公网 IP，形成“HTTP 出口显示在美国、WebRTC 出口却显示在国内某省”的严重穿帮，瞬间触发平台风控。

**标准堵漏做法**：第一，确保你用于高风控业务的代理节点已正确开启并真实支持 UDP 转发；第二，在浏览器中安装轻量级 WebRTC 控制扩展（或直接在 Firefox `about:config` 中调整 `media.peerconnection.enabled` / Chrome 策略设置仅允许代理路由 WebRTC 候选地址）；第三，在重要操作前，顺手通过常规 IP 与 DNS 泄露检测页面核验一次，确认 HTTP 出口、DNS 出口与 WebRTC 出口三者完全归属同一目标地域且未暴露国内运营商 DNS。把这最后一道防线补齐，你的桌面 TUN 代理环境才算真正达到工程级可用标准。

### 3. 给新手的一句日常切换口诀
如果你实在记不住上面所有底层细节，日常使用只需要牢记三条最朴素的口诀即可：**第一，平时写代码、用 AI 工具、打海外联机，直接关掉系统代理、单开 TUN 模式；第二，需要临时连公司强劫持型 VPN 或遇到个别老旧网银插件冲突时，顺手关掉 TUN、切回系统代理；第三，无论切到哪一种模式，浏览器里都不要同时挂着指向失效端口的第三方代理插件。**只要守住这三条边界，桌面端九成以上的断网与分流故障都不会再找上门来。
