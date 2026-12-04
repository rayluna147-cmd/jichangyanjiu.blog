---
articleId: 'ART-016'
title: 'Clash 订阅格式与配置知识'
description: '拆解 Clash/Mihomo YAML 订阅配置文件的五大区块、HTTP 响应头流量信息原理、策略组类型、规则优先级与订阅链接安全规范。'
category: '客户端百科'
pillar: 'clients'
tags: ['Clash订阅', 'YAML配置', '规则分流', '策略组']
pubDate: '2026-12-04'
updatedDate: '2026-12-04'
featured: false
primaryKeyword: 'Clash订阅格式'
secondaryKeywords: ['Clash机场', 'Clash规则分流教程', '机场订阅链接是什么']
researchScope: 'Clash / Mihomo 配置文件结构与分流原理'
directAnswer: 'Clash/Mihomo 订阅本质上是一个返回 YAML 文本的 HTTPS 接口，核心由基础端口设置、DNS 配置、proxies（节点列表）、proxy-groups（策略组）和 rules（分流规则）五大区块组成。规则严格遵循「自上而下首次命中即生效」原则，最后以 MATCH 兜底；订阅链接等同于你的流量钥匙，切勿公开分享或上传至不明在线转换站。'
relatedSlugs: ['clash-verge-rev-encyclopedia', 'mihomo-core-deep-dive', 'tun-mode-vs-system-proxy']
reviewStatus: '编辑部复核通过'
evidence:
  - claim: 'Clash/Mihomo YAML 配置结构、subscription-userinfo 响应头与规则自上而下匹配机制'
    sourceLevel: 'A-官方资料'
    verificationStatus: '已核实'
    detail: '依据 MetaCubeX/mihomo 官方配置文档规范。'
references:
  - title: 'MetaCubeX / mihomo 配置文档'
    url: 'https://wiki.metacubex.one/config/'
    sourceType: 'official'
faq:
  - question: '为什么客户端里能看到我的剩余流量和到期时间？'
    answer: '这是客户端在拉取订阅链接时，读取了服务端返回的 HTTP 响应头 `subscription-userinfo`（包含 upload、download、total、expire 四个 UNIX/字节字段）。如果该响应头缺失或被缓存，客户端流量条就不会更新。'
---

## 一、机场订阅链接的本质：从 HTTP 请求到流量响应头

很多人每天都在 [Clash Verge Rev](/clients/clash-verge-rev/) 或其他基于 [Mihomo](/clients/mihomo/) 内核的客户端里点击“更新订阅”，却一直把那串长长的 `https://...` 链接当成黑盒。拆开来看，**Clash 订阅链接本质上就是一个普通的 HTTPS GET 接口**：当你点击更新时，客户端向这个 URL 发起一次 HTTP 请求，机场后端校验链接里附带的专属 Token 后，动态拼装并返回一份纯文本的 **YAML 配置文件**。

在这个看似简单的拉取过程里，有三个非常关键的底层机制，直接决定了为什么不同客户端导入同一条链接会看到不同的结果：

### 1. `User-Agent` 自适应下发机制
现代机场的订阅接口大多支持“单链接多客户端兼容”。客户端请求订阅链接时，会在 HTTP 请求头里带上自己的 `User-Agent`（例如 `clash-verge/v2.x`、`clash.meta`、`sing-box`、`Shadowrocket`）。机场后端识别到你是新版 Mihomo/Clash 内核，就会返回完整包含 `vless`、`hysteria2`、`anytls` 与规则集的 YAML 配置；如果你用浏览器直接点开这个链接，由于浏览器的 `User-Agent` 是 Chrome/Safari，后端往往只返回一串 Base64 编码的通用节点列表，甚至直接拒绝展示。这也是为什么“浏览器打不开订阅链接，但导入客户端却正常”或反过来“旧版客户端导入缺节点”的根本原因。

### 2. 客户端流量条与到期时间从何而来？
你之所以能在客户端卡片上直观看到“已用 45.2 GB / 总计 200 GB，到期时间 2026-12-31”，并不是写在 YAML 正文里的，而是机场服务器在返回 YAML 的同时，附带了几个约定的 **HTTP 响应头（Response Headers）**：

- `subscription-userinfo: upload=1073741824; download=21474836480; total=214748364800; expire=1798732800`
  其中 `upload`（已上传）、`download`（已下载）和 `total`（总流量）的单位全部是**字节（Byte）**，`expire` 则是标准 **UNIX 时间戳（秒）**。如果某家机场的套餐是“不限时按量包”，`expire` 字段通常会留空或填 `0`。
- `profile-update-interval: 24`
  告知客户端建议的自动更新间隔（单位为小时），避免客户端过于频繁地轮询打爆机场订阅接口。
- `content-disposition: attachment; filename*=UTF-8''...`
  定义导入客户端后默认显示的订阅卡片名称。
- `profile-web-page-url: https://...`
  提供客户端一键跳转机场官网或续费后台的快捷入口。

如果某天你发现客户端里的剩余流量卡着不动了，或者续费后到期时间没变，首先尝试手动刷新订阅；若刷新后依然不变，通常是机场前端套了 CDN 缓存了响应头，或者使用了未透传响应头的第三方中转订阅链接。

## 二、一份生产级 Clash / Mihomo YAML 完整注释范本

在逐块拆解之前，先看一份结构规范、可直接作为参考蓝本的现代 Mihomo（Clash.Meta）完整配置文件。你可以把它当作“解剖图”，对照后文逐项理解每个参数背后的工程意义：

