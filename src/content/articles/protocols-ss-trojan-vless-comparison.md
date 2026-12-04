---
articleId: 'ART-015'
title: 'Shadowsocks、Trojan、VLESS 协议比较（含 Hysteria2 与 AnyTLS）'
description: '横向对比 Shadowsocks、Trojan、VLESS Reality、Hysteria2 与 AnyTLS 五大代理协议的传输层、隐蔽性、弱网吞吐与客户端兼容。'
category: '线路协议'
pillar: 'lines'
tags: ['Shadowsocks', 'Trojan', 'VLESS', 'Hysteria2', 'AnyTLS']
pubDate: '2026-12-04'
updatedDate: '2026-12-04'
featured: true
primaryKeyword: 'Shadowsocks Trojan VLESS对比'
secondaryKeywords: ['VLESS Reality是什么', 'Hysteria2协议评测', 'AnyTLS协议介绍']
researchScope: '五大主流代理协议技术原理与适用边界对比'
directAnswer: '五种协议并无绝对的「谁淘汰谁」，而是分工明确：Shadowsocks (AEAD/2022) 最轻量高效，仍是 IEPL/IPLC 专线机场主力；Trojan 依托标准 TLS 兼容极佳；VLESS+REALITY 是公网直连场景综合抗探测最稳健的 TCP 方案；Hysteria2 基于 UDP/QUIC 专治晚高峰高丢包弱网；AnyTLS 则是针对 TLS-in-TLS 包长特征优化的新兴协议。'
relatedSlugs: ['iepl-iplc-bgp-transit-explained', 'xray-core-guide', 'mihomo-core-deep-dive', 'sing-box-encyclopedia']
reviewStatus: '编辑部复核通过'
evidence:
  - claim: '五类协议的传输载体（TCP/UDP）、TLS 伪装机制与主流内核支持矩阵'
    sourceLevel: 'A-官方资料'
    verificationStatus: '已核实'
    detail: '核查自 Xray-core、Mihomo、sing-box 与 Hysteria2 官方协议文档。'
references:
  - title: '机场研究所线路与协议知识库'
    url: '/lines/'
    sourceType: 'editorial'
  - title: 'Hysteria 2 官方文档'
    url: 'https://v2.hysteria.network/'
    sourceType: 'official'
faq:
  - question: '为什么很多高端 IEPL 专线机场还在用 Shadowsocks，而不是全部换成 VLESS Reality？'
    answer: '因为 IEPL/IPLC 专线跨境段走的是二层内网专线而非公网暴露链路，不需要在协议层堆叠沉重的伪装开销；此时 Shadowsocks (AEAD / 2022) 极低的握手延迟、高并发性能与近乎 100% 的全设备兼容性反而成为最优解。'
  - question: 'Hysteria2 速度这么快，为什么不能完全替代 TCP 协议？'
    answer: 'Hysteria2 底层依赖 UDP。部分地区的家庭宽带、校园网或企业防火墙会对 UDP 实施严苛 QoS 限速甚至完全丢弃，在这种网络环境下 TCP 类协议（VLESS Reality / Trojan / AnyTLS）反而更可靠。'
---

## 一、五大现代代理协议全景对比表

讨论代理协议时，新手最容易陷入“越新越高级、老协议早该淘汰”的线性思维。实际上，在真实的网络工程架构里，**协议必须和底层线路以及所处网络环境配套使用**——在深港 IEPL 专线上硬套多层复杂伪装纯属白白损耗延迟与电量，而在公网直连 VPS 上裸跑旧版 Shadowsocks 则极易触发阻断。

先通过一张核心维度对比表，把目前最主流的五大协议放在同一坐标系下看清各自边界（也可对照本站 [线路与协议知识库](/lines/) 的架构说明）：

| 对比维度 | Shadowsocks (AEAD / 2022) | Trojan | VLESS + REALITY | Hysteria2 | AnyTLS |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **底层传输层** | TCP / UDP | TCP (TLS 1.3) | TCP (TLS 1.3 + Vision) | UDP (QUIC) | TCP (TLS 1.3) |
| **核心加密/伪装** | 轻量对称 AEAD 加密，无外层 TLS 伪装 | 标准 HTTPS/TLS 伪装 + 真实网页回落 | 借用真实目标站点 TLS 证书与指纹，免自有证书 | 基于 QUIC 伪装 HTTP/3 + Brutal 拥塞控制 | 标准 TLS + 灵活包长填充 + 连接池复用 |
| **TLS-in-TLS 特征处理** | 不涉及外层 TLS（专线内无此问题） | 原生易暴露内层 TLS 握手包长特征 | Vision 流控针对握手期填充并消除双重加密特征 | 基于 QUIC 封装，规避传统 TCP-TLS 特征 | 核心卖点即为自定义 Padding 消除 ToT 特征 |
| **抗主动探测能力** | AEAD 较弱；SS-2022 抗重放能力大幅提升 | 极强（错误请求无缝回落至 Nginx 站点） | 极强（探测流量直接透传至被借用的真实大站） | 强（支持 masquerade 伪装 HTTP/3 站点） | 强（依托标准 TLS 与握手鉴权） |
| **晚高峰弱网吞吐** | 依赖底层 TCP 与链路质量 | 依赖底层 TCP 与链路质量 | 依赖底层 TCP 与链路质量 | 极强（高丢包环境下吞吐优势明显） | 依赖底层 TCP，连接池减少建连延迟 |
| **客户端与内核兼容** | 几乎 100% 全平台与老旧路由器通吃 | 全平台成熟支持 | Xray / Mihomo / sing-box 主流新版支持 | Mihomo / sing-box / 官方端广泛支持 | 较新，需新版 Mihomo / sing-box 内核 |
| **典型搭配线路** | IEPL / IPLC 专线与高质量 BGP 中转 | 各类中转、企业/校园网、合规直连 | 公网直连与个人海外 VPS 自建主力 | 廉价公网直连、跨洲高丢包线路提速 | 现代中转与注重连接复用的直连环境 |

