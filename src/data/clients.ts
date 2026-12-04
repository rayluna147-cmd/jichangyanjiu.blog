export interface ClientRecord {
  id: string;
  slug: string;
  name: string;
  type: '客户端 (GUI)' | '代理内核 (Core)';
  platforms: string[];
  positioning: string;
  core_relation: string;
  config_formats: string[];
  protocols: string[];
  highlights: string[];
  installation_notes: string;
  usage_notes: string;
  common_issues: { issue: string; solution: string }[];
  troubleshooting_steps: string[];
  release_notes_summary: string;
  official_repo: string;
  related_article_slugs: string[];
  last_verified: string;
}

export const CLIENTS: ClientRecord[] = [
  {
    id: 'CL-001',
    slug: 'clash-verge-rev',
    name: 'Clash Verge Rev',
    type: '客户端 (GUI)',
    platforms: ['Windows', 'macOS', 'Linux'],
    positioning: '基于 Tauri（Rust）构建的跨平台开源桌面代理客户端，是原 Clash Verge 的社区持续维护继任版本。',
    core_relation: '默认内置并驱动 Mihomo（原 Clash.Meta）内核，支持在设置中切换内核版本或 Alpha 构建。',
    config_formats: ['Clash YAML', 'Mihomo YAML (Meta 扩展字段)'],
    protocols: ['Shadowsocks', 'VMess', 'VLESS (Reality)', 'Trojan', 'Hysteria2', 'TUIC', 'WireGuard', 'AnyTLS (随 Mihomo 新版)'],
    highlights: [
      '采用 Tauri 架构，相比早期 Electron 客户端内存占用显著更低',
      '原生支持 TUN 模式（虚拟网卡接管）、系统代理与服务模式（Service Mode）',
      '内置 Profiles Merge 与 JavaScript 脚本覆写，适合自定义规则分流',
      '提供清晰的连接监控、流量统计、规则命中查询与延迟测试',
    ],
    installation_notes:
      '从 GitHub 官方 Releases 获取对应系统架构安装包（Windows x64/arm64、macOS Apple Silicon/Intel、Linux AppImage/deb/rpm）。Windows 开启 TUN 模式前需安装内置 Service Mode 服务。',
    usage_notes:
      '导入订阅链接后在「代理」页选择策略组与节点，日常网页浏览开启「系统代理」即可；需要接管终端、游戏或非代理感知应用时开启「TUN 模式」。',
    common_issues: [
      { issue: '开启 TUN 模式后无法联网或提示权限不足', solution: '在设置中先安装并启动 Service Mode，随后重新开启 TUN 模式并检查系统防火墙放行。' },
      { issue: '订阅更新提示解析失败', solution: '确认订阅链接是否为 Clash/Mihomo 格式，检查是否误开启全局代理导致订阅域名无法直连拉取。' },
    ],
    troubleshooting_steps: [
      '查看「日志」面板，将日志级别调整为 Info 或 Debug 观察具体报错',
      '在「连接」页检查目标域名命中的规则类型（DIRECT / PROXY / REJECT）',
      '核对系统时间是否与网络时间同步（误差超过 90 秒会导致 VMess/TLS 握手失败）',
    ],
    release_notes_summary: '持续跟进 Mihomo 内核升级、Tauri v2 性能优化与 TUN/DNS 覆写体验改进。',
    official_repo: 'https://github.com/clash-verge-rev/clash-verge-rev',
    related_article_slugs: ['clash-verge-rev-encyclopedia', 'clash-subscription-config-guide', 'tun-mode-vs-system-proxy'],
    last_verified: '2026-12-04',
  },
  {
    id: 'CL-002',
    slug: 'mihomo',
    name: 'Mihomo',
    type: '代理内核 (Core)',
    platforms: ['Windows', 'macOS', 'Linux', 'Android (通过 GUI)', 'OpenWrt'],
    positioning: '原 Clash.Meta 开源代理内核（Go 语言编写），目前中文代理生态中最主流的规则分流内核之一。',
    core_relation: '作为底层代理引擎被 Clash Verge Rev、FlClash、Clash Nyanpasu、OpenClash、ClashMetaForAndroid 等客户端调用。',
    config_formats: ['Clash YAML', 'Mihomo YAML (rule-providers / proxy-providers / sub-rules)'],
    protocols: ['Shadowsocks', 'ShadowsocksR', 'VMess', 'VLESS (XTLS-Vision / Reality)', 'Trojan', 'Hysteria', 'Hysteria2', 'TUIC v5', 'WireGuard', 'SSH', 'AnyTLS'],
    highlights: [
      '兼容经典 Clash YAML 语法，同时扩展支持 VLESS Reality、Hysteria2、TUIC 等现代协议',
      '强大的规则引擎：支持 RULE-SET（MRS 二进制规则集）、GEOSITE、GEOIP、进程名与嗅探（Sniffer）分流',
      '内置 Fake-IP 与 Redir-Host 两种 DNS 模式，显著降低 DNS 污染与解析延迟',
      '提供 RESTful API 与 WebSocket 接口，便于各类第三方仪表板（Metacubexd / Yacd）管理',
    ],
    installation_notes:
      '普通用户无需单独安装内核，直接使用内置 Mihomo 的 GUI 客户端即可；服务器或软路由用户可从 MetaCubeX/mihomo Releases 获取对应 CPU 指令集（如 amd64-v3 / arm64）二进制文件。',
    usage_notes:
      '通过 `-d` 指定配置目录、`-f` 指定 YAML 配置文件运行。建议配合 MRS 格式规则集以降低内存占用并提升启动速度。',
    common_issues: [
      { issue: '旧版 Clash 配置在新版 Mihomo 下报字段警告', solution: '参考官方文档迁移 `dns.enhanced-mode`、`sniffer` 与 `rule-providers` 语法。' },
      { issue: 'Fake-IP 模式下部分内网域名无法访问', solution: '将内网域名或后缀加入 `dns.fake-ip-filter` 白名单列表。' },
    ],
    troubleshooting_steps: [
      '执行 `mihomo -t -f config.yaml` 验证配置文件语法是否正确',
      '排查 `nameserver` 与 `default-nameserver` 是否出现循环解析',
      '使用嗅探（sniffer）排查仅发送 IP 而不发送域名的客户端分流异常',
    ],
    release_notes_summary: '持续迭代协议支持（含 AnyTLS 等新协议适配）、MRS 规则集与 DNS/TUN 稳定性优化。',
    official_repo: 'https://github.com/MetaCubeX/mihomo',
    related_article_slugs: ['mihomo-core-deep-dive', 'clash-verge-rev-encyclopedia', 'clash-subscription-config-guide'],
    last_verified: '2026-12-04',
  },
  {
    id: 'CL-003',
    slug: 'sing-box',
    name: 'sing-box',
    type: '代理内核 (Core)',
    platforms: ['Windows', 'macOS', 'Linux', 'iOS (SFI)', 'Android (SFA)', 'Apple TV (SFT)'],
    positioning: '新一代通用代理平台与全栈网络内核（Go 语言编写），以统一架构、低内存占用与强规范 JSON 配置著称。',
    core_relation: '既是独立运行的底层内核，也提供官方图形端（SFI/SFA/SFM），并被 Hiddify、NekoBox、v2rayN、Shadowrocket（部分特性参考）及路由器插件广泛集成。',
    config_formats: ['sing-box JSON', 'SRS 二进制规则集 (.srs)'],
    protocols: ['Shadowsocks', 'VMess', 'VLESS (Reality)', 'Trojan', 'Hysteria', 'Hysteria2', 'TUIC', 'ShadowTLS', 'WireGuard', 'NaiveProxy', 'AnyTLS'],
    highlights: [
      '架构高度模块化，单一核心同时充当客户端与服务端',
      '原生支持 iOS/macOS/Android/tvOS 官方客户端，生态一致性强',
      '采用 `.srs` 二进制规则集替代庞大的 GeoIP/GeoSite 数据库，在移动设备上内存占用极低',
      '对 QUIC/UDP 协议（Hysteria2 / TUIC）与 TUN 栈（gVisor / System / Mixed）支持成熟',
    ],
    installation_notes:
      '桌面与服务器可通过包管理器（Homebrew/Scoop/APT）或 GitHub Releases 安装；iOS 用户可在非中国大陆区 App Store 获取官方 sing-box (SFI)。',
    usage_notes:
      'sing-box 使用严格校验的 JSON 配置，不支持直接读取 Clash YAML 订阅，需使用服务商提供的 sing-box 专用订阅或借助在线/本地转换工具生成。',
    common_issues: [
      { issue: '升级大版本后旧配置报错（如 deprecated 字段移除）', solution: 'sing-box 对废弃语法清理较严格，升级前需查阅官方 Migration 文档更新 `route.rule_set` 或 DNS 语法。' },
      { issue: '直接粘贴 Clash 订阅链接提示无法解析', solution: '确认订阅是否输出 sing-box JSON，或通过支持 sing-box 输出的订阅转换模板处理。' },
    ],
    troubleshooting_steps: [
      '运行 `sing-box check -c config.json` 检查 JSON 结构与版本兼容性',
      '检查 `route.auto_detect_interface`（Linux/桌面）与 `tun.stack` 配置',
      '确认 `.srs` 规则集远程下载链接可达',
    ],
    release_notes_summary: '持续推进规则集体系、Tailscale/WireGuard 端点化重构与多平台官方客户端更新。',
    official_repo: 'https://github.com/SagerNet/sing-box',
    related_article_slugs: ['sing-box-encyclopedia', 'protocols-ss-trojan-vless-comparison'],
    last_verified: '2026-12-04',
  },
  {
    id: 'CL-004',
    slug: 'xray-core',
    name: 'Xray-core',
    type: '代理内核 (Core)',
    platforms: ['Windows', 'macOS', 'Linux', 'Android (通过 GUI)', 'iOS (通过 GUI)'],
    positioning: '源自 V2Ray 生态的高性能开源代理内核，是 VLESS 协议与 XTLS-Vision / REALITY 技术的发源与参考实现。',
    core_relation: '作为底层核心被 v2rayN、v2rayNG、Invisible Man、Shadowrocket（协议兼容）等客户端广泛调用。',
    config_formats: ['Xray JSON (兼容 V2Ray JSON 结构)'],
    protocols: ['VLESS (XTLS-Vision / REALITY)', 'VMess', 'Trojan', 'Shadowsocks (2022)', 'WireGuard', 'Socks', 'HTTP'],
    highlights: [
      'VLESS + XTLS-Vision + REALITY 的原生参考实现，协议前沿特性更新最快',
      '具备灵活的路由（Routing）、入站/出站链式转发与 Fallback 回落机制',
      '在抗主动探测与 TLS 指纹模拟（uTLS）方面具有深厚技术积累',
    ],
    installation_notes:
      '普通桌面用户通常通过 v2rayN 自动下载与管理 Xray-core；服务端或进阶用户可从 XTLS/Xray-core GitHub Releases 获取预编译文件。',
    usage_notes:
      '核心围绕 `inbounds`、`outbounds`、`routing`、`dns` 四大 JSON 区块组织配置。',
    common_issues: [
      { issue: 'REALITY 节点握手失败', solution: '核对 `shortId`、`publicKey`、`serverName (SNI)` 与客户端 `fingerprint (uTLS)` 是否与服务端完全一致。' },
      { issue: 'VLESS 节点在旧内核下无法连接', solution: '升级至最新版 Xray-core 以兼容最新传输层（如 XHTTP / SplitHTTP）与 XTLS 特性。' },
    ],
    troubleshooting_steps: [
      '使用 `xray run -test -c config.json` 校验配置合法性',
      '核查客户端与服务端系统时间及防火墙端口放行状态',
      '在日志中定位 `flow` 与 `security` 字段是否匹配',
    ],
    release_notes_summary: '持续迭代 XHTTP/SplitHTTP 传输层、REALITY 增强特性与 Shadowsocks 2022 支持。',
    official_repo: 'https://github.com/XTLS/Xray-core',
    related_article_slugs: ['xray-core-guide', 'protocols-ss-trojan-vless-comparison'],
    last_verified: '2026-12-04',
  },
  {
    id: 'CL-005',
    slug: 'v2rayn',
    name: 'v2rayN',
    type: '客户端 (GUI)',
    platforms: ['Windows', 'Linux', 'macOS (新版基于 Avalonia)'],
    positioning: '历史悠久且高度灵活的开源多内核代理客户端，适合熟悉节点明细管理与多内核切换的进阶用户。',
    core_relation: '本身不直接处理流量转发，而是作为调度外壳统一调用 Xray-core、sing-box、Mihomo、Hysteria 等多个底层内核。',
    config_formats: ['通用 Base64 节点列表', 'V2Ray/Xray 分享链接', 'Clash YAML (导入转换)', 'sing-box JSON'],
    protocols: ['Shadowsocks', 'VMess', 'VLESS (Reality)', 'Trojan', 'Hysteria2', 'TUIC', 'WireGuard'],
    highlights: [
      '多内核自由切换：同一客户端内可为不同协议分别指派 Xray-core 或 sing-box 内核',
      '支持批量真连接延迟测试（RealPing）与单节点测速，适合排查节点可用性',
      '7.x 版本基于 Avalonia UI 重构，实现 Windows/macOS/Linux 跨平台支持',
    ],
    installation_notes:
      '从 2dust/v2rayN GitHub Releases 下载含内核打包版（With-Core）或自行通过内置检查更新下载所需内核。',
    usage_notes:
      '通过「订阅分组」导入订阅，按需选择「自动配置系统代理」或开启底部「启用 Tun」以接管全局流量。',
    common_issues: [
      { issue: '提示找不到 core 文件', solution: '确认解压完整，且杀毒软件未误删 `bin/` 目录下的 `xray.exe` 或 `sing-box.exe`。' },
      { issue: '开启 Tun 模式后无反应', solution: '在 Windows 下需以管理员身份运行 v2rayN 并确认已内置 sing-box 内核。' },
    ],
    troubleshooting_steps: [
      '先对节点执行「测试服务器真连接延迟」确认节点本身连通',
      '检查「路由设置」中的规则集是否过旧，及时更新 GeoIP/GeoSite',
      '查看底部信息输出窗的内核报错文本',
    ],
    release_notes_summary: '7.x 跨平台重构持续演进，完善对 Xray-core 新传输层与 sing-box 1.11+ 的兼容。',
    official_repo: 'https://github.com/2dust/v2rayN',
    related_article_slugs: ['xray-core-guide', 'tun-mode-vs-system-proxy'],
    last_verified: '2026-12-04',
  },
  {
    id: 'CL-006',
    slug: 'shadowrocket',
    name: 'Shadowrocket',
    type: '客户端 (GUI)',
    platforms: ['iOS', 'iPadOS', 'macOS (Apple Silicon)'],
    positioning: 'iOS 平台用户基数最大的商业闭源代理工具（俗称「小火箭」），协议覆盖全面、上手门槛低。',
    core_relation: '内置独立闭源网络引擎，兼容主流代理协议与类 Surge/Clash 规则模块。',
    config_formats: ['通用 Base64 订阅', 'Shadowrocket 专用配置 (.conf)', 'Clash YAML (自动解析节点)', 'SIP008'],
    protocols: ['Shadowsocks', 'VMess', 'VLESS (Reality)', 'Trojan', 'Hysteria2', 'TUIC', 'WireGuard', 'AnyTLS'],
    highlights: [
      '协议跟进速度极快，几乎第一时间支持业界新协议',
      '一次性买断制（非中国大陆区 App Store 售价约 $2.99），性价比高',
      '支持延迟测试（连通性测试）、场景切换、模块（Module）覆写与本地抓包调试',
    ],
    installation_notes:
      '需使用非中国大陆区 Apple ID 在官方 App Store 购买下载，切勿安装来历不明的第三方企业签或共享账号。',
    usage_notes:
      '首页点击右上角「+」选择「Subscribe」粘贴订阅链接；全局路由建议日常选择「配置」模式以实现国内外自动分流。',
    common_issues: [
      { issue: '国内网站加载变慢或走代理', solution: '将全局路由从「代理」切回「配置」，并更新最新分流规则文件。' },
      { issue: '后台锁屏后断连', solution: '检查 iOS 电池低电量模式与「按需连接」设置，确认节点本身未因超时断开。' },
    ],
    troubleshooting_steps: [
      '在设置中将连通性测试方法切换为 `CONNECT` 以更准确反映真实握手延迟',
      '使用内置「代理日志」查看具体域名命中规则与握手状态',
      '核对订阅更新时间，必要时开启「打开时更新」',
    ],
    release_notes_summary: '持续跟进 iOS 系统 NetworkExtension 适配及新协议支持。',
    official_repo: 'https://apps.apple.com/app/shadowrocket/id932747118',
    related_article_slugs: ['clash-subscription-config-guide', 'protocols-ss-trojan-vless-comparison'],
    last_verified: '2026-12-04',
  },
  {
    id: 'CL-007',
    slug: 'stash',
    name: 'Stash',
    type: '客户端 (GUI)',
    platforms: ['iOS', 'iPadOS', 'macOS', 'tvOS'],
    positioning: '面向 Apple 全生态的商业闭源代理工具，以原生完整兼容 Clash/Mihomo YAML 配置与现代 UI 著称。',
    core_relation: '自研兼容 Clash 规则引擎的商业内核，直接读取服务商提供的 Clash/Mihomo 订阅与覆写（Override）。',
    config_formats: ['Clash YAML', 'Mihomo YAML', 'Stash Override (.stoverride)'],
    protocols: ['Shadowsocks', 'VMess', 'VLESS (Reality)', 'Trojan', 'Hysteria2', 'TUIC', 'WireGuard'],
    highlights: [
      'Apple 生态下对 Clash 规则组、覆写与脚本兼容度最高的客户端之一',
      '提供直观的实时流量速率图表、请求监控与规则命中追踪',
      '支持 iCloud 同步配置与 Apple TV (tvOS) 网关联动',
    ],
    installation_notes:
      '通过非中国大陆区 App Store 获取（iOS 与 macOS 分别计费或按官方政策授权）。',
    usage_notes:
      '直接导入机场提供的 Clash 订阅即可，进阶用户可加载 `.stoverride` 覆写文件实现按需分流或 AI 服务定向路由。',
    common_issues: [
      { issue: '部分最新 Mihomo 扩展字段未生效', solution: '查阅 Stash 官方文档确认当前版本对特定扩展语法的支持边界。' },
    ],
    troubleshooting_steps: [
      '进入「请求」监控面板查看目标域名是否按预期匹配策略组',
      '检查覆写文件之间是否存在优先级冲突',
    ],
    release_notes_summary: '持续维护 Apple 生态新系统兼容、QUIC 协议与覆写生态。',
    official_repo: 'https://stash.wiki/',
    related_article_slugs: ['clash-subscription-config-guide', 'mihomo-core-deep-dive'],
    last_verified: '2026-12-04',
  },
  {
    id: 'CL-008',
    slug: 'hiddify',
    name: 'Hiddify',
    type: '客户端 (GUI)',
    platforms: ['Windows', 'macOS', 'Linux', 'Android', 'iOS'],
    positioning: '基于 Flutter 与 sing-box 内核构建的全平台开源多语言客户端，主打简洁交互与一键导入。',
    core_relation: '底层完全由 sing-box 驱动，对外封装统一图形界面并自动处理多种订阅格式的内部转换。',
    config_formats: ['sing-box JSON', '通用 Base64 订阅', 'Clash YAML (内置解析转换)'],
    protocols: ['Shadowsocks', 'VMess', 'VLESS (Reality)', 'Trojan', 'Hysteria2', 'TUIC', 'WireGuard', 'SSH'],
    highlights: [
      '一套界面覆盖桌面与移动端全平台，适合多设备统一学习成本的用户',
      '自动识别多种订阅格式并在底层转为 sing-box 配置运行',
      '开源免费、无广告，内置简洁的地区分流预设与 TUN 支持',
    ],
    installation_notes:
      '可从 GitHub (hiddify/hiddify-app) 或各平台官方应用商店获取对应安装包。',
    usage_notes:
      '在「配置选项」中按所在地区设定分流区域（如中国大陆直连规则），导入订阅后点击主按钮即可连接。',
    common_issues: [
      { issue: '复杂 Clash 策略组在自动转换后被简化', solution: 'Hiddify 偏向轻量化自动配置；若需精细多级策略组管理，建议改用 Clash Verge Rev 或原生 sing-box JSON。' },
    ],
    troubleshooting_steps: [
      '在设置中检查「地区（Region）」是否已正确设置为中国以启用直连绕过',
      '切换服务模式（系统代理 / VPN TUN）排查局部应用不走代理问题',
    ],
    release_notes_summary: '持续跟进 sing-box 内核升级与多平台 Flutter 性能改进。',
    official_repo: 'https://github.com/hiddify/hiddify-app',
    related_article_slugs: ['sing-box-encyclopedia', 'tun-mode-vs-system-proxy'],
    last_verified: '2026-12-04',
  },
];

export function getClientBySlug(slug: string): ClientRecord | undefined {
  return CLIENTS.find((c) => c.slug === slug);
}