```yaml
# ==================== 1. 基础运行与端口设置 ====================
mixed-port: 7897                  # 混合监听端口，同时接受 HTTP 与 SOCKS5 代理请求
allow-lan: false                  # 是否允许局域网其他设备连接本机代理端口
bind-address: "*"                 # 监听地址，allow-lan 为 true 时生效
mode: rule                        # 运行模式：rule（规则分流）/ global（全局）/ direct（直连）
log-level: warning                # 日志级别：silent / error / warning / info / debug
ipv6: false                       # 若本地宽带或节点不支持 IPv6，建议关闭避免解析超时
unified-delay: true               # 测速采用统一延迟算法，剔除握手差异，排序更真实
tcp-concurrent: true              # 开启 TCP 并发连接，同时向多个解析 IP 建连并取最快响应
find-process-mode: strict         # 进程匹配模式，用于支持 PROCESS-NAME 规则分流

# ==================== 2. 域名嗅探（Sniffer） ====================
sniffer:
  enable: true
  parse-pure-ip: true             # 对纯 IP 流量尝试嗅探 TLS SNI / HTTP Host 还原域名
  sniff:
    TLS:
      ports: [443, 8443]
    HTTP:
      ports: [80, 8080-8880]
      override-destination: true
  skip-domain:
    - "Mijia Cloud"               # 跳过部分对嗅探敏感的物联网或专用加密协议域名
    - "+.apple.com"

# ==================== 3. DNS 解析与防污染模块 ====================
dns:
  enable: true
  ipv6: false
  listen: 0.0.0.0:1053            # 本地 DNS 监听地址
  enhanced-mode: fake-ip          # 推荐使用 fake-ip，响应最快且彻底避免本地 DNS 泄露
  fake-ip-range: 198.18.0.1/16    # 虚拟 IP 段（RFC 2544 保留段，不与常规私网冲突）
  fake-ip-filter:                 # 以下域名必须返回真实 IP，不可分配 Fake-IP
    - "*.lan"
    - "*.local"
    - "time.*.com"
    - "ntp.*.com"
    - "+.msftconnecttest.com"     # 防止 Windows 系统误判“无 Internet 访问”
    - "+.msftncsi.com"
    - "localhost.ptlogin2.qq.com" # 防止 QQ/微信快捷登录异常
  default-nameserver:             # 仅用于解析下方 DoH/DoT 服务器的域名，必须填纯 IP！
    - 223.5.5.5
    - 119.29.29.29
  proxy-server-nameserver:        # 专门用于解析代理节点自身域名（如入口域名），走国内 DNS 更快
    - https://dns.alidns.com/dns-query
    - https://doh.pub/dns-query
  nameserver:                     # 默认 DNS（配合分流策略解析国内及常规域名）
    - https://dns.alidns.com/dns-query
    - https://doh.pub/dns-query
  fallback:                       # 海外加密 DNS，用于防污染解析非国内域名
    - https://dns.google/dns-query
    - https://cloudflare-dns.com/dns-query
  fallback-filter:
    geoip: true
    geoip-code: CN                # 若默认 DNS 返回国内 IP 则采信，否则采用 fallback 结果

# ==================== 4. 节点定义与外部节点集 ====================
proxies:
  - name: "HK-IEPL-01"
    type: ss
    server: hk-entry.example.com
    port: 10086
    cipher: 2022-blake3-aes-128-gcm
    password: "your-ss2022-password"
    udp: true
  - name: "US-Static-01"
    type: vless
    server: us-node.example.com
    port: 443
    uuid: "11111111-2222-3333-4444-555555555555"
    tls: true
    udp: true
    flow: xtls-rprx-vision
    servername: www.example.com
    client-fingerprint: chrome

# ==================== 5. 策略组（Proxy Groups） ====================
proxy-groups:
  - name: "PROXY"                 # 总代理出口，供大部分海外流量使用
    type: select
    proxies:
      - "AUTO-HK"
      - "FALLBACK-MAIN"
      - "HK-IEPL-01"
      - "US-Static-01"
      - "DIRECT"

  - name: "AI-Services"           # AI 服务专用组：强烈建议用 select 手动锁定静态落地！
    type: select
    proxies:
      - "US-Static-01"
      - "HK-IEPL-01"

  - name: "AUTO-HK"               # 自动测速组：适合日常网页浏览，不适合风控敏感账号
    type: url-test
    url: "https://www.gstatic.com/generate_204"
    interval: 300                 # 每 5 分钟测一次，切忌设成 10 秒疯狂刷接口
    tolerance: 50                 # 延迟差大于 50ms 才触发切换，防止节点反复横跳
    proxies:
      - "HK-IEPL-01"

  - name: "FALLBACK-MAIN"         # 故障转移组：平时死守第 1 个，挂了才切第 2 个
    type: fallback
    url: "https://www.gstatic.com/generate_204"
    interval: 180
    proxies:
      - "HK-IEPL-01"
      - "US-Static-01"

# ==================== 6. 分流规则（自上而下首次命中即生效） ====================
rules:
  # 第一梯队：局域网与私有地址段强制直连，防止内网 NAS/路由器失联
  - IP-CIDR,192.168.0.0/16,DIRECT,no-resolve
  - IP-CIDR,10.0.0.0/8,DIRECT,no-resolve
  - IP-CIDR,172.16.0.0/12,DIRECT,no-resolve
  - DOMAIN-SUFFIX,local,DIRECT

  # 第二梯队：精细业务分流（AI 工具、特定开发站点）
  - DOMAIN-SUFFIX,openai.com,AI-Services
  - DOMAIN-SUFFIX,chatgpt.com,AI-Services
  - DOMAIN-SUFFIX,anthropic.com,AI-Services
  - DOMAIN-SUFFIX,claude.ai,AI-Services
  - DOMAIN-SUFFIX,github.com,PROXY

  # 第三梯队：国内主流域名与国内 IP 直连
  - GEOSITE,cn,DIRECT
  - GEOIP,CN,DIRECT,no-resolve

  # 第四梯队：最终兜底规则（未命中以上任何规则的流量走 PROXY）
  - MATCH,PROXY
```

## 三、五大核心区块深度拆解（一）：基础运行与 DNS 防死循环

在所有配置文件的故障工单里，排在第一名的永远不是节点本身，而是 **DNS 模块写错了**。理解基础参数和 DNS 的运行逻辑，能帮你解决日常八成以上“开了代理反而打不开网页”的疑难杂症。