## 二、为什么要懂协议底层？从“全加密”到“拟态伪装”的演进

想真正读懂上表里的每一项差异，必须先明白过去十年跨境流量识别技术（DPI，深度包检测）到底在检测什么。代理协议的所有演进，本质上都是围绕着**消除可被统计学和行为学捕捉的异常特征**展开的。

### 1. 早期“全加密随机流”为什么逐渐失效？

十年前，主流思路是“只要把数据包加密成完全看不出规律的随机字节流，中间路由器就不知道里面是什么”。但流量分析技术很快给出了降维打击：**真实互联网上的正常流量，绝大多数都有明确的明文协议头**——比如访问网站是标准 TLS 握手（前几个字节固定是 `0x16 0x03 0x01` 的 ClientHello 结构），查域名是 DNS，传文件是 SSH 或 HTTP。如果你往一个海外陌生 IP 的非标准端口持续发送毫无协议头、信息熵高到接近完美白噪声的数据流，即便防火墙根本解不开你的密文，单凭“全流量高熵无协议头”这一条统计学特征，就足以把它标记为高风险加密隧道并实施限速或阻断。

### 2. 主动探测（Active Probing）与回落机制

为了降低误杀率，防火墙在怀疑某个海外服务器端口运行了代理服务后，可能会在后台发起**主动探测**——伪装成普通客户端，向该服务器发送重放数据包、畸形请求或标准 HTTPS 请求，观察服务器的响应行为。
- 如果一个端口收到普通 HTTP/TLS 探测包后直接暴力断开连接（RST）、或者返回诡异的超时静默，暴露风险就会飙升；
- 如果该端口像一台正常的 Web 服务器一样，对合法密码的客户端提供代理转发，对任何未知探测请求原样返回一个真实的博客或企业官网页面（这就是 **Fallback 回落机制**），主动探测就很难将它与普通网站区分开来。

### 3. 什么是让老协议头疼的“TLS-in-TLS（ToT）”特征？

为了伪装成正常 HTTPS 流量，Trojan、VMess+WS+TLS 等协议选择在外层套上一层标准的 TLS 1.3 加密隧道。但一个非常隐蔽的问题随之浮现：**你平时用代理访问的 Google、GitHub、YouTube，它们自己本身就是 HTTPS（TLS）网站！**

这就导致了 **TLS-in-TLS（TLS 套娃）**：外层是代理客户端和节点服务器之间建立的 TLS 隧道，内层是你的浏览器和 Google 之间建立的 TLS 握手与数据传输。虽然外层加密让中间人看不见明文，但加密改变不了**数据包的长度序列与时间间隔**。当你的浏览器通过代理发起一次 HTTPS 访问时，外层隧道里会忠实地出现一组极具辨识度的固定包长指纹（内层 ClientHello、ServerHello、证书链交换对应的几个连续往返包）。机器学习模型不需要解密，只要统计数据包大小和方向序列，就能以极高准确率识别出“这条 HTTPS 连接里面还套着另一条 TLS 连接”。

理解了**全加密高熵特征、主动探测、TLS-in-TLS 包长指纹**这三大底层考题，再回过头看下面五个协议的设计思路，你就会豁然开朗——它们每一个都是针对不同考题交出的工程答卷。

## 三、Shadowsocks（AEAD 与 2022）：专线时代的效率之王

Shadowsocks（简称 SS）诞生至今已有十余年，但依然是高端 [IEPL/IPLC 专线机场](/articles/iepl-iplc-bgp-transit-explained/) 订阅列表里的绝对主力。很多新用户一看到高端机场竟然还在用 SS 协议，第一反应是“是不是技术落后了”？恰恰相反，这往往是经过精密工程权衡后的最优选择。

### 1. 从早期流加密到 AEAD，再到 Shadowsocks-2022

早年的 Shadowsocks 使用 RC4-MD5、AES-CFB 等流加密算法，缺乏消息认证码（MAC），容易遭受字节篡改和重放探测，早已彻底淘汰。现代生产环境里存在的 Shadowsocks 分为两代：

- **Shadowsocks AEAD**：采用 `aes-128-gcm`、`aes-256-gcm` 或 `chacha20-poly1305` 等带认证的加密算法，每个数据块都附带认证标签，篡改即丢弃。缺点是缺乏严格的时间戳校验，在公网裸连环境下依然可能遭遇历史数据包重放探测与高熵特征识别。
- **Shadowsocks-2022**：由社区重新设计的现代规范（如 `2022-blake3-aes-128-gcm`、`2022-blake3-aes-256-gcm`、`2022-blake3-chacha20-poly1305`）。它在协议头部强制加入了精确的**时间戳校验**（允许极小的时间偏差窗口，超出直接静默丢弃）、更严格的**防重放过滤机制**、以及针对短包的**可配置长度填充（Padding）**，同时支持多用户独立密钥鉴权，彻底修补了旧版 AEAD 的安全短板。

### 2. 为什么高端专线机场偏爱 Shadowsocks？

原因非常务实，归结为三点：

1. **极致的延迟与握手开销**：Trojan、VLESS+TLS 等协议在建立每条新连接时，都需要先完成 TCP 三次握手，再完成外层 TLS 握手，最后才传输真实业务数据；而 Shadowsocks 没有外层 TLS 握手负担，TCP 建连后首包就能直接携带目标地址和业务载荷（0-RTT 级协议开销）。在本身延迟只有几毫秒到十几毫秒的深港 IEPL 专线上，省掉一次外层 TLS 握手对网页首屏加载和短连接 API 调用的体感提升非常明显。
2. **极低的算力消耗与高并发承载**：现代 CPU 普遍带有 AES-NI 硬件指令集，运行 `aes-128-gcm` 或 `2022-blake3-aes-128-gcm` 的加解密吞吐极高、内存占用极低。不仅机场后端单台入口服务器可以轻松扛住数万并发连接，用户家里的廉价 OpenWrt 软路由、嵌入式硬路由甚至老旧手机也能满速跑完宽带上限而不发烫掉电。
3. **专线场景本身不需要“公网防探测”**：正如我们在 [IEPL/IPLC 与 BGP 中转解析](/articles/iepl-iplc-bgp-transit-explained/) 中拆解的，用户连接专线机场时，第一段走的是国内运营商直达国内 BGP 入口机房的内网/国内公网流量，第二段跨境走的是不经过民用国际出口的二层以太网专线。既然跨境段不暴露在常规公网审查路径上，强行套上沉重的多层伪装只会平白增加延迟与带宽开销。

### 3. Shadowsocks 的明确边界

如果你使用的是**海外 VPS 公网直连**（尤其是直连电信 163、移动 CMI 等公网国际出口），请绝对不要裸跑普通 Shadowsocks AEAD。即便升级到 Shadowsocks-2022，它在公网国际出口上依然属于“无明文协议头的全加密流量”，在敏感时段或严苛地区仍存在被限速或封禁端口的风险。公网直连场景，应该交给下文要讲的 Trojan、VLESS+REALITY 或 Hysteria2。

## 四、Trojan：伪装成标准 HTTPS 站点的经典稳健方案

如果说 Shadowsocks 是追求极致效率的“轻量快递车”，那么 **Trojan** 就是把自己涂装成标准民航客机的“合规伪装者”。它的设计思路极其简洁优雅：**既然互联网上最普遍、最不可能被一刀切封禁的流量就是 TCP 443 端口上的标准 HTTPS（TLS 1.3），那我就直接用标准 TLS 建立连接，不发明任何额外的私有加密层。**

### 1. Trojan 的核心工作原理与回落机制

当 Trojan 客户端连接服务器时，整个过程分为三步：

1. **标准 TLS 握手**：客户端和服务端先完成一次货真价实的 TLS 1.3（或 TLS 1.2）握手，校验服务端部署的合法 CA 证书（如 Let's Encrypt 签发的有效域名证书）。从外部观察，这一步和 Chrome 浏览器访问一个普通 HTTPS 网站没有任何区别。
2. **首包密码鉴权**：TLS 隧道建好后，Trojan 客户端在第一个应用层数据包里写入一段 `SHA224(密码)` 哈希值 + 目标地址 + 业务数据。服务端解密外层 TLS 后，立刻检查首包前 56 字节是否匹配合法密码哈希。
3. **分流或透明回落（Fallback）**：
   - 如果密码匹配，服务端就把后续字节流当作代理流量转发到目标网站；
   - 如果密码不匹配，或者发来的是普通的 `GET / HTTP/1.1` 浏览器请求、安全扫描器的探测包，服务端不会直接断开连接，而是把这条连接原封不动地**回落转发给本机监听的 Nginx / Caddy 真实网页服务**，返回一个正常的个人博客、企业主页或文件下载页。

### 2. 优势与现实局限

Trojan 的生命力非常顽强，原因在于两点：第一，它几乎**完全不挑网络环境**——只要你所在的公司内网、酒店 Wi-Fi、校园网允许正常打开 HTTPS 网页（TCP 443 端口），Trojan 就能毫无障碍地穿透；第二，它**生态极其成熟**，从 Windows、macOS、iOS（Shadowrocket/Stash）、Android 到各种软硬路由器，几乎所有代理客户端都原生支持 Trojan，且性能开销比早期 VMess 更轻（因为去掉了内层重复加解密，只保留外层 TLS）。

但 Trojan 在当今公网直连环境下也面临两个现实痛点：

- **域名与证书维护成本**：每个 Trojan 节点都必须绑定一个有效域名并定期续签 TLS 证书。对于个人自建 VPS 而言不算麻烦，但对拥有几十上百台落地机器的机场而言，域名暴露、证书续期与被连坐封禁都是运维负担（不少机场为了偷懒，甚至会在配置里开启 `skip-cert-verify: true` 使用自签名证书，这反而极大削弱了 Trojan 原本的伪装价值，还引入了中间人攻击风险）。
- **原生缺乏 TLS-in-TLS 消除能力**：标准 Trojan 并没有针对内层 HTTPS 握手包长做专门的填充混淆或直通剥离。在纯公网直连的高强度流量分析环境下，其抗特征能力略逊于下文要介绍的 VLESS+REALITY+Vision。因此目前 Trojan 最舒适的生态位，是**高质量 BGP 中转机场、企业/校园网严苛出口，以及注重全设备稳定兼容的日常主力节点**。

## 五、VLESS + REALITY（配合 Vision）：公网直连的抗探测标杆

**VLESS** 是由 [Xray-core](/clients/xray-core/) 团队推出的轻量级无状态传输协议（详见本站 [Xray-core 核心指南](/articles/xray-core-guide/)）。与它的前辈 VMess 相比，VLESS 彻底砍掉了自带的冗余对称加密层，把加密职责完全交给了传输层的 TLS 或 REALITY，从而大幅降低了 CPU 占用与协议开销。

但真正让 VLESS 封神、成为当前**公网直连与个人海外 VPS 自建第一选择**的，是它与 **REALITY** 以及 **XTLS-RPRX-Vision** 流控的黄金组合。

### 1. REALITY 到底解决了什么历史难题？