### 1. 基础参数里的实用开关
- **`mixed-port`**：老版 Clash 习惯分别写 `port`（HTTP）和 `socks-port`（SOCKS5），现代配置统一使用 `mixed-port: 7897`（或 `7890`），一个端口同时兼容 HTTP 和 SOCKS5 两种协议，在终端配置环境变量或给浏览器插件填代理地址时省心很多。
- **`unified-delay: true`**：早期测速只算 TCP 握手耗时，导致某些国内中转机因为入口离你很近而测出十几毫秒的“假低延迟”，实际背后跨境段早就堵死了。开启 `unified-delay` 后，内核会执行完整的端到端 HTTP 204 请求测速并剥离首次建连误差，排序结果更贴近真实打开网页的体感。
- **`tcp-concurrent: true`**：当一个目标域名同时解析出多个 IP（比如 CDN 节点），开启并发后内核会同时向多个 IP 发起连接，谁先握手成功就用谁，丢弃其余连接，对改善多线 CDN 访问体验帮助明显。

### 2. DNS 模块里的“四大 nameserver”分别管什么？

很多新手把 DNS 里的几个列表混为一谈，结果一开 [TUN 模式](/articles/tun-mode-vs-system-proxy/) 就彻底断网。务必把这四个字段的职责切分清楚：

1. **`default-nameserver`（引导 DNS）**：它**唯一的作用**是把你写在 `nameserver`、`fallback` 或 `proxy-server-nameserver` 里的加密 DNS 域名（比如 `dns.alidns.com`、`cloudflare-dns.com`）解析成 IP 地址。正因为它是“鸡生蛋的起点”，**这里面只能填纯 IP 地址（如 `223.5.5.5`、`119.29.29.29`）**。如果你在这里填了一个域名形式的 DoH，内核启动时解析 DoH 域名又需要找 DoH，瞬间形成死循环，整个网络直接瘫痪。
2. **`proxy-server-nameserver`（节点域名专用 DNS）**：你的机场节点地址通常是域名（如 `hk-entry.example.com`）。如果机场用了 GeoDNS（按你的省份给你分配最近的国内入口），就必须用**国内 DNS**（阿里/腾讯 DoH）来解析节点域名，才能拿到离你最近的入口 IP；如果错用了海外 DNS 去解析国内中转域名，拿到外省甚至绕路 IP，延迟会瞬间暴涨。
3. **`nameserver` 与 `fallback`（业务域名解析）**：当你访问普通网站时，内核会查询 `nameserver` 并结合 `fallback-filter` 或更现代的 `nameserver-policy`（按域名分流指定 DNS，例如 `geosite:cn` 走国内 DoH，其余走海外 DoH）返回干净无污染的解析结果。

### 3. `fake-ip` 与 `redir-host` 怎么选？

在 Mihomo/Clash 的 `enhanced-mode` 中，存在两种核心 DNS 工作模式：
- **`redir-host`**：你访问 `google.com` 时，内核必须先向远端 DNS 发一次完整查询拿到真实 IP，再把真实 IP 返回给你的浏览器，接着浏览器再去连这个 IP。缺点是每次访问新域名都要先等一轮 DNS 往返延迟，且如果本地规则配置不当，容易在本地触发 DNS 泄露。
- **`fake-ip`（现代客户端默认推荐）**：你访问 `google.com` 时，内核**根本不等远端 DNS 返回**，在 1 毫秒内直接从 `198.18.0.1/16` 这个保留段里分配一个虚拟 IP（比如 `198.18.0.15`）塞给浏览器，同时在内存里记下“198.18.0.15 = google.com”。浏览器立刻向这个虚拟 IP 发包，内核截获后直接把域名 `google.com` 交给海外节点，由海外节点在境外完成最终 DNS 解析。
  - **优点**：本地零 DNS 延迟、彻底杜绝海外域名本地 DNS 污染与泄露、海外 CDN 能精准匹配落地机房所在地区的最近节点。
  - **唯一注意**：像局域网设备（`*.lan`）、系统联网检测域名（`msftconnecttest.com`）、NTP 校时服务器以及某些反作弊/网银插件，如果拿到一个 `198.18.x.x` 假 IP 会报错，所以必须把它们写进 `fake-ip-filter` 白名单，让它们乖乖返回真实 IP。

## 四、五大核心区块深度拆解（二）：策略组与多机场聚合实战

很多用户导入订阅后，在客户端面板里看到五花八门的策略组——有的叫“自动选择”、有的叫“故障转移”、有的叫“负载均衡”，随手点了个“自动选择”挂在顶层，结果用了两天发现 Claude 账号被风控、或者看视频突然弹回登录页。选错策略组类型，是除了 DNS 之外第二大体验杀手。

### 1. 五类核心策略组的工作逻辑与使用禁忌

| 策略组类型 | 工作机制 | 最佳适用场景 | 严禁使用的场景 |
| :--- | :--- | :--- | :--- |
| **`select`（手动选择）** | 锁定你亲手选定的节点或子策略组，永不擅自切换 | AI 工具（Claude/ChatGPT/Cursor）、网银、PayPal、主力静态节点 | 无（最稳妥的基础类型） |
| **`url-test`（自动测速）** | 每隔 `interval` 秒向测速 URL 发请求，自动切到延迟最低节点 | 日常查资料、刷网页、看普通视频、备用机场池择优 | 对出口 IP 稳定性高度敏感的 AI 账号、游戏联机、远程 SSH |
| **`fallback`（故障转移）** | 严格按列表顺序死守第 1 个可用节点，只有第 1 个彻底断联才顺延到第 2 个 | 需要“高稳不乱跳 + 断线自动兜底”的主力专线组 | 希望根据延迟动态择优的场景 |
| **`load-balance`（负载均衡）** | 按 `consistent-hashing`（一致性哈希）或 `round-robin`（轮询）把并发请求分散到多个节点 | 多线程大文件下载、爬虫、无状态静态资源拉取 | 几乎所有需要登录态的网站与 App（轮询会瞬间触发异地登录风控） |
| **链式代理（`dialer-proxy`）** | 在节点参数中指定前置跳板节点，形成 `本地 → 机场专线 → 自建家宽/静态落地` 链路 | 追求顶级静态住宅 IP 解锁 [AI 工具](/articles/ai-tools-network-connectivity-study/) 或流媒体 | 普通日常浏览（会叠加两跳延迟与额外带宽成本） |