过去搭建 Trojan 或 VLESS+TLS，你必须自己买域名、配置 DNS、申请 SSL 证书、在 VPS 上搭建一个假网站做回落。但即使你做得很认真，依然有几个致命破绽：
- 你的小域名平时几乎零访问量，突然每天从国内流向它几个 GB 的流量，在流量审计视角里显得格格不入；
- Let's Encrypt 免费证书公开记录在证书透明度（CT Log）日志里，很容易被批量扫描关联；
- 你的回落伪装网页如果做工粗糙，一眼就能看出是模板站。

**REALITY 的设计堪称降维打击：既然自己装大站容易露馅，那我干脆不买域名、不签证书，直接“借用”全球顶级合规大站的真实 TLS 身份！**

它的底层机制可以这样理解：
1. 你在服务端配置好一个真实存在的目标伪装站点（俗称“偷来的目标”，比如某知名海外大厂官网或大型云服务商的合法 TLS 1.3 站点），并生成一对 X25519 公私钥。
2. 当合法的 VLESS+REALITY 客户端发起连接时，客户端在 TLS `ClientHello` 的 `SessionId` 字段中嵌入经过服务端公钥加密的临时身份凭证，同时把 `SNI`（服务器名称指示）填成那个大站的域名，并模拟 Chrome / Firefox / Safari 的真实 TLS 指纹（uTLS）。
3. 服务端收到 `ClientHello` 后，用私钥瞬间验证凭证：
   - **如果是合法客户端**：服务端用临时密钥接管后续加密通信，建立高速代理隧道；
   - **如果是任何第三方扫描器、防火墙主动探测或普通浏览器直接访问你的 VPS IP**：服务端直接充当透明 TCP 转发器，把探测流量原封不动地转发给那个真实大站！探测者收到的 TLS 证书、响应头、网页内容**100% 是那个顶级大站本尊返回的真货**，连一点破绽都挑不出来。

### 2. XTLS-RPRX-Vision 如何根治 TLS-in-TLS？

单靠 REALITY 解决了“主动探测”和“证书特征”，但前面提到的 **TLS-in-TLS（外层 TLS 套内层 HTTPS）包长指纹**怎么办？这就是流控参数 `flow: xtls-rprx-vision` 的用武之地。

Vision 流控在检测到代理隧道内部正在传输 TLS 流量时，会施展两招组合拳：
- **握手阶段智能随机填充（Padding）**：在内层 TLS 进行 ClientHello、ServerHello 等敏感握手往返时，Vision 会给外层数据包加上经过精心设计的随机长度填充，把原本极具辨识度的内层握手包长序列彻底打乱抹平；
- **数据传输阶段直通（Splice/Direct Copy）**：一旦内层 TLS 握手完成、进入加密应用数据传输阶段，内层数据本身已经是高强度加密的随机密文了，Vision 会停止多余的外层填充与重复加解密，直接透传数据，既消除了双重加密造成的 CPU 浪费，又进一步抹除了特征。

### 3. REALITY 部署与使用的实务注意

虽然 VLESS+REALITY+Vision 极其强悍，但它也有明确的使用门槛：
- **客户端与参数严格性**：REALITY 涉及公钥（`pbk`）、短 ID（`sid`）、目标伪装域名（`sni`）、客户端指纹（`fp`，如 `chrome`）以及流控（`flow: xtls-rprx-vision`）多个参数，任何一个字母填错或旧版客户端不支持都会直接连不上。务必使用较新版本的 [Xray-core](/clients/xray-core/)、[Mihomo](/clients/mihomo/) 或 [sing-box](/clients/sing-box/) 内核。
- **目标伪装站点的选择纪律**：自建或评估节点时，被借用的目标站必须支持 **TLS 1.3、H2/X25519**，且最好位于与你的 VPS 同地域或同机房/同 ASN 附近（避免主动探测回落时转发延迟异常偏高），同时绝不能把被墙域名当成伪装目标。

## 六、Hysteria2（与 TUIC）：专治晚高峰高丢包的 UDP/QUIC 引擎

前面聊的 Shadowsocks、Trojan、VLESS+REALITY，默认都运行在 **TCP** 传输层上。但在国内跨国公网直连的晚高峰场景里，哪怕你的协议伪装得天衣无缝、完全没有被识别阻断，你依然可能慢到怀疑人生——罪魁祸首是 **TCP 协议自身的拥塞控制机制在高丢包跨境链路上的“水土不服”**。

### 1. 为什么高丢包晚高峰，TCP 协议会“越丢越慢”？

传统 TCP 协议在设计之初有一个核心假设：**网络中发生数据包丢失，一定是因为路由器队列堵满了（拥塞）**。因此，只要跨境出口因为运营商 QoS 限流或者跨海路由抖动丢掉了几个百分点的包，TCP 发送端就会立刻“自觉让路”——把拥塞窗口减半，主动大幅压低发送速率。

在晚高峰电信 163 或廉价海外直连线路上，链路丢包率常常波动在 5% 到 15% 之间。在这种环境下，标准 TCP 协议几乎刚把速度提起来一点就撞上丢包、立刻腰斩速度，周而复始，导致一条本来有 500Mbps 物理带宽的线路，实际单线程 TCP 吞吐只能爬行在极低水平。哪怕开启了 Linux BBR 算法，在持续高丢包和剧烈抖动面前依然力不从心。

### 2. Hysteria2 如何靠 QUIC + Brutal 算法逆天改命？

**Hysteria2** 选择直接跳出 TCP，全面拥抱基于 **UDP 的 QUIC 协议**，并引入了一套极具针对性的机制：

1. **完全伪装成标准 HTTP/3（QUIC）流量**：现代 Chrome 浏览器访问 YouTube、Google、Cloudflare 等网站时，默认都在使用基于 UDP 443 端口的 QUIC/HTTP3。Hysteria2 直接复用标准 QUIC 握手与 TLS 1.3 加密，还支持配置 `masquerade`（如果收到非法的 HTTP/3 探测请求，直接返回伪装网页或反向代理目标站点）。
2. **Brutal 拥塞控制算法（发包速率由你声明）**：与传统 TCP“见丢包就砍半减速”不同，Hysteria2 允许客户端与服务端协商一个明确的上下行期望带宽（`up_mbps` / `down_mbps`）。在传输数据时，如果链路发生 10% 的丢包，Brutal 不会傻傻地把速度砍半，而是主动按比例**额外多发补偿数据包**来维持目标有效吞吐率。打个比方，TCP 遇到路上有坑就立刻踩刹车停下来，而 Hysteria2 是踩着油门按恒定目标车速冲过去，把丢掉的包迅速补发回来。
3. **无队头阻塞（No Head-of-Line Blocking）与 0-RTT 重连**：TCP 单连接里只要丢了一个包，后面已经到达的数据包也必须卡着等它重传；而 QUIC 支持多路复用独立流，一条网页子资源丢包不会卡死其他流的加载。同时 QUIC 的连接迁移特性让手机从 Wi-Fi 切到 5G 时，代理连接可以无缝保持不掉线。

顺带一提，与 Hysteria2 同样基于 QUIC/UDP 的还有 **TUIC（v5）**。两者的核心区别在于拥塞控制取向：TUIC 默认采用相对温和的 BBR 或 Cubic 拥塞控制，强调极简的 0-RTT 延迟与对运营商的“低攻击性”；而 Hysteria2 凭借 Brutal 算法在**极端高丢包弱网（例如晚高峰廉价美西/欧洲直连）**里的吞吐爆发力更胜一筹。

### 3. Hysteria2 的真实短板与“反噬”陷阱

正因为 Hysteria2 跑得太猛，很多新手误以为它可以无脑替代一切协议。在真实运维和长期使用中，必须正视它的三个硬伤：

- **运营商 UDP QoS 限流与一刀切阻断**：国内部分省份的家庭宽带（尤其是部分地区的移动宽带和晚高峰电信宽带）、绝大多数高校校园网以及公司企业防火墙，会对长时间持续高吞吐的海外 UDP 流量实施严苛的 QoS 限速，极端情况下甚至直接丢弃所有非 DNS 的 UDP 数据包。一旦撞上 UDP 限流，Hysteria2 就会瞬间掉速甚至完全断联，此时只有切回 TCP 443 端口的 VLESS Reality 或 Trojan 才能救急。
- **带宽参数填得越大越容易适得其反**：不少用户在使用 Hysteria2 客户端配置时，不管自家宽带实际只有 30Mbps 上行，随手把 `up_mbps` 和 `down_mbps` 填成 1000。Brutal 算法会忠实地按照你填的超高带宽疯狂向路由器灌包，结果瞬间把自家光猫队列或运营商出口限速器打爆，人为制造出 50% 以上的灾难性丢包，不仅网页打不开，还容易触发运营商异常流量风控。正确做法是**如实填写不超过你本地宽带实际上下行上限的保守值**。
- **移动端功耗略高于轻量 TCP**：持续高频 UDP 发包与用户态 QUIC 协议栈加解密，在手机端长时间看视频时的 CPU 唤醒频率和耗电量，通常会略高于走操作系统内核态 TCP 协议栈的 Shadowsocks。

## 七、AnyTLS：瞄准 TLS-in-TLS 与连接复用的新生代 TCP 协议

在 VLESS+REALITY 与 Hysteria2 之后，近年来社区与部分前沿机场开始陆续部署一个新面孔——**AnyTLS**。很多用户看到订阅里多出 `type: anytls` 时会纳闷：已经有了 Trojan 和 VLESS+REALITY，为什么还要再造一个基于 TLS 的协议？

### 1. AnyTLS 到底在解决什么具体痛点？

要理解 AnyTLS，必须回到两个非常现实的工程痛点：

- **痛点一：传统 Trojan 在公网环境下对 TLS-in-TLS（ToT）束手无策，而 VLESS+REALITY+Vision 在特定场景下过于耦合**。Vision 流控深度绑定了 VLESS 与特定的 TLS 识别逻辑，且部分服务端框架、多协议融合面板对 Vision 的适配维护成本较高；而标准 Trojan 虽然简单，但在面对基于包长序列的 TLS-in-TLS 统计模型时缺乏防御手段。
- **痛点二：现代网页与 App 的高并发短连接握手损耗**。你打开一个现代新闻网站、刷一次推特或使用 AI 编程插件，浏览器会在一秒内并发建立几十条独立的 HTTPS 短连接。在传统 Trojan 架构下，内层每建一条连接，代理客户端都要和远端服务器重新走一遍外层 TCP + TLS 握手，不仅拉高了首包延迟，还在高频建连期间反复暴露 TLS 握手特征。

### 2. AnyTLS 的两大核心设计

AnyTLS 的思路非常克制且工程味十足，核心聚焦在两件事上：

1. **高度灵活的包长填充方案（Flexible Padding Scheme）**：
   AnyTLS 允许服务端下发一套规则化的 `padding-scheme`（填充策略表），精准控制一条新连接建立后的前几个数据包应该拆分成多大、追加多少随机字节填充，以及在检测到内层 TLS 特征段时如何打散数据包尺寸分布。从外部流量分析器的视角看，原本棱角分明、整齐划一的“TLS 套 TLS 握手阶梯图”，会被彻底抹平为自然杂乱的普通 HTTPS 加密流。
2. **原生连接池复用（Idle Session Pool）**：
   AnyTLS 在协议层内置了面向代理场景优化的连接池机制。客户端与服务端之间可以维持若干条已经完成外层 TLS 握手的空闲长连接（通过 `idle-session-check-interval`、`idle-session-timeout` 与 `min-idle-session` 等参数精细调控）。当浏览器发起新的网页请求时，客户端直接从池子里捞一条现成的热连接复用，彻底省掉了外层 TCP + TLS 握手耗时，网页点击的跟手度大幅提升，同时也显著降低了频繁建连暴露的统计特征。