关于 `url-test` 有两个极易踩坑的参数：
- **`interval`（测速间隔）**：建议设为 `300` 到 `600` 秒（5–10 分钟）。千万不要改成 `15` 秒或 `30` 秒——客户端每隔十几秒就把订阅里四五十个节点全发一遍 HTTP 请求，不仅在手机上疯狂耗电，还可能被机场防火墙判定为异常探测流量而临时限流。
- **`tolerance`（延迟容差）**：比如设为 `50`（毫秒）。意思是当前正在使用的节点 A 延迟是 45ms，哪怕节点 B 这次测出来是 38ms，因为差距不到 50ms，内核也不会无脑切过去。加上合理的容差值，能彻底治好节点在两个相近延迟之间反复横跳引发的断流。

### 2. 用 `proxy-providers` 优雅聚合“主力专线 + 备用直连”

如果你按我们在 [IEPL 与 BGP 线路指南](/articles/iepl-iplc-bgp-transit-explained/) 里的建议，同时备了一家主力 IEPL 专线机场和一家低价备用直连机场，完全不需要每次断网时手动在客户端里来回切换整个 Profile 文件。利用 Mihomo 的 `proxy-providers`（外部节点集）功能，可以把多家机场的订阅自动拉取进同一份配置里，并通过正则 `filter` 自动按地区分组：

```yaml
proxy-providers:
  Main-IEPL:
    type: http
    url: "https://main-airport.example.com/sub?token=xxx"
    interval: 86400               # 每 24 小时自动刷新节点列表
    path: ./providers/main_iepl.yaml
    health-check:
      enable: true
      url: https://www.gstatic.com/generate_204
      interval: 300

  Backup-Direct:
    type: http
    url: "https://backup-airport.example.com/sub?token=yyy"
    interval: 86400
    path: ./providers/backup_direct.yaml
    health-check:
      enable: true
      url: https://www.gstatic.com/generate_204
      interval: 600

proxy-groups:
  - name: "MAIN-FAILOVER"
    type: fallback                # 平时只走主力专线，主力全挂自动切备用
    proxies:
      - "HK-Main"
      - "Backup-Pool"

  - name: "HK-Main"
    type: url-test
    use:
      - Main-IEPL
    filter: "(?i)香港|HK|Hong Kong"   # 正则筛选主力机场的香港节点
    tolerance: 50

  - name: "Backup-Pool"
    type: url-test
    use:
      - Backup-Direct
    tolerance: 80
```

这种架构把“规则配置”和“节点订阅”彻底解耦：不管哪家机场增减了节点，你的分流规则、AI 专属策略组、DNS 设置全都纹丝不动，真正实现了一套配置长期稳用。

## 五、五大核心区块深度拆解（三）：规则引擎、`no-resolve` 与 `mrs` 规则集

`rules` 区块是整个代理客户端的交通指挥官。它的执行逻辑只有一条死规矩：**自上而下逐行匹配，一旦命中某一条规则，立刻按该规则指定的策略（`DIRECT`、`REJECT` 或某个策略组名）放行，后面的所有规则全部不再检查。**

正因为是“首次命中即停止”，**规则的排列顺序决定了分流成败**。新手最常犯的低级错误，就是把 `MATCH,PROXY` 或 `GEOIP,CN,DIRECT` 写在了精细规则的上面，导致下面辛苦写的几十条自定义规则全部成了永远执行不到的死代码。标准的顺序应当遵循**“从最精确到最宽泛”**：
1. **私有局域网与防回环规则**（`192.168.0.0/16`、`10.0.0.0/8`、`*.local` → `DIRECT`）
2. **自定义精确域名 / 进程规则**（公司内网、屏蔽广告 `REJECT`、指定进程直连或代理）
3. **细分业务策略组规则**（AI 工具 → `AI-Services`、流媒体 → `Streaming`、GitHub/Telegram → `PROXY`）
4. **国内大类直连规则**（`GEOSITE,cn,DIRECT`、`GEOIP,CN,DIRECT,no-resolve`）
5. **最终兜底规则**（`MATCH,PROXY` 或白名单模式下的 `MATCH,DIRECT`）

### 1. 高频规则类型速查与避坑

- `DOMAIN,api.openai.com,AI-Services`：精确全匹配，仅命中 `api.openai.com`，不命中其他子域名。
- `DOMAIN-SUFFIX,openai.com,AI-Services`：后缀匹配，同时命中 `openai.com` 以及 `chat.openai.com`、`platform.openai.com` 等所有子域名，日常使用频率最高。
- `DOMAIN-KEYWORD,google,PROXY`：关键词模糊匹配，威力大但极易误伤（比如把包含关键字的无关国内域名也拉去走代理），非必要尽量用 `DOMAIN-SUFFIX` 替代。
- `PROCESS-NAME,Code.exe,PROXY`：按本地操作系统进程名强制分流（需开启 `find-process-mode`），非常适合用来单独让某个下载器（如 `qbittorrent.exe`、`aria2c`）强制 `DIRECT` 直连，防止 BT 流量瞬间把机场流量包吸干。
- `IP-CIDR,1.1.1.1/32,PROXY,no-resolve` 与 `GEOIP,CN,DIRECT,no-resolve`：基于目标 IP 网段或国家地理数据库进行分流。

### 2. 为什么 IP 类规则后面几乎一定要加上 `no-resolve`？

这是一个极其经典、却很少被讲透的底层细节。假设你的浏览器访问了一个海外域名 `example-overseas.com`，它没有命中前面任何一条 `DOMAIN` 规则，于是数据包一路往下走，撞上了这一行：
`- GEOIP,CN,DIRECT`（注意这里**没加** `no-resolve`）。