### 3. AnyTLS 的现状与定位

目前 AnyTLS 已经得到了新版 [Mihomo](/clients/mihomo/) 内核与 [sing-box](/clients/sing-box/) 内核的原生支持（详见 [Mihomo 内核深度解析](/articles/mihomo-core-deep-dive/) 与 [sing-box 全景百科](/articles/sing-box-encyclopedia/)）。对于使用 [Clash Verge Rev](/clients/clash-verge-rev/)、新版 FlClash、Stash 等现代客户端的用户来说，只要内核版本跟上，即可开箱即用。

它的唯一现实门槛在于**生态成熟度尚在爬坡期**：老旧的 Clash 原版客户端、早已停更的第三方壳以及老旧硬路由固件均无法识别 AnyTLS 节点。因此现阶段它更适合作为支持现代内核机场的加分项与平滑升级路线，而非强迫所有老设备立刻淘汰 Trojan/SS 的唯一答案。

## 八、四大主流代理内核协议支持矩阵

很多新手遇到“机场给了订阅，导入后节点数量少了一大半，或者连接全部超时”，90% 的原因不是机场节点挂了，而是**客户端内置的代理内核版本太老，根本不认识新协议**。

目前桌面端、移动端和路由器端的绝大多数图形化代理软件，底层跑的都是三大开源核心之一：**Xray-core**、**Mihomo（原 Clash.Meta）** 或 **sing-box**。下面这张支持矩阵可以帮你快速对号入座（也可以直接前往本站 [客户端选型与百科中心](/clients/) 核对具体软件所搭载的内核）：

| 协议类型 | Xray-core | Mihomo (Clash.Meta) | sing-box | 已停更的旧版 Clash Premium / CFW |
| :--- | :--- | :--- | :--- | :--- |
| **Shadowsocks (AEAD)** | 原生支持 | 原生支持 | 原生支持 | 原生支持 |
| **Shadowsocks-2022** | 原生支持 | 原生支持 | 原生支持 | 不支持（直接报错或忽略） |
| **Trojan** | 原生支持 | 原生支持 | 原生支持 | 原生支持 |
| **VLESS + REALITY + Vision** | 原生首发支持 | 原生支持 | 原生支持 | 不支持 |
| **Hysteria2** | 较新版陆续补充 / 非主线强项 | 原生支持（主力之一） | 原生支持（主力之一） | 不支持 |
| **AnyTLS** | 暂非主线核心 | 新版原生支持 | 新版原生支持 | 不支持 |

从矩阵里可以清晰看出一条铁律：**如果你还在使用 2023 年底之前停更的旧版 Clash for Windows 或旧版 ClashX，只要订阅里包含 Shadowsocks-2022、VLESS Reality、Hysteria2 或 AnyTLS 节点，导入时轻则直接跳过丢失节点，重则整个配置文件解析失败无法启动。**

升级到持续维护的现代客户端（例如基于 Mihomo 的 [Clash Verge Rev](/clients/clash-verge-rev/)，或基于 sing-box / Xray-core 的现代跨平台工具）是发挥现代协议威力的前提条件。

## 九、按真实场景选型：别为用不到的协议焦虑

回到最实用的问题：面对五花八门的协议名称，普通用户到底该怎么选？与其听信论坛里“某某协议天下无敌、某某协议已经凉了”的极端争论，不如直接对照你所处的真实网络与线路场景做决策：

### 场景 1：你买的是 IEPL / IPLC 专线机场或高质量三网 BGP 中转
- **推荐协议**：**Shadowsocks (AEAD / 2022)** 或 **Trojan**（如果机场同时提供 AnyTLS 也可体验）。
- **核心逻辑**：跨境段本身已经有专线或优质中转兜底，协议层的首要任务是**低延迟、低耗电、全平台零折腾**。完全没必要因为一家顶级深港 IEPL 机场只提供 SS 和 Trojan 就怀疑它“技术落后”——真正该花精力核查的是它的带宽复用率、晚高峰是否超售以及落地 IP 纯净度。

### 场景 2：你使用低价公网直连机场，或者自己买了海外 VPS 搭建节点
- **推荐协议**：**VLESS + REALITY (Vision)** 作为全天候主力 + **Hysteria2** 作为晚高峰丢包提速备用。
- **核心逻辑**：公网直连直接暴露在运营商国际出口与深度包检测之下，必须把抗主动探测和消除 TLS-in-TLS 放在第一位，VLESS+REALITY 是目前综合稳健度最高的 TCP 方案；遇到晚高峰 163 骨干网剧烈丢包时，切到 Hysteria2 可以靠 Brutal 拥塞控制把吞吐拉回来。一 TCP 一 UDP 形成互补，几乎能覆盖公网直连的绝大部分路况。

### 场景 3：你在高校校园网、公司企业内网或严苛政企 Wi-Fi 环境下办公
- **推荐协议**：**TCP 443 端口的 Trojan、VLESS + REALITY 或 AnyTLS**。
- **核心逻辑**：企业级防火墙和校园网网关往往会直接封禁非常规端口，并对 UDP 流量（包括 QUIC/Hysteria2/WireGuard）做极严的限速甚至直接丢弃。此时只有伪装成标准 HTTPS、运行在 TCP 443 端口上的协议穿透率最高、断流最少。

### 场景 4：老旧路由器科学上网、低功耗嵌入式设备或追求手机极致省电
- **推荐协议**：**Shadowsocks (AEAD / 2022)** 优先，其次 **Trojan**。
- **核心逻辑**：路由器 CPU 算力普遍孱弱（尤其是没有 AES 硬件加速的廉价 MIPS/ARM 芯片），跑复杂的用户态 QUIC 协议或大流量多层 TLS 加解密很容易把单核 CPU 跑满到 100%，导致整个局域网延迟飙升。轻量级的 `chacha20-poly1305`（无 AES 硬件加速的 ARM 路由器首选）或 `aes-128-gcm`（带 AES-NI 的 x86 软路由首选）能把硬件压榨到极致。