此时内核为了判断 `example-overseas.com` 到底是不是中国 IP，**被迫停下脚步，立刻在本地发起一次 DNS 查询去把它解析成真实 IP**！这会直接酿成两个后果：
1. **引发本地 DNS 泄露或污染**：如果本地 DNS 恰好被运营商抢答了一个污染 IP，或者解析出海外慢速节点，本来该交给海外落地机房去解析的域名，全在本地暴露了。
2. **大幅拖慢网页首屏打开速度**：每一次访问未在域名白名单里的新海外网站，都平白多出一次本地同步 DNS 解析等待，原本 `fake-ip` 模式带来的零延迟优势荡然无存。

一旦你在后面加上 `,no-resolve`（即 `- GEOIP,CN,DIRECT,no-resolve`）：
- 如果进来的连接本来就是一个**纯 IP 请求**（例如 Telegram 客户端直接连 `149.154.167.50`），规则照常生效，直接拿这个 IP 去查 GEOIP 库；
- 如果进来的连接是一个**域名请求**，内核看到 `no-resolve` 后会**直接跳过这条 IP 规则**，绝不触发本地 DNS 解析，让它顺畅落到最底部的 `MATCH,PROXY`，把域名原封不动送给海外节点去解析！

牢记这条工程守则：**绝大多数放在中后段的 `IP-CIDR`、`IP-CIDR6` 与 `GEOIP` 规则，都应该加上 `no-resolve`**（只有极少数明确希望把某些国内域名通过解析真实 IP 识别归类的特殊场景才省略它）。

### 3. `rule-providers` 与 Mihomo 新版 `mrs` 二进制规则集

早年一份精细的分流配置动辄在 `rules:` 下面直接塞进两三万行域名规则，导致配置文件体积膨胀到好几 MB，软路由加载一次配置要卡十几秒，内存占用飙升。

现代 [Mihomo](/clients/mihomo/) 内核主推 **`rule-providers`（外部规则集）**，并且引入了专门优化的 **`format: mrs`（Mihomo Rule Set 二进制编译格式）**。相比传统的纯文本 `yaml` / `text` 规则集，`mrs` 规则集在构建时就已经把数万条域名/IP 前缀树（Trie）压缩为极小的二进制索引文件，加载速度提升一个数量级，内存占用往往只有纯文本规则的几分之一，非常适合内存吃紧的路由器、手机与长期挂机的桌面客户端：

```yaml
rule-providers:
  openai_domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://example-rules.cdn/geo/geosite/openai.mrs"
    path: ./ruleset/openai.mrs
    interval: 86400

rules:
  - RULE-SET,openai_domain,AI-Services
```

## 六、域名嗅探（`sniffer`）与高频真实场景分流实战

配置好规则和 DNS 之后，很多进阶用户还是会碰到一个怪现象：明明在 `rules` 里把 `openai.com` 和 `claude.ai` 写进了 `AI-Services` 策略组，但在客户端的“连接日志（Connections）”里一看，某些桌面软件或命令行工具发出的请求竟然显示的是纯 IP 地址，直接绕过了域名规则掉进 `GEOIP` 或 `MATCH` 里。

### 1. 为什么会出现“绕过域名规则的纯 IP 请求”？
常见原因有两个：第一，你的浏览器或客户端（如 Chrome 安全 DNS、部分移动端 App）自己开启了内置的 **DoH（DNS over HTTPS）**，它绕过了本地代理内核的 DNS 模块，自己偷偷把域名解析成了真实 IP，再直接拿这个 IP 发起连接；第二，在 [TUN 模式](/articles/tun-mode-vs-system-proxy/) 下，应用层通过系统套接字直接连接缓存好的 IP 地址，内核在三层虚拟网卡收到的只是一个发往某 IP 的 IP 包，根本看不到原本的域名。

### 2. `sniffer` 如何把域名“抓回来”？
开启我们在第二节范本中配置的 `sniffer`（域名嗅探）模块后，当 Mihomo 内核拦截到发往 443 端口的纯 IP 数据包时，会快速检查该连接首个 TLS `ClientHello` 明文扩展里的 **SNI（Server Name Indication）** 字段（以及 80 端口上的 HTTP `Host` 请求头）。只要提取出了真实的域名，内核就会立刻用还原出来的域名重新走一遍 `rules` 分流引擎，精准命中你写好的 `DOMAIN-SUFFIX` 规则。

唯一要注意的是，部分非标准加密协议、物联网设备（如米家云）或某些金融/银行 App 的私有 TLS 握手可能会对嗅探重放敏感，把它们加入 `skip-domain` 即可相安无事。

### 3. 三类日常高频分流实务原则
- **AI 工具与开发者平台（OpenAI / Claude / Cursor / GitHub）**：必须为 AI 服务建立独立的 `select` 手动策略组，绑定**纯净度高、支持该地区的静态落地节点**（如美国、日本、新加坡优质落地），绝不要和日常刷视频的 `url-test` 自动测速组混在一起。更多风控避坑细节可延伸阅读 [AI 工具网络连通性与防封研究](/articles/ai-tools-network-connectivity-study/)。
- **流媒体（Netflix / Disney+ / YouTube）**：不同节点的流媒体原生解锁能力天差地别（详见 [流媒体解锁兼容性研究](/articles/streaming-unlock-compatibility-study/)），建议单独设立 `Streaming` 策略组手动指向解锁稳定的香港、台湾、新加坡或日本节点；而 YouTube 本身几乎不挑地区，走主力高速节点即可。
- **微软与苹果服务（Apple / Microsoft / OneDrive / iCloud）**：微软与苹果在国内都部署了大量高速 CDN 节点（例如 App Store 下载、iCloud 照片同步、Windows Update）。如果把所有 `apple.com` 或 `microsoft.com` 统统塞进代理，不仅白白烧光昂贵的机场流量，下载速度反而可能不如国内 CDN 直连。合理做法是利用成熟的 `geosite:apple-cn`、`geosite:microsoft@cn` 让国内 CDN 资源直连，仅将账号登录、Bing/Copilot、Apple Intelligence 等特定子域指向代理。

## 七、覆写机制（Override / Script）：千万不要直接手改机场原始订阅

不少新手刚学会看懂 YAML，兴冲冲地在客户端里右键打开机场订阅源文件，手动往里面加了二十条公司内网直连规则、改了 DNS、建了 AI 策略组。结果第二天一点“更新订阅”，机场服务器下发的新 YAML 把本地文件全量覆盖，辛辛苦苦改了半小时的配置瞬间灰飞烟灭。

在现代客户端（例如 [Clash Verge Rev](/clients/clash-verge-rev/)，详见 [Clash Verge Rev 完整知识百科](/articles/clash-verge-rev-encyclopedia/)）里，正确的工程实践永远是**保持机场原始订阅只读，通过“全局扩展配置（Merge YAML）”或“扩展脚本（JavaScript Script）”在运行时无损注入自定义修改**。

例如，在 Clash Verge Rev 中新建一个全局扩展脚本（Script），只写十几行 JavaScript，就可以在每次更新订阅后自动把你的公司内网、下载器和特定 AI 域名插到规则最顶端，完全不怕订阅刷新覆盖：

```javascript
function main(config) {
  // 自定义前置规则（优先级最高，插在原有 rules 最前面）
  const customRules = [
    "PROCESS-NAME,qbittorrent.exe,DIRECT",
    "DOMAIN-SUFFIX,corp-intranet.local,DIRECT",
    "IP-CIDR,192.168.0.0/16,DIRECT,no-resolve",
    "DOMAIN-SUFFIX,claude.ai,PROXY",
    "DOMAIN-SUFFIX,anthropic.com,PROXY"
  ];

  // 将自定义规则前置合并到原始订阅规则中
  config.rules = [...customRules, ...(config.rules || [])];

  // 强制开启统一延迟与 TCP 并发
  config["unified-delay"] = true;
  config["tcp-concurrent"] = true;

  return config;
}
```

使用覆写脚本的好处非常明显：无论你换了哪家机场、不管机场每周更新多少次节点列表，你的个人分流习惯、隐私防泄露配置和内网白名单都能 100% 自动继承。如果你平时还同时使用 `sing-box` 生态客户端，也可以对照阅读 [sing-box 全景百科](/articles/sing-box-encyclopedia/) 了解 JSON 配置与路由规则集的异同。

## 八、订阅链接安全守则与高频配置报错速查表

### 1. 订阅链接安全与防泄漏三条红线
1. **订阅 URL 就是你的流量私钥**：机场订阅链接里包含的 `token` 字符串本质上等同于“免密登录凭证”。任何人只要拿到你截图里露出的完整订阅链接，就能直接导入自己的客户端白嫖你的套餐流量，甚至因多人多设备同时高并发连接触发机场的审计封号。在论坛求助、群聊发日志或分享截图时，务必对订阅 URL、节点密码、UUID 与公钥做彻底打码。
2. **慎用陌生第三方在线订阅转换站**：很多用户想把机场提供的通用链接转换成 Clash 或 sing-box 格式，随手在搜索引擎里点开一个陌生的“免费在线订阅转换网站”，把自己的付费订阅贴进去。请记住：**在线转换后端必须先拉取并解密你的全部节点与流量凭证，再重新打包给你**。恶意站长完全可以在后台悄悄记录你提交的订阅链接，收集起来倒卖或蹭流量。如果确有转换需求，优先直接使用客户端内置支持、机场官网自带转换接口，或者在本地/个人服务器上部署开源转换后端。
3. **怀疑泄露立刻重置订阅**：主流机场用户后台都提供「重置订阅链接 / Reset Subscription」按钮。一旦怀疑链接曾在群聊泄露或误贴到公开仓库，立刻点击重置——旧链接会在瞬间失效，你只需把生成的新链接重新导入自己名下的设备即可。

### 2. 高频 YAML 配置报错排查速查表

当你手动编写配置、写覆写脚本或导入第三方订阅遇到报错时，按下面五条逐一核对，几乎能秒杀所有语法与逻辑故障：

| 常见故障现象 | 最可能的根因 | 修复办法 |
| :--- | :--- | :--- |
| 导入提示 `yaml: line XX: found character that cannot start any token` | 在 YAML 缩进中混入了 **Tab 制表符**，或冒号 `:` 后面漏打了空格，或中文引号代替了英文引号 | YAML 严格只认**空格缩进**（推荐 2 空格），且键值对冒号后必须保留一个英文空格；使用 VS Code 配合 YAML 插件一键检错 |
| 启动内核报错 `proxy group [XXX] not found` | `rules` 里的某条规则指向了一个策略组名称（如 `AI-Services`），但 `proxy-groups` 里没定义这个名字，或大小写/Emoji 差了一个字符 | 逐字核对 `rules` 第三列与 `proxy-groups` 中 `name` 字段的精确一致性 |
| 规则明明写了 `DIRECT`，结果流量还是走了海外代理 | 规则顺序写反（上方已有更宽泛的规则先命中），或者浏览器开启了内置 DoH 绕过了域名匹配 | 把精确规则移到 `rules` 顶部；开启 `sniffer` 域名嗅探并关闭浏览器自带安全 DNS |
| 节点全部显示延迟超时，且国内网站也打不开 | `dns.default-nameserver` 里填了域名形式的 DoH 形成启动死循环，或本地系统时间偏差过大 | 把 `default-nameserver` 改为纯 IP（如 `223.5.5.5`、`119.29.29.29`）；检查并同步操作系统时间 |
| 客户端更新订阅一直报 `timeout` 或 `EOF` | 订阅域名在当前本地宽带下被干扰，或上一次代理异常退出残留了失效的系统代理端口 | 在客户端设置中勾选“通过代理更新订阅”或临时关闭系统代理后重试；若订阅主域名失效，前往机场官网获取最新防屏蔽备用订阅域名 |

掌握了 YAML 的五大核心区块、DNS 防死循环架构、`no-resolve` 机制与覆写脚本，你就彻底告别了“换个配置就抓瞎”的阶段。下一步如果你想搞清楚如何让电脑里的终端命令行、Git、Cursor 和游戏也无缝吃上这套精细分流规则，建议继续阅读配套实操指南：[TUN 模式与系统代理的区别](/articles/tun-mode-vs-system-proxy/)。