### 场景 5：同时使用 AI 编程工具（Cursor / Claude / ChatGPT）与流媒体
- **协议只是通道，落地与分流才是关键**：很多用户以为“换了 VLESS Reality 就能解决 OpenAI 报错或 Claude 封号”。其实协议层只决定你的数据包如何安全快速地到达海外节点，而 AI 平台与流媒体风控看的是**出口 IP 的纯净度、是否频繁跳变以及 DNS 是否泄露**。协议选稳之后，务必配合 [Clash 订阅与分流规则配置](/articles/clash-subscription-config-guide/)，为 AI 工具锁定固定的优质落地节点，避免自动测速频繁切 IP 触发风控。

## 十、协议层高频故障快速排雷清单

最后附上一份实际排障时最高频的 4 个协议层问题，遇到连不上时可以按顺序秒查：

1. **VLESS + REALITY 始终连接超时或握手失败**：九成概率是客户端与服务端的 `sni`、`pbk`（公钥）、`sid`（ShortId）或 `flow`（`xtls-rprx-vision`）参数不完全一致，或者客户端漏填了 `client-fingerprint`（uTLS 指纹，如 `chrome`）。
2. **Shadowsocks-2022 突然全部断连**：首先检查你电脑或手机的**系统时间**！SS-2022 强制校验时间戳防重放，如果你的 Windows 双系统时间漂移超过允许窗口（通常在几十秒内），服务端会直接静默丢弃所有数据包。开启系统自动时间同步即可瞬间恢复。
3. **Hysteria2 白天飞快、晚上突然彻底断流或极慢**：典型症状是本地宽带运营商或路由器触发了 UDP QoS 限流，或者配置里的 `up_mbps` / `down_mbps` 远超自家宽带真实带宽导致自我拥塞。先尝试把上下行带宽参数调低至实际宽带的 70%–80%；若依然断流，说明当前网络环境压制 UDP，果断切回 TCP 协议节点。
4. **Trojan 提示证书校验失败（x509 certificate error）**：先确认不是系统日期错误导致证书被判过期；其次检查节点服务端证书是否真的过期未续签。非极端排错场景下，不建议全局盲目开启 `skip-cert-verify: true`，因为跳过证书校验会让外层 TLS 失去防中间人劫持的安全保障。

## 十一、从配置字段看本质：五大协议在 Mihomo YAML 中的关键参数拆解

很多用户拿到一份机场订阅或自建配置，打开 YAML 文件看到密密麻麻的参数就头晕，结果随便改了一个字段导致整条节点失效。把五大协议在 [Mihomo](/clients/mihomo/)（以及 [Clash Verge Rev](/clients/clash-verge-rev/)）中最核心的节点定义字段放到一起对比，你就能把前面讲的理论全部落到实处：

```yaml
proxies:
  # 1. Shadowsocks-2022：无外层 TLS，重点在加密套件与时钟同步
  - name: "HK-IEPL-SS2022"
    type: ss
    server: hk-entry.example.com
    port: 10086
    cipher: 2022-blake3-aes-128-gcm
    password: "base64-encoded-16-byte-key"
    udp: true                      # 允许内层转发 UDP 业务（DNS/语音/游戏）

  # 2. Trojan：标准 TLS 1.3，重点在 SNI 域名与真实证书校验
  - name: "JP-BGP-Trojan"
    type: trojan
    server: jp-node.example.com
    port: 443
    password: "your-strong-password"
    sni: jp-node.example.com
    udp: true
    skip-cert-verify: false        # 生产环境应保持 false，防止中间人劫持

  # 3. VLESS + REALITY + Vision：免自有证书，重点在 pbk/sid/fp/flow
  - name: "US-Direct-Reality"
    type: vless
    server: 198.51.100.10
    port: 443
    uuid: "11111111-2222-3333-4444-555555555555"
    network: tcp
    tls: true
    udp: true
    flow: xtls-rprx-vision         # 关键流控：用于握手填充并消除 TLS-in-TLS 特征
    servername: www.microsoft.com  # 借用的真实合规目标站点 SNI（示例占位）
    client-fingerprint: chrome     # 模拟真实浏览器的 uTLS 指纹，强烈建议保留
    reality-opts:
      public-key: "server-x25519-public-key"
      short-id: "a1b2c3d4"

  # 4. Hysteria2：基于 UDP/QUIC，重点在带宽声明与混淆
  - name: "US-Direct-Hy2"
    type: hysteria2
    server: 198.51.100.10
    port: 443
    password: "hy2-auth-password"
    up: "30 Mbps"                  # 如实填写不超过本地宽带真实上行
    down: "200 Mbps"               # 如实填写不超过本地宽带真实下行
    sni: hy2.example.com
    alpn:
      - h3                         # 强制协商 HTTP/3 特征

  # 5. AnyTLS：新版内核支持，重点在空闲连接池参数
  - name: "SG-Modern-AnyTLS"
    type: anytls
    server: sg-node.example.com
    port: 443
    password: "anytls-password"
    client-fingerprint: chrome
    udp: true
    idle-session-check-interval: 30
    idle-session-timeout: 30
    min-idle-session: 0            # 设为 1-2 可常驻热连接，进一步降低网页首包延迟
```

观察这五段配置，有三个平时极易被忽略的工程细节值得单独拎出来说明：