## 九、白名单模式与黑名单模式：分流哲学的底层取舍

仔细观察一份完整配置文件的最底行 `MATCH`，你会发现全网流传的 Clash 规则模板其实分成两大阵营：**白名单模式（以 `MATCH,PROXY` 兜底）**与**黑名单模式（以 `MATCH,DIRECT` 兜底）**。理解这两种思路的取舍，比盲目抄别人的长规则集重要得多。

### 1. 白名单模式（`GEOSITE,cn,DIRECT` + `MATCH,PROXY`）
白名单模式的逻辑是：**明确列出所有国内主流网站、国内 CDN 与中国大陆 IP 段走 `DIRECT` 直连，除此之外的一切未知域名和海外站点统统交给 `PROXY` 代理。**

- **核心优势**：极其省心、零漏网之鱼。互联网每天都在诞生无数新的海外 AI 工具、开发者文档站、开源镜像源、独立博客与 SaaS 接口，黑名单规则库永远不可能第一时间把它们全部收录。在白名单模式下，无论你访问多冷门的海外小众网站，第一次就能秒开，完全不需要手动排查“为什么这个站打不开、是不是漏在代理列表外面了”。
- **潜在代价**：如果某个国内新兴小网站尚未被 `geosite:cn` 收录，或者它把静态资源托管在海外云服务商上，它的流量可能会被默认送去走代理，多绕一圈并消耗少量套餐流量。不过只要你的机场是低延迟深港/沪日专线，且 `GEOIP,CN,DIRECT,no-resolve` 兜住了国内纯 IP，这种轻微绕行的体感几乎微不可察。

### 2. 黑名单模式（海外代理规则集 + `MATCH,DIRECT`）
黑名单模式的逻辑恰好相反：**只把明确列在代理清单里的海外网站（如 Google、GitHub、OpenAI、YouTube、Twitter 等）送进 `PROXY`，其余所有未命中的域名默认全部 `DIRECT` 直连。**

- **核心优势**：国内任何小众政务网、校园内部系统、本地网银、冷门视频站与游戏更新服务器绝对不会误走代理，最大限度节省机场月度流量包。
- **核心痛点**：**极易出现“网页半加载”或“API 静默失败”**。现代海外网站几乎全部高度依赖几十个第三方静态资源域名、验证码域名（如 Cloudflare Turnstile、hCaptcha）、字体库与鉴权接口。哪怕主域名进了黑名单，只要其中一个冷门子域或第三方 CDN 域名没被收录，网页就会在直连状态下一直转圈甚至直接报错。对于开发者、科研人员和重度 AI 用户来说，白名单模式（`MATCH,PROXY`）几乎永远是更高效、更少折腾的默认选择。

## 十、进阶 DNS 精细分流：`nameserver-policy` 与双栈 IPv6 排雷

在第二节的经典范本里，我们展示了广泛兼容的 `nameserver` + `fallback` 组合。但这种老式写法有一个细微的效率与隐私瑕疵：当你访问一个未命中规则的海外域名时，内核会同时向国内 `nameserver` 和海外 `fallback` 并发请求，然后再根据 `fallback-filter` 丢弃国内返回的污染结果——这意味着**你访问过的海外域名其实还是向国内 DNS 服务器查询过一次**。

在现代 [Mihomo](/clients/mihomo/) 内核中，更优雅、更干净的工程写法是启用 **`respect-rules: true`** 并搭配 **`nameserver-policy`（按域名策略分流 DNS）**：

- **核心思路**：把 `nameserver`（默认 DNS）直接设为通过代理出口发出的海外加密 DNS（如 Google DoH / Cloudflare DoH），同时在 `nameserver-policy` 里明确指定 `geosite:cn` 和 `geosite:private` 走国内阿里/腾讯 DoH（且直连查询）。
- **带来的质变**：国内域名只问国内 DNS，精准拿到你本地省网最近的国内 CDN 节点；海外域名只通过代理隧道去问海外 DNS，**连一次明文或加密查询都不会发给国内 DNS 服务器**，既彻底封死了 DNS 泄露路径，又省去了冗余并发查询。

另一个在实际使用中频繁引发“网页间歇性卡死十几秒才加载”的隐形元凶是 **IPv6 配置失衡**。目前国内家庭宽带大多已经默认下发了原生 IPv6 地址，但不少中转机场的入口机房或海外落地节点并没有完整打通 IPv6 路由。如果你在配置里盲目把顶层的 `ipv6: true` 和 `dns.ipv6: true` 打开，浏览器在访问支持双栈的海外网站时会拿到 AAAA（IPv6）记录并优先尝试 IPv6 建连；如果代理节点本身不支持 IPv6 转发，这条连接就会一直卡到超时，才触发浏览器的 Happy Eyeballs 机制降级回 IPv4。因此，**除非你明确验证过本地宽带、入口机房与海外落地节点三段全部支持原生 IPv6，否则在配置文件中统一保持 `ipv6: false` 往往能瞬间治好莫名其妙的网页白屏等待**。

## 十一、链式代理（`dialer-proxy`）实战：把“专线速度”与“干净落地”合二为一

很多重度用户在 [AI 工具连通性研究](/articles/ai-tools-network-connectivity-study/) 或高风控海外业务中都会面临一个两难困境：机场的深港/沪日 IEPL 专线速度极快、晚高峰零丢包，但因为几百人共用同一个机房落地 IP，经常触发 Cloudflare 验证盾、OpenAI 降智甚至 Claude 封号；反过来，自己花钱买的海外静态住宅 IP 或小众纯净原生 VPS 极其干净，但国内公网直连晚高峰丢包到根本打不开页面。

Mihomo 内核提供的 **`dialer-proxy`（前置代理 / 链式代理）** 字段，正好完美解决了这个矛盾。你可以让流量先走机场的 IEPL 专线高速出国，再从专线出口直接跳转到你自己的纯净静态落地 VPS，最终由纯净落地 IP 访问目标网站：

- **数据路径**：`你的电脑 → 机场深港 IEPL 专线节点（解决跨境拥堵） → 你的纯净静态美国/日本落地机（解决 IP 风控） → Claude / ChatGPT / 目标网站`。
- **为什么用 `dialer-proxy` 而不用老旧的 `relay` 策略组？** 早期 Clash 曾提供 `type: relay` 策略组实现链式转发，但在现代 Mihomo 内核中，`relay` 已被明确标记为弃用（Deprecated），不仅对新协议（如 Hysteria2、VLESS Reality）和 UDP 转发支持不佳，还会破坏策略组嵌套灵活性。直接在落地节点的 `proxies` 定义里加一行 `dialer-proxy: "HK-IEPL-Group"`（甚至可以直接指向一个 `fallback` 故障转移策略组），就能让前置专线自动容灾，而最终呈现给目标网站的出口 IP 永远纹丝不动！
- **链式代理的两个排雷点**：第一，前置代理和落地机之间同样存在物理延迟叠加，尽量选择地理位置顺路的组合（例如“深港专线 → 新加坡/台湾纯净落地”或“沪日专线 → 日本/美西纯净落地”），避免“香港 → 欧洲 → 美国”这种绕地球一圈的荒唐链路；第二，如果你的纯净落地机跑的是基于 UDP 的协议，务必确保前置机场节点开启了 `udp: true` 且真实支持 UDP 转发，否则链式隧道会直接卡死在握手阶段，此时把落地机协议换为 TCP（如 Shadowsocks-2022 或 VLESS Reality）是最稳妥的解法。

## 十二、日常维护：清理“垃圾信息节点”与善用“连接日志”排障

许多机场为了在客户端里提醒用户剩余流量、套餐到期日或最新官网地址，会在订阅的 `proxies` 列表顶部塞进三四条根本连不上的“假节点”（例如命名为 `剩余流量：128GB`、`套餐到期：2026-12-31`、`防失联官网：xxx`）。如果你用 `proxy-providers` 聚合订阅或者自己写自动测速组，**务必通过正则过滤把这些信息节点剔除干净**（在 `proxy-groups` 或 `proxy-providers` 中配置 `exclude-filter: "剩余流量|套餐到期|官网|失联|重置|过滤|通知"`），否则它们不仅会污染你的节点列表，还会白白拖慢测速轮询与故障转移判断。

最后分享一个老手最常用的 30 秒万能排障利器——客户端左侧栏里的 **“连接（Connections）”实时监控面板**。每当你遇到“某个软件打不开”、“明明配置了直连怎么还在烧机场流量”、“为什么这个 AI 插件报错地区不支持”时，不要靠猜：打开连接面板，在顶部搜索框输入目标域名或进程名（比如 `cursor`、`openai`、`steam`），立刻就能清清楚楚看到四条铁证：
1. **目标地址（Host）**：它发出的到底是域名请求还是纯 IP 请求（用来判断是否需要开启 `sniffer`）；
2. **命中规则（Rule）**：它到底被 `rules` 里的哪一行截胡了（一眼揪出规则顺序写反的问题）；
3. **最终链路（Chains）**：它实际走了 `DIRECT`、还是 `AI-Services → US-Static-01`；
4. **上下行实时流量（Upload / Download）**：一眼抓出在后台偷偷吃光你几十 GB 套餐流量的罪魁祸首进程（比如忘了设直连的网盘同步、Windows 更新或下载器）。

把这四栏看明白，任何复杂的分流异常在你面前都将完全透明。

## 十三、跨内核视野：Clash YAML 与 sing-box 配置的核心映射及多端同步实践

如今不少进阶用户手里往往同时拥有 Windows 办公电脑、macOS 笔记本、iPhone 手机、Android 备用机甚至家里的 OpenWrt 软路由。当你同时接触 [Mihomo](/clients/mihomo/)（YAML 配置生态）与 [sing-box](/clients/sing-box/)（JSON 配置生态）时，其实完全不必把两者当成两套互不相干的体系来死记硬背——它们在底层数据模型上几乎是一一对应的：

- **节点定义**：Clash YAML 里的 `proxies` 列表，在 sing-box JSON 里统一抽象为 `outbounds`（出站）数组；不仅普通代理节点是出站，`DIRECT`（`direct`）、`REJECT`（`block`）以及策略组（`selector`、`urltest`）同样作为 `outbounds` 中的独立对象存在。
- **规则引擎**：Clash 的 `rules` 列表对应 sing-box 的 `route.rules`，同样严格遵守“自上而下首次命中即生效”的原则；Clash 常用的 `rule-providers`（`.mrs` 二进制格式）则对应 sing-box 的 `route.rule_set`（`.srs` 二进制编译格式），两者在极低内存占用和前缀树高速查询上的设计哲学如出一辙。
- **DNS 与嗅探**：Clash 把 `dns` 与 `sniffer` 作为两个独立顶层区块；sing-box 则把 DNS 分流规则放在 `dns.rules` 中，把域名嗅探集成进 `route.rules` 的动作字段里，控制粒度甚至更细。

至于多设备如何维护同一套分流习惯、避免每次加一条公司内网域名或新 AI 工具域名都要在五台设备上重复改五遍，最干净的做法是**“订阅与规则分离 + 私有托管”**：
1. 绝不要把包含真实机场 Token 的完整配置文件上传到任何公开的 GitHub 仓库或公开图床（搜索引擎和自动化爬虫几分钟内就能扫走你的订阅凭证）。
2. 把你精心打磨好的公共规则覆写模板（不含任何节点密码与订阅链接）存放在个人私有仓库或加密云笔记里；在桌面端通过 [Clash Verge Rev](/clients/clash-verge-rev/) 的全局扩展脚本直接引用，在移动端（如支持覆写或外部规则集的客户端）指向同一份私有规则集清单。这样一来，无论以后更换机场、升级内核还是换新电脑，只需导入新的机场订阅链接并套上这份模板，三分钟就能还原出完全一致、顺手且安全的分流环境。