- **`client-fingerprint`（uTLS 指纹模拟）的意义**：Go 语言原生标准库发出的 TLS `ClientHello` 扩展顺序与加密套件列表，和真实 Chrome/Safari 浏览器存在明显差异（即 JA3 / JA4 指纹差异）。在公网直连的 VLESS+REALITY、Trojan 或 AnyTLS 节点中指定 `client-fingerprint: chrome` 或 `safari`，能让外层握手包在指纹层面与亿万普通浏览器的日常流量融为一体。
- **`tfo: true`（TCP Fast Open）别乱开**：很多教程喜欢无脑让人把所有节点都加上 `tfo: true` 企图提速。但在国内复杂的家庭光猫、运营商骨干网和企业路由器环境下，大量中间设备会直接丢弃携带 TFO 选项的 SYN 握手包，反而导致节点连接反复重试卡顿。除非你明确验证过本地到入口全程支持 TFO，否则保持默认关闭更稳妥。
- **`alpn` 协商列表与协议匹配**：标准 HTTPS 网站通常协商 `h2` 和 `http/1.1`，而 Hysteria2 基于 QUIC，对应的是 `h3`。如果订阅转换工具错误地把 Hysteria2 的 `alpn` 写成了 `h2`，或者把普通 TLS 节点的 `alpn` 乱改一通，就会直接引发 TLS 握手失败。

## 十二、别混淆两件事：协议底层传输 vs 内层 UDP 业务转发

在社区排障中，有一个高频误区反复出现：有人以为“只要我用的是 TCP 协议（比如 Trojan 或 VLESS Reality），我就没法打游戏、没法用 Discord 语音、也没法走 DNS 的 UDP 查询”；反过来也有人以为“只要我在 YAML 里写了 `udp: true`，我的主机联机就能变成 NAT Type A”。

这两者其实是完全不同的两个网络层级概念：

1. **外层载体（Transport Layer）**：决定你的代理客户端和节点服务器之间用 TCP 还是 UDP 建立隧道。Shadowsocks/Trojan/VLESS/AnyTLS 默认走 TCP 隧道，Hysteria2/TUIC 走 UDP 隧道。
2. **内层业务转发（UDP Relay / UDP-over-TCP）**：即便外层隧道是一条 TCP 连接，现代代理协议依然可以把你电脑里游戏、语音软件或浏览器 HTTP/3 发出的**内层 UDP 数据包**打包封装进外层 TCP 隧道里，送到海外节点后再解包以 UDP 形式发给目标服务器。这就是配置里 `udp: true` 开关的真正含义。

那么，外层走 TCP 转发内层 UDP（即 UDP-over-TCP），和外层本身就走 UDP（如 Hysteria2 / 原生 Shadowsocks UDP）在实际体验上有什么区别？

- **游戏与实时语音的致命差异：队头阻塞（TCP-over-TCP / UDP-over-TCP 效应）**。打竞技类网游或开高音质语音时，哪怕丢了 1 个旧数据包，客户端宁愿直接扔掉它去接收下一个新数据包，也绝对不想卡住等待旧包重传。如果外层隧道是 TCP，一旦链路出现轻微丢包，TCP 协议栈会死等那个旧包重传成功才放行后面的语音/游戏状态包，体感上就是画面突然定格一秒然后瞬间瞬移。而在专线低丢包环境下走原生 SS UDP，或在公网弱网下走基于 QUIC 的 Hysteria2（开启原生 UDP Datagram 转发），就能避开外层 TCP 的重传卡顿。
- **主机联机与 NAT 类型（Full Cone vs Symmetric）**：任天堂 Switch、PS5 或 P2P 联机游戏非常看重 NAT 类型。要实现 NAT Type A / Full Cone（完全锥形 NAT），不仅需要你的客户端和机场节点同时开启 `udp: true`，还要求**代理协议本身与落地服务器内核支持 Full Cone 映射**（例如原版 Shadowsocks UDP、Hysteria2 或配置了 Full Cone 转发的现代内核）。如果机场的国内中转机或海外落地机防火墙本身是 Symmetric NAT（对称型 NAT），或者中转端为了防 UDP 洪水攻击直接禁用了 UDP 转发，那么客户端里就算把 `udp: true` 写十遍也无济于事。

理清了协议传输层、TLS 伪装、弱网拥塞控制、内核支持与 UDP 转发这几条主线，你在面对任何新名词、新协议时就不再容易被营销话术带偏。接下来如果想亲手把这些协议编排进清晰高效的日常分流架构里，可以继续阅读 [Clash 订阅格式与配置知识](/articles/clash-subscription-config-guide/)，或者结合 [IEPL、IPLC 与 BGP 中转线路区别](/articles/iepl-iplc-bgp-transit-explained/) 把协议与线路配对到最适合自己的位置。

## 十三、延伸说明：为什么不建议再花精力折腾 SSR 与旧版 VMess？

在不少几年前的老教程里，你还能频繁看到 ShadowsocksR（SSR）和传统 VMess+TCP/WS 的身影。如今之所以不再把它们列为主力对比对象，原因很现实：

- **SSR 早已停止维护多年**：不仅加密与混淆插件存在已知特征漏洞，主流新内核（包括新版 Mihomo 与 sing-box）也在逐步边缘化甚至移除对老旧 SSR 混淆的支持，继续依赖它只会让你的跨设备兼容性越来越差。
- **VMess 的历史使命已经基本完成**：VMess 在早期解决了多用户动态 ID 鉴权和基础加密问题，但它的协议头部开销、加解密冗余和 AEAD 迁移包袱都比 VLESS 更重。如今在需要 TLS 伪装的场景里，**VLESS + REALITY (Vision)** 与 **Trojan** 在性能和抗探测上都实现了全面超越；而如果不走 TLS、纯走专线，**Shadowsocks-2022** 又比 VMess 轻量得多。除非你手头有现成且稳定运行的旧订阅无需折腾，否则新部署或选机场时，把注意力集中在本文主讲的五大现代协议上即可。
