export type KeywordGroup =
  | 'A-机场推荐与排行榜'
  | 'B-机场测评与品牌词'
  | 'C-价格套餐与流量'
  | 'D-线路与协议'
  | 'E-客户端与配置'
  | 'F-故障排查与问题词'
  | 'G-风险退款与替代方案'
  | 'H-AI与流媒体'
  | 'I-新手入门与基础知识'
  | 'J-年份词与长尾词';

export type SearchIntent = '商业调研' | '信息查询' | '交易决策' | '导航检索' | '故障解决';

export interface KeywordRecord {
  keyword_id: string;
  keyword: string;
  keyword_group: KeywordGroup;
  search_intent: SearchIntent;
  user_need: string;
  primary_url: string;
  secondary_keywords: string[];
  content_type: '支柱页' | '专题排行' | '品牌档案' | '深度评测' | '数据工具' | '技术百科' | '操作教程' | '风险报告';
  priority: 'P0' | 'P1' | 'P2';
  commercial_value: '高' | '中' | '低';
  monthly_search_volume: '未知';
  competition_observation: string;
  Google_SERP_sample: string;
  Bing_SERP_sample: string;
  competitor_urls: string[];
  content_gap: string;
  status: '已映射上线' | '规划中';
  last_checked: string;
  source: string;
}

interface RawKeywordSeed {
  kw: string;
  group: KeywordGroup;
  intent: SearchIntent;
  need: string;
  url: string;
  sec?: string[];
  type: KeywordRecord['content_type'];
  prio: 'P0' | 'P1' | 'P2';
  comm: '高' | '中' | '低';
  status?: '已映射上线' | '规划中';
}

const CLUSTER_SERP_META: Record<
  KeywordGroup,
  {
    comp: string;
    googleSample: string;
    bingSample: string;
    competitors: string[];
    gap: string;
  }
> = {
  'A-机场推荐与排行榜': {
    comp: '商业推广博客密集，多以返佣排序替代客观评测，同质化清单页占比高。',
    googleSample: 'Google SERP 已抽样 (2026-12-04): 头部多为「2026机场推荐/高性价比机场榜单」聚合页与 GitHub 导航页。',
    bingSample: '待补充 Bing 独立 SERP 抽样',
    competitors: ['gptvpnhelper.com', 'wallmama.com', 'runtushare.net', 'tuijianvpn.com', 'clashxhub.com'],
    gap: '缺少将商业推广与独立研究严格分离的选购框架，缺少按预算与线路结构的理性决策矩阵。',
  },
  'B-机场测评与品牌词': {
    comp: '多数测评页仅贴单次测速图，缺少测试时间段、本地运营商与可复核证据等级。',
    googleSample: 'Google SERP 已抽样 (2026-12-04): 头部以个人博客单篇评测与测速榜单为主。',
    bingSample: '待补充 Bing 独立 SERP 抽样',
    competitors: ['runtushare.net', 'gate-rank.com', 'ermao.net'],
    gap: '缺少统一五级证据体系、标准化测试方法论与结构化品牌档案数据库。',
  },
  'C-价格套餐与流量': {
    comp: '价格信息散落在文章正文中且大量过期，几乎无工具支持按倍率折算真实每GB成本。',
    googleSample: 'Google SERP 已抽样 (2026-12-04): 多为「便宜机场/学生党机场」推荐文，缺乏标准化价目库。',
    bingSample: '待补充 Bing 独立 SERP 抽样',
    competitors: ['tuijianvpn.com', 'github.com (机场导航仓库)'],
    gap: '缺少「月付→季付→年付→一次性」统一数据模型、历史价格追踪与交互式每GB计算器。',
  },
  'D-线路与协议': {
    comp: '科普文章普遍混用 IEPL/IPLC 与中转概念，对 VLESS Reality、Hysteria2、AnyTLS 对比零散。',
    googleSample: 'Google SERP 已抽样 (2026-12-04): 技术博客与主机评测站为主，结构化对比不足。',
    bingSample: '待补充 Bing 独立 SERP 抽样',
    competitors: ['idcbest.com', 'freeroad.org', 'clashsub.org', 'igfw.net', 'vilavpn.com', 'metacubex.one'],
    gap: '缺少原创网络拓扑示意图、协议选型决策表与场景限制说明。',
  },
  'E-客户端与配置': {
    comp: '教程多停留在旧版 Clash for Windows 截图，未清晰区分 GUI 客户端、底层内核与配置格式。',
    googleSample: 'Google SERP 已抽样 (2026-12-04): 官方文档、GitHub Releases 与第三方图文教程并存。',
    bingSample: '待补充 Bing 独立 SERP 抽样',
    competitors: ['clashverge.dev', 'clashverge.uk', 'shenlan.one', 'github.com/clash-verge-rev'],
    gap: '缺少跨平台客户端与内核兼容性查询工具，及 Clash Verge Rev / Mihomo / sing-box 系统百科。',
  },
  'F-故障排查与问题词': {
    comp: '问答零散分布在论坛与评论区，缺少系统化的分层排障路径（订阅→节点→DNS→TUN→出口）。',
    googleSample: 'Google SERP 已抽样 (2026-12-04): 论坛帖与零散问答为主。',
    bingSample: '待补充 Bing 独立 SERP 抽样',
    competitors: ['v2ex.com', 'github.com Issues'],
    gap: '缺少结构化四步排障手册与面向新手的报错对照表。',
  },
  'G-风险退款与替代方案': {
    comp: '部分文章情绪化制造恐慌或软广引流，缺乏基于证据的风险分级与核查清单。',
    googleSample: 'Google SERP 已抽样 (2026-12-04): 跑路预警博客与避坑指南为主。',
    bingSample: '待补充 Bing 独立 SERP 抽样',
    competitors: ['itizi.blog', 'clashhub.blog', 'limbopro.com', 'fqjichang.blog', 'tuijiantizi.org'],
    gap: '缺少审慎客观的风险观察档案、购买前核查清单与域名失联/跑路区分标准。',
  },
  'H-AI与流媒体': {
    comp: '大量推荐文仅宣称「解锁 ChatGPT/Netflix」，很少解释机房 IP 欺诈分、ASN 与 IPv6 泄漏原因。',
    googleSample: 'Google SERP 已抽样 (2026-12-04): AI 工具解锁教程与 IP 纯净度检测工具页。',
    bingSample: '待补充 Bing 独立 SERP 抽样',
    competitors: ['gptvpnhelper.com', 'cleanip.io', 'ipok.io', 'gate-rank.com'],
    gap: '缺少针对 ChatGPT/Claude/Gemini 风控机理与流媒体解锁测试方法的研究级解析。',
  },
  'I-新手入门与基础知识': {
    comp: '术语解释跳跃，新手常混淆机场、VPN、订阅链接、客户端与代理内核。',
    googleSample: 'Google SERP 已抽样 (2026-12-04): 新手科普博客与视频教程为主。',
    bingSample: '待补充 Bing 独立 SERP 抽样',
    competitors: ['ermao.net', 'runtushare.net'],
    gap: '缺少从零建立概念框架的 Answer-First 新手知识库。',
  },
  'J-年份词与长尾词': {
    comp: '多数站点仅修改标题年份而不更新正文数据，缺乏真实更新时间与版本记录。',
    googleSample: 'Google SERP 已抽样 (2026-12-04): 2026 年份词竞争活跃，但实质内容多沿用旧文。',
    bingSample: '待补充 Bing 独立 SERP 抽样',
    competitors: ['wallmama.com', 'gptvpnhelper.com', 'clashxhub.com'],
    gap: '通过结构化数据库与明确核实时间戳建立可信的持续更新机制。',
  },
};

const SEEDS: RawKeywordSeed[] = [
  // A. 机场推荐与排行榜 (24)
  { kw: '机场推荐', group: 'A-机场推荐与排行榜', intent: '商业调研', need: '获取理性可靠的机场选择标准与推荐', url: '/', sec: ['好用的机场推荐', '机场怎么选'], type: '支柱页', prio: 'P0', comm: '高' },
  { kw: '2026机场推荐', group: 'A-机场推荐与排行榜', intent: '商业调研', need: '查看2026年最新机场选购指南', url: '/articles/2026-airport-recommendation-guide/', sec: ['2026好用机场'], type: '支柱页', prio: 'P0', comm: '高' },
  { kw: '机场排行榜', group: 'A-机场推荐与排行榜', intent: '商业调研', need: '按预算与场景比较机场梯队', url: '/ranking/', sec: ['机场排名', '机场梯队'], type: '专题排行', prio: 'P0', comm: '高' },
  { kw: '性价比机场', group: 'A-机场推荐与排行榜', intent: '交易决策', need: '寻找价格与稳定性均衡的机场', url: '/recommend/#budget', sec: ['高性价比机场推荐'], type: '专题排行', prio: 'P0', comm: '高' },
  { kw: '便宜机场', group: 'A-机场推荐与排行榜', intent: '交易决策', need: '寻找低预算入门机场与成本测算', url: '/articles/how-to-choose-cheap-airport/', sec: ['低价机场', '学生党机场'], type: '支柱页', prio: 'P0', comm: '高' },
  { kw: '稳定机场', group: 'A-机场推荐与排行榜', intent: '商业调研', need: '判断长期稳定与晚高峰抗压机场', url: '/articles/how-to-judge-stable-airport/', sec: ['长期稳定机场'], type: '支柱页', prio: 'P0', comm: '高' },
  { kw: '高端机场', group: 'A-机场推荐与排行榜', intent: '商业调研', need: '了解高端专线机场特征与适用场景', url: '/recommend/#scenarios', type: '专题排行', prio: 'P1', comm: '高' },
  { kw: '专线机场', group: 'A-机场推荐与排行榜', intent: '商业调研', need: '筛选具备 IEPL/IPLC 专线的服务', url: '/lines/', type: '支柱页', prio: 'P0', comm: '高' },
  { kw: '大流量机场', group: 'A-机场推荐与排行榜', intent: '交易决策', need: '适合视频与下载的大流量套餐', url: '/price/', type: '数据工具', prio: 'P1', comm: '高' },
  { kw: '月付机场推荐', group: 'A-机场推荐与排行榜', intent: '交易决策', need: '降低沉没成本的月付机场筛选', url: '/articles/airport-pricing-cycles-study/', type: '支柱页', prio: 'P0', comm: '高' },
  { kw: '20元以内机场推荐', group: 'A-机场推荐与排行榜', intent: '交易决策', need: '月预算20元内方案比较', url: '/articles/how-to-choose-cheap-airport/', type: '专题排行', prio: 'P1', comm: '高' },
  { kw: '50元以内机场推荐', group: 'A-机场推荐与排行榜', intent: '交易决策', need: '月预算50元内均衡主力方案', url: '/recommend/#budget', type: '专题排行', prio: 'P1', comm: '高' },
  { kw: '适合新手的机场', group: 'A-机场推荐与排行榜', intent: '商业调研', need: '客户端友好且易上手的机场特征', url: '/guide/', type: '支柱页', prio: 'P1', comm: '中' },
  { kw: '多设备机场推荐', group: 'A-机场推荐与排行榜', intent: '商业调研', need: '不限或高设备数的多端使用方案', url: '/recommend/#scenarios', type: '专题排行', prio: 'P1', comm: '中' },
  { kw: '办公稳定机场', group: 'A-机场推荐与排行榜', intent: '商业调研', need: '远程办公与跨境开发低抖动方案', url: '/articles/how-to-judge-stable-airport/', type: '深度评测', prio: 'P1', comm: '高' },
  { kw: '按量付费机场', group: 'A-机场推荐与排行榜', intent: '交易决策', need: '不限时流量包作为备用方案', url: '/articles/airport-pricing-cycles-study/', type: '数据工具', prio: 'P1', comm: '高' },
  { kw: '备用机场推荐', group: 'A-机场推荐与排行榜', intent: '交易决策', need: '一主一备容灾方案选择', url: '/articles/airport-risks-precautions-alternatives/', type: '风险报告', prio: 'P1', comm: '中' },
  { kw: '机场导航', group: 'A-机场推荐与排行榜', intent: '导航检索', need: '一站式检索机场品牌与研究栏目', url: '/brands/', type: '品牌档案', prio: 'P0', comm: '高' },
  { kw: '机场代理', group: 'A-机场推荐与排行榜', intent: '信息查询', need: '理解机场代理服务机制与选购逻辑', url: '/articles/what-is-airport-proxy/', type: '支柱页', prio: 'P0', comm: '高' },
  { kw: '机场指南', group: 'A-机场推荐与排行榜', intent: '信息查询', need: '系统学习机场使用、选购与配置', url: '/guide/', type: '支柱页', prio: 'P0', comm: '中' },
  { kw: '不限速机场', group: 'A-机场推荐与排行榜', intent: '商业调研', need: '甄别宣传不限速与真实带宽限制', url: '/articles/airport-review-methodology/', type: '深度评测', prio: 'P2', comm: '中' },
  { kw: '小众稳定机场', group: 'A-机场推荐与排行榜', intent: '商业调研', need: '评估小众机场利弊与风控核查', url: '/articles/airport-exit-scam-risk-checklist/', type: '风险报告', prio: 'P2', comm: '中' },
  { kw: '老牌机场推荐', group: 'A-机场推荐与排行榜', intent: '商业调研', need: '核查老牌机场运营时长与口碑', url: '/articles/how-to-judge-stable-airport/', type: '专题排行', prio: 'P1', comm: '高' },
  { kw: '游戏低延迟机场', group: 'A-机场推荐与排行榜', intent: '商业调研', need: '低抖动专线与UDP转发支持评估', url: '/articles/iepl-iplc-bgp-transit-explained/', type: '技术百科', prio: 'P2', comm: '中' },

  // B. 机场测评与品牌词 (22)
  { kw: '机场测评', group: 'B-机场测评与品牌词', intent: '商业调研', need: '查看客观可验证的机场评测标准', url: '/speedtest/', sec: ['机场评测'], type: '支柱页', prio: 'P0', comm: '高' },
  { kw: '机场评测', group: 'B-机场测评与品牌词', intent: '商业调研', need: '了解速度、稳定性、线路评测体系', url: '/articles/airport-review-methodology/', type: '支柱页', prio: 'P0', comm: '高' },
  { kw: '机场测速', group: 'B-机场测评与品牌词', intent: '信息查询', need: '学习如何读懂延迟、带宽与丢包指标', url: '/articles/how-to-read-airport-speedtest/', type: '支柱页', prio: 'P0', comm: '中' },
  { kw: '机场晚高峰测速', group: 'B-机场测评与品牌词', intent: '商业调研', need: '观察晚高峰20:00-23:30真实表现', url: '/speedtest/', type: '深度评测', prio: 'P1', comm: '高' },
  { kw: '机场研究所', group: 'B-机场测评与品牌词', intent: '导航检索', need: '访问本站品牌与研究档案', url: '/', type: '支柱页', prio: 'P0', comm: '中' },
  { kw: '机场研究', group: 'B-机场测评与品牌词', intent: '信息查询', need: '获取机场行业数据与技术研究报告', url: '/research/', type: '支柱页', prio: 'P0', comm: '中' },
  { kw: '暮光加速评测', group: 'B-机场测评与品牌词', intent: '商业调研', need: '查看暮光加速档案与商业披露说明', url: '/brands/muguang-jiasu/', type: '品牌档案', prio: 'P0', comm: '高' },
  { kw: '暮光加速怎么样', group: 'B-机场测评与品牌词', intent: '商业调研', need: '了解暮光加速资料状态与核实进展', url: '/brands/muguang-jiasu/', type: '品牌档案', prio: 'P1', comm: '高' },
  { kw: '暮光加速官网', group: 'B-机场测评与品牌词', intent: '导航检索', need: '获取暮光加速合作推广入口', url: '/brands/muguang-jiasu/', type: '品牌档案', prio: 'P1', comm: '高' },
  { kw: '机场品牌档案', group: 'B-机场测评与品牌词', intent: '信息查询', need: '检索结构化机场品牌数据库', url: '/brands/', type: '品牌档案', prio: 'P0', comm: '高' },
  { kw: '机场测速图怎么看', group: 'B-机场测评与品牌词', intent: '信息查询', need: '识别单线程/多线程与真连接延迟差异', url: '/articles/how-to-read-airport-speedtest/', type: '操作教程', prio: 'P1', comm: '低' },
  { kw: '机场稳定性测试方法', group: 'B-机场测评与品牌词', intent: '信息查询', need: '构建多时段多运营商稳定性测试', url: '/articles/airport-review-methodology/', type: '深度评测', prio: 'P1', comm: '低' },
  { kw: '三网机场测速', group: 'B-机场测评与品牌词', intent: '商业调研', need: '区分电信/联通/移动宽带实际表现', url: '/speedtest/', type: '深度评测', prio: 'P1', comm: '中' },
  { kw: '机场真实延迟测试', group: 'B-机场测评与品牌词', intent: '信息查询', need: '区分 ICMP Ping 与 HTTP/TLS 握手延迟', url: '/articles/how-to-read-airport-speedtest/', type: '技术百科', prio: 'P1', comm: '低' },
  { kw: '机场丢包率测试', group: 'B-机场测评与品牌词', intent: '信息查询', need: '理解丢包对 TCP 吞吐与语音会议的影响', url: '/articles/how-to-read-airport-speedtest/', type: '技术百科', prio: 'P1', comm: '低' },
  { kw: '机场流媒体解锁测评', group: 'B-机场测评与品牌词', intent: '商业调研', need: '核验 Netflix/Disney+/YouTube 区域解锁', url: '/articles/streaming-unlock-compatibility-study/', type: '深度评测', prio: 'P1', comm: '中' },
  { kw: '机场独立评测标准', group: 'B-机场测评与品牌词', intent: '信息查询', need: '理解证据等级与客观评测边界', url: '/methodology/', type: '深度评测', prio: 'P1', comm: '低' },
  { kw: '机场超售怎么判断', group: 'B-机场测评与品牌词', intent: '信息查询', need: '通过晚高峰速度衰减识别节点超售', url: '/articles/how-to-judge-stable-airport/', type: '深度评测', prio: 'P1', comm: '中' },
  { kw: '机场节点拓扑测试', group: 'B-机场测评与品牌词', intent: '信息查询', need: '分析入口与落地 ASN 关系', url: '/articles/airport-review-methodology/', type: '技术百科', prio: 'P2', comm: '低' },
  { kw: '机场带宽虚标识别', group: 'B-机场测评与品牌词', intent: '信息查询', need: '辨别本地测速缓存与真实跨境带宽', url: '/articles/how-to-read-airport-speedtest/', type: '深度评测', prio: 'P2', comm: '中' },
  { kw: '机场历史评测记录', group: 'B-机场测评与品牌词', intent: '信息查询', need: '追踪品牌长期表现而非单次快照', url: '/speedtest/', type: '深度评测', prio: 'P2', comm: '中' },
  { kw: '机场客观评价', group: 'B-机场测评与品牌词', intent: '商业调研', need: '避开纯返佣软文的客观资料参考', url: '/brands/', type: '品牌档案', prio: 'P1', comm: '中' },

  // C. 价格、套餐与流量 (22)
  { kw: '机场价格', group: 'C-价格套餐与流量', intent: '商业调研', need: '查看机场价格区间与计费周期差异', url: '/price/', type: '数据工具', prio: 'P0', comm: '高' },
  { kw: '机场套餐', group: 'C-价格套餐与流量', intent: '商业调研', need: '理解流量、倍率、设备数与周期组合', url: '/articles/airport-pricing-cycles-study/', type: '支柱页', prio: 'P0', comm: '高' },
  { kw: '机场每GB价格', group: 'C-价格套餐与流量', intent: '商业调研', need: '计算折合倍率后的真实单GB成本', url: '/price/#calculator', type: '数据工具', prio: 'P0', comm: '高' },
  { kw: '机场流量倍率计算', group: 'C-价格套餐与流量', intent: '信息查询', need: '搞懂 0.5x/1x/2x/5x 倍率对可用流量的影响', url: '/price/#calculator', type: '数据工具', prio: 'P0', comm: '中' },
  { kw: '月付季付年付机场比较', group: 'C-价格套餐与流量', intent: '交易决策', need: '权衡折扣率与跑路沉没风险', url: '/articles/airport-pricing-cycles-study/', type: '支柱页', prio: 'P0', comm: '高' },
  { kw: '一次性流量包机场', group: 'C-价格套餐与流量', intent: '交易决策', need: '不限时按量套餐适用人群分析', url: '/price/', type: '数据工具', prio: 'P1', comm: '高' },
  { kw: '10元机场靠谱吗', group: 'C-价格套餐与流量', intent: '商业调研', need: '分析超低价机场的成本结构与风险', url: '/articles/how-to-choose-cheap-airport/', type: '深度评测', prio: 'P1', comm: '中' },
  { kw: '一元机场能用吗', group: 'C-价格套餐与流量', intent: '商业调研', need: '了解极低价直连机场的局限性', url: '/articles/how-to-choose-cheap-airport/', type: '风险报告', prio: 'P1', comm: '中' },
  { kw: '机场流量重置规则', group: 'C-价格套餐与流量', intent: '信息查询', need: '区分自然月1号重置与购买日循环重置', url: '/articles/airport-pricing-cycles-study/', type: '技术百科', prio: 'P1', comm: '低' },
  { kw: '机场价格对比工具', group: 'C-价格套餐与流量', intent: '交易决策', need: '横向比较多个套餐的综合成本', url: '/price/#comparator', type: '数据工具', prio: 'P1', comm: '高' },
  { kw: '机场套餐怎么选', group: 'C-价格套餐与流量', intent: '交易决策', need: '根据月均用量与设备数选择档位', url: '/articles/airport-pricing-cycles-study/', type: '操作教程', prio: 'P1', comm: '高' },
  { kw: '机场设备数量限制', group: 'C-价格套餐与流量', intent: '信息查询', need: '区分同时在线IP数与设备数限制', url: '/articles/airport-pricing-cycles-study/', type: '技术百科', prio: 'P1', comm: '低' },
  { kw: '机场不限流量真相', group: 'C-价格套餐与流量', intent: '信息查询', need: '了解公平使用原则(FUP)与限速机制', url: '/articles/how-to-choose-cheap-airport/', type: '风险报告', prio: 'P1', comm: '中' },
  { kw: '机场历史价格追踪', group: 'C-价格套餐与流量', intent: '信息查询', need: '避免被虚假涨价促销误导', url: '/price/#history', type: '数据工具', prio: 'P2', comm: '中' },
  { kw: '100G流量够用一个月吗', group: 'C-价格套餐与流量', intent: '信息查询', need: '估算日常网页/AI/4K视频月流量消耗', url: '/articles/airport-pricing-cycles-study/', type: '操作教程', prio: 'P1', comm: '低' },
  { kw: '500G大流量套餐价格', group: 'C-价格套餐与流量', intent: '交易决策', need: '评估重度视频与同步用户成本', url: '/price/', type: '数据工具', prio: 'P2', comm: '中' },
  { kw: '专线机场一般多少钱', group: 'C-价格套餐与流量', intent: '商业调研', need: '建立对 IEPL/IPLC 合理定价区间的认知', url: '/articles/iepl-iplc-bgp-transit-explained/', type: '深度评测', prio: 'P1', comm: '高' },
  { kw: '机场优惠码值得买年付吗', group: 'C-价格套餐与流量', intent: '交易决策', need: '计算折价与资金风险平衡点', url: '/articles/airport-exit-scam-risk-checklist/', type: '风险报告', prio: 'P1', comm: '高' },
  { kw: '按量计费与包月区别', group: 'C-价格套餐与流量', intent: '信息查询', need: '低频与高频用户的计费模型选择', url: '/articles/airport-pricing-cycles-study/', type: '操作教程', prio: 'P2', comm: '中' },
  { kw: '机场高倍率节点划算吗', group: 'C-价格套餐与流量', intent: '信息查询', need: '计算2x/3x专线节点实际流量成本', url: '/price/#calculator', type: '数据工具', prio: 'P2', comm: '中' },
  { kw: '团队多人共用机场套餐', group: 'C-价格套餐与流量', intent: '商业调研', need: '多IP并发与企业级合规边界', url: '/recommend/#scenarios', type: '专题排行', prio: 'P2', comm: '高' },
  { kw: '机场预算规划', group: 'C-价格套餐与流量', intent: '交易决策', need: '按月度预算匹配最佳线路与流量', url: '/price/#budget-picker', type: '数据工具', prio: 'P1', comm: '高' },

  // D. 线路与协议 (24)
  { kw: '机场线路', group: 'D-线路与协议', intent: '信息查询', need: '系统认识专线、BGP中转与直连架构', url: '/lines/', type: '支柱页', prio: 'P0', comm: '中' },
  { kw: 'IEPL线路是什么', group: 'D-线路与协议', intent: '信息查询', need: '理解国际以太网专线原理与优势', url: '/articles/iepl-iplc-bgp-transit-explained/', type: '支柱页', prio: 'P0', comm: '中' },
  { kw: 'IPLC和IEPL区别', group: 'D-线路与协议', intent: '信息查询', need: '区分传统电路专线与以太网专线', url: '/articles/iepl-iplc-bgp-transit-explained/', type: '技术百科', prio: 'P0', comm: '中' },
  { kw: 'BGP中转线路原理', group: 'D-线路与协议', intent: '信息查询', need: '理解多线入口如何改善三网互联', url: '/articles/iepl-iplc-bgp-transit-explained/', type: '技术百科', prio: 'P0', comm: '中' },
  { kw: '中转机场和直连机场区别', group: 'D-线路与协议', intent: '信息查询', need: '比较晚高峰丢包、成本与抗干扰能力', url: '/articles/iepl-iplc-bgp-transit-explained/', type: '技术百科', prio: 'P0', comm: '中' },
  { kw: 'CN2 GIA线路机场', group: 'D-线路与协议', intent: '商业调研', need: '了解电信优质回程与专线差异', url: '/lines/', type: '技术百科', prio: 'P1', comm: '中' },
  { kw: 'Shadowsocks协议原理', group: 'D-线路与协议', intent: '信息查询', need: '理解 SS AEAD 与 SS-2022 特点', url: '/articles/protocols-ss-trojan-vless-comparison/', type: '支柱页', prio: 'P0', comm: '低' },
  { kw: 'Trojan协议优缺点', group: 'D-线路与协议', intent: '信息查询', need: '理解标准 TLS 伪装与回落机制', url: '/articles/protocols-ss-trojan-vless-comparison/', type: '技术百科', prio: 'P0', comm: '低' },
  { kw: 'VLESS Reality是什么', group: 'D-线路与协议', intent: '信息查询', need: '理解免域名借用指纹的现代抗探测机制', url: '/articles/protocols-ss-trojan-vless-comparison/', type: '技术百科', prio: 'P0', comm: '低' },
  { kw: 'Hysteria2协议评测', group: 'D-线路与协议', intent: '信息查询', need: '理解 QUIC/UDP 弱网加速与 QoS 限制', url: '/articles/protocols-ss-trojan-vless-comparison/', type: '技术百科', prio: 'P0', comm: '低' },
  { kw: 'AnyTLS协议介绍', group: 'D-线路与协议', intent: '信息查询', need: '了解新兴填充抗特征协议与内核支持', url: '/articles/protocols-ss-trojan-vless-comparison/', type: '技术百科', prio: 'P1', comm: '低' },
  { kw: 'Shadowsocks Trojan VLESS对比', group: 'D-线路与协议', intent: '信息查询', need: '对比五大主流代理协议选型场景', url: '/articles/protocols-ss-trojan-vless-comparison/', type: '支柱页', prio: 'P0', comm: '低' },
  { kw: '机场节点', group: 'D-线路与协议', intent: '信息查询', need: '了解节点入口、落地IP与地区分布', url: '/lines/', type: '技术百科', prio: 'P0', comm: '中' },
  { kw: '深港IEPL专线', group: 'D-线路与协议', intent: '信息查询', need: '了解深圳至香港低延迟专线特点', url: '/articles/iepl-iplc-bgp-transit-explained/', type: '技术百科', prio: 'P1', comm: '中' },
  { kw: '沪日IEPL专线', group: 'D-线路与协议', intent: '信息查询', need: '了解上海至日本东亚优化路径', url: '/articles/iepl-iplc-bgp-transit-explained/', type: '技术百科', prio: 'P1', comm: '中' },
  { kw: '广港专线', group: 'D-线路与协议', intent: '信息查询', need: '了解华南出口到香港节点延迟优势', url: '/articles/iepl-iplc-bgp-transit-explained/', type: '技术百科', prio: 'P2', comm: '中' },
  { kw: 'TUIC协议特点', group: 'D-线路与协议', intent: '信息查询', need: '了解基于 QUIC 的低开销 UDP 代理协议', url: '/lines/', type: '技术百科', prio: 'P2', comm: '低' },
  { kw: 'XTLS-Vision是什么', group: 'D-线路与协议', intent: '信息查询', need: '理解消除 TLS-in-TLS 特征的流控技术', url: '/articles/xray-core-guide/', type: '技术百科', prio: 'P1', comm: '低' },
  { kw: '原生IP和广播IP区别', group: 'D-线路与协议', intent: '信息查询', need: '理解 IP 归属地与流媒体/AI 解锁关系', url: '/articles/streaming-unlock-compatibility-study/', type: '技术百科', prio: 'P1', comm: '中' },
  { kw: '住宅IP节点是什么', group: 'D-线路与协议', intent: '信息查询', need: '评估 ISP/家宽落地在风控场景的作用', url: '/articles/ai-tools-network-connectivity-study/', type: '技术百科', prio: 'P1', comm: '中' },
  { kw: '运营商晚高峰QoS', group: 'D-线路与协议', intent: '信息查询', need: '理解晚高峰公网丢包与 UDP 限速原因', url: '/articles/iepl-iplc-bgp-transit-explained/', type: '技术百科', prio: 'P1', comm: '低' },
  { kw: '三网优化线路', group: 'D-线路与协议', intent: '信息查询', need: '识别 CN2 GIA / 9929 / CMIN2 三网特征', url: '/lines/', type: '技术百科', prio: 'P1', comm: '中' },
  { kw: '机场入口和落地分离', group: 'D-线路与协议', intent: '信息查询', need: '理解中转架构的职责划分与故障定位', url: '/articles/iepl-iplc-bgp-transit-explained/', type: '技术百科', prio: 'P2', comm: '低' },
  { kw: '代理协议安全性比较', group: 'D-线路与协议', intent: '信息查询', need: '评估现代加密协议与老旧协议风险', url: '/articles/protocols-ss-trojan-vless-comparison/', type: '技术百科', prio: 'P2', comm: '低' },

  // E. 客户端与配置 (24)
  { kw: 'Clash客户端', group: 'E-客户端与配置', intent: '信息查询', need: '选择合适操作系统的 Clash 生态客户端', url: '/clients/', type: '支柱页', prio: 'P0', comm: '中' },
  { kw: 'Clash机场', group: 'E-客户端与配置', intent: '商业调研', need: '了解支持 Clash/Mihomo 订阅的机场标准', url: '/articles/clash-subscription-config-guide/', type: '支柱页', prio: 'P0', comm: '高' },
  { kw: 'Clash Verge Rev教程', group: 'E-客户端与配置', intent: '信息查询', need: '安装配置 Clash Verge Rev 与 Service Mode', url: '/articles/clash-verge-rev-encyclopedia/', type: '支柱页', prio: 'P0', comm: '低' },
  { kw: 'Clash Verge Rev下载', group: 'E-客户端与配置', intent: '导航检索', need: '获取官方开源发布地址避免山寨包', url: '/clients/clash-verge-rev/', type: '技术百科', prio: 'P0', comm: '低' },
  { kw: 'Mihomo内核是什么', group: 'E-客户端与配置', intent: '信息查询', need: '了解原 Clash.Meta 内核架构与规则能力', url: '/articles/mihomo-core-deep-dive/', type: '支柱页', prio: 'P0', comm: '低' },
  { kw: 'sing-box教程', group: 'E-客户端与配置', intent: '信息查询', need: '理解 sing-box JSON 配置与 SRS 规则集', url: '/articles/sing-box-encyclopedia/', type: '支柱页', prio: 'P0', comm: '低' },
  { kw: 'Xray-core配置', group: 'E-客户端与配置', intent: '信息查询', need: '掌握 Xray-core 路由与 REALITY 原理', url: '/articles/xray-core-guide/', type: '支柱页', prio: 'P0', comm: '低' },
  { kw: 'v2rayN使用教程', group: 'E-客户端与配置', intent: '信息查询', need: '在 Windows/Linux/macOS 使用多内核 v2rayN', url: '/clients/v2rayn/', type: '技术百科', prio: 'P1', comm: '低' },
  { kw: 'Shadowrocket配置教程', group: 'E-客户端与配置', intent: '信息查询', need: 'iOS 小火箭订阅导入与规则模式设置', url: '/clients/shadowrocket/', type: '技术百科', prio: 'P0', comm: '中' },
  { kw: 'Stash客户端评测', group: 'E-客户端与配置', intent: '信息查询', need: '了解 iOS/macOS 下 Clash 兼容商业客户端', url: '/clients/stash/', type: '技术百科', prio: 'P1', comm: '低' },
  { kw: 'Hiddify客户端教程', group: 'E-客户端与配置', intent: '信息查询', need: '跨平台开源 sing-box 图形客户端使用', url: '/clients/hiddify/', type: '技术百科', prio: 'P1', comm: '低' },
  { kw: 'Clash订阅格式', group: 'E-客户端与配置', intent: '信息查询', need: '理解 YAML 结构、策略组与订阅头信息', url: '/articles/clash-subscription-config-guide/', type: '支柱页', prio: 'P0', comm: '低' },
  { kw: 'TUN模式和系统代理区别', group: 'E-客户端与配置', intent: '信息查询', need: '掌握虚拟网卡接管与 HTTP/SOCKS 系统代理差异', url: '/articles/tun-mode-vs-system-proxy/', type: '支柱页', prio: 'P0', comm: '低' },
  { kw: 'Clash规则分流教程', group: 'E-客户端与配置', intent: '信息查询', need: '配置国内外分流与 AI 域名定向策略组', url: '/articles/clash-subscription-config-guide/', type: '操作教程', prio: 'P1', comm: '低' },
  { kw: 'Windows代理客户端推荐', group: 'E-客户端与配置', intent: '商业调研', need: '比较 Windows 下 Clash Verge Rev/v2rayN/Hiddify', url: '/clients/#compat-tool', type: '数据工具', prio: 'P1', comm: '低' },
  { kw: 'macOS代理客户端推荐', group: 'E-客户端与配置', intent: '商业调研', need: '选择 Apple Silicon 兼容的桌面客户端', url: '/clients/#compat-tool', type: '数据工具', prio: 'P1', comm: '低' },
  { kw: 'Android代理客户端推荐', group: 'E-客户端与配置', intent: '商业调研', need: '比较安卓端 Mihomo 与 sing-box 客户端', url: '/clients/#compat-tool', type: '数据工具', prio: 'P1', comm: '低' },
  { kw: 'iOS代理客户端对比', group: 'E-客户端与配置', intent: '商业调研', need: '对比 Shadowrocket、Stash 与 SFI', url: '/clients/#compat-tool', type: '数据工具', prio: 'P1', comm: '低' },
  { kw: 'Linux代理客户端配置', group: 'E-客户端与配置', intent: '信息查询', need: '在 Linux 桌面与命令行部署 Mihomo/sing-box', url: '/clients/#compat-tool', type: '技术百科', prio: 'P2', comm: '低' },
  { kw: 'Fake-IP和Redir-Host区别', group: 'E-客户端与配置', intent: '信息查询', need: '理解 Mihomo DNS 解析模式与内网白名单', url: '/articles/mihomo-core-deep-dive/', type: '技术百科', prio: 'P1', comm: '低' },
  { kw: 'MRS规则集是什么', group: 'E-客户端与配置', intent: '信息查询', need: '了解 Mihomo 二进制规则集内存优化', url: '/articles/mihomo-core-deep-dive/', type: '技术百科', prio: 'P2', comm: '低' },
  { kw: 'SRS规则集是什么', group: 'E-客户端与配置', intent: '信息查询', need: '了解 sing-box 二进制规则集机制', url: '/articles/sing-box-encyclopedia/', type: '技术百科', prio: 'P2', comm: '低' },
  { kw: 'Clash Profiles Merge覆写', group: 'E-客户端与配置', intent: '信息查询', need: '在不破坏机场订阅更新的前提下自定义规则', url: '/articles/clash-verge-rev-encyclopedia/', type: '操作教程', prio: 'P1', comm: '低' },
  { kw: '代理客户端与内核区别', group: 'E-客户端与配置', intent: '信息查询', need: '厘清 GUI 壳程序与底层转发引擎关系', url: '/clients/', type: '技术百科', prio: 'P1', comm: '低' },

  // F. 故障排查与问题词 (20)
  { kw: '机场订阅更新失败怎么办', group: 'F-故障排查与问题词', intent: '故障解决', need: '排查代理环路、域名解析与格式错误', url: '/articles/clash-subscription-config-guide/', type: '操作教程', prio: 'P0', comm: '低' },
  { kw: 'Clash开启TUN模式无法上网', group: 'F-故障排查与问题词', intent: '故障解决', need: '排查 Service Mode、防火墙与 DNS 冲突', url: '/articles/tun-mode-vs-system-proxy/', type: '操作教程', prio: 'P0', comm: '低' },
  { kw: '节点全部超时Timeout排查', group: 'F-故障排查与问题词', intent: '故障解决', need: '检查系统时间、订阅过期与本地网络', url: '/guide/', type: '操作教程', prio: 'P0', comm: '低' },
  { kw: '开代理后国内网站变慢', group: 'F-故障排查与问题词', intent: '故障解决', need: '检查是否误开全局模式或规则集失效', url: '/articles/clash-subscription-config-guide/', type: '操作教程', prio: 'P1', comm: '低' },
  { kw: '终端命令行不走代理怎么办', group: 'F-故障排查与问题词', intent: '故障解决', need: '配置环境变量或开启 TUN 模式', url: '/articles/tun-mode-vs-system-proxy/', type: '操作教程', prio: 'P1', comm: '低' },
  { kw: 'DNS泄漏怎么检测与修复', group: 'F-故障排查与问题词', intent: '故障解决', need: '排查本地 DNS 与 Fake-IP 接管配置', url: '/articles/mihomo-core-deep-dive/', type: '操作教程', prio: 'P1', comm: '低' },
  { kw: 'IPv6泄漏导致AI无法访问', group: 'F-故障排查与问题词', intent: '故障解决', need: '处理双栈网络下 IPv6 直连暴露真实地区问题', url: '/articles/ai-tools-network-connectivity-study/', type: '操作教程', prio: 'P1', comm: '低' },
  { kw: '系统时间不同步导致节点断连', group: 'F-故障排查与问题词', intent: '故障解决', need: '修正超过90秒时钟偏差引起的协议鉴权失败', url: '/guide/', type: '操作教程', prio: 'P2', comm: '低' },
  { kw: 'Clash和杀毒软件冲突', group: 'F-故障排查与问题词', intent: '故障解决', need: '处理内核二进制被误报拦截问题', url: '/clients/clash-verge-rev/', type: '操作教程', prio: 'P2', comm: '低' },
  { kw: 'Hysteria2在校园网连不上', group: 'F-故障排查与问题词', intent: '故障解决', need: '识别 UDP 封禁并切换 TCP 协议节点', url: '/articles/protocols-ss-trojan-vless-comparison/', type: '操作教程', prio: 'P1', comm: '低' },
  { kw: '机场晚上卡顿白天很快原因', group: 'F-故障排查与问题词', intent: '故障解决', need: '分析晚高峰出口拥堵与中转超售原因', url: '/articles/how-to-judge-stable-airport/', type: '深度评测', prio: 'P1', comm: '中' },
  { kw: 'iOS小火箭后台断流怎么办', group: 'F-故障排查与问题词', intent: '故障解决', need: '调整低电量模式与按需连接配置', url: '/clients/shadowrocket/', type: '操作教程', prio: 'P2', comm: '低' },
  { kw: 'sing-box配置文件报错排查', group: 'F-故障排查与问题词', intent: '故障解决', need: '使用 sing-box check 定位废弃字段', url: '/articles/sing-box-encyclopedia/', type: '操作教程', prio: 'P1', comm: '低' },
  { kw: 'Xray Reality握手失败原因', group: 'F-故障排查与问题词', intent: '故障解决', need: '核对 shortId、publicKey 与 uTLS 指纹', url: '/articles/xray-core-guide/', type: '操作教程', prio: 'P2', comm: '低' },
  { kw: '代理开启后微信和国内App异常', group: 'F-故障排查与问题词', intent: '故障解决', need: '将内网与国内服务加入分流直连白名单', url: '/articles/tun-mode-vs-system-proxy/', type: '操作教程', prio: 'P1', comm: '低' },
  { kw: 'Fake-IP导致内网域名打不开', group: 'F-故障排查与问题词', intent: '故障解决', need: '配置 fake-ip-filter 放行公司与路由器域名', url: '/articles/mihomo-core-deep-dive/', type: '操作教程', prio: 'P1', comm: '低' },
  { kw: '机场节点延迟低但打不开网页', group: 'F-故障排查与问题词', intent: '故障解决', need: '排查落地 DNS 故障、MTU 与远端封禁', url: '/articles/how-to-read-airport-speedtest/', type: '操作教程', prio: 'P1', comm: '低' },
  { kw: '浏览器插件与系统代理冲突', group: 'F-故障排查与问题词', intent: '故障解决', need: '检查 SwitchyOmega/ZeroOmega 接管优先级', url: '/articles/tun-mode-vs-system-proxy/', type: '操作教程', prio: 'P2', comm: '低' },
  { kw: '机场订阅流量显示不更新', group: 'F-故障排查与问题词', intent: '故障解决', need: '检查订阅响应头 subscription-userinfo', url: '/articles/clash-subscription-config-guide/', type: '操作教程', prio: 'P2', comm: '低' },
  { kw: 'UDP转发测试失败怎么办', group: 'F-故障排查与问题词', intent: '故障解决', need: '检查客户端 UDP 开关与服务端 FullCone 支持', url: '/guide/', type: '操作教程', prio: 'P2', comm: '低' },

  // G. 风险、退款与替代方案 (20)
  { kw: '机场风险', group: 'G-风险退款与替代方案', intent: '信息查询', need: '系统评估购买与使用机场的潜在风险', url: '/risk/', type: '支柱页', prio: 'P0', comm: '中' },
  { kw: '机场跑路风险', group: 'G-风险退款与替代方案', intent: '信息查询', need: '掌握购买前核查方法与预警信号', url: '/articles/airport-exit-scam-risk-checklist/', type: '支柱页', prio: 'P0', comm: '中' },
  { kw: '机场年付风险大吗', group: 'G-风险退款与替代方案', intent: '交易决策', need: '评估长周期预付资金损失概率', url: '/articles/airport-exit-scam-risk-checklist/', type: '风险报告', prio: 'P0', comm: '高' },
  { kw: '机场退款政策', group: 'G-风险退款与替代方案', intent: '商业调研', need: '了解行业退款现状与维权限制', url: '/articles/airport-risks-precautions-alternatives/', type: '风险报告', prio: 'P1', comm: '中' },
  { kw: '机场域名失联是跑路吗', group: 'G-风险退款与替代方案', intent: '故障解决', need: '区分前端域名干扰与真实停服跑路', url: '/articles/airport-risks-precautions-alternatives/', type: '风险报告', prio: 'P0', comm: '中' },
  { kw: '机场替代方案', group: 'G-风险退款与替代方案', intent: '商业调研', need: '比较一主一备、按量包与自建 VPS 方案', url: '/articles/airport-risks-precautions-alternatives/', type: '支柱页', prio: 'P0', comm: '中' },
  { kw: '免费机场安全吗', group: 'G-风险退款与替代方案', intent: '信息查询', need: '认识免费共享节点的隐私审计与IP污染风险', url: '/risk/', type: '风险报告', prio: 'P0', comm: '低' },
  { kw: '买机场前怎么核查', group: 'G-风险退款与替代方案', intent: '交易决策', need: '执行购买前资料核查清单', url: '/articles/airport-exit-scam-risk-checklist/', type: '风险报告', prio: 'P0', comm: '高' },
  { kw: '机场隐私安全注意事项', group: 'G-风险退款与替代方案', intent: '信息查询', need: '做好邮箱隔离、密码隔离与端到端加密', url: '/articles/airport-risks-precautions-alternatives/', type: '风险报告', prio: 'P1', comm: '低' },
  { kw: '机场跑路前兆有哪些', group: 'G-风险退款与替代方案', intent: '信息查询', need: '识别低价清仓年付、工单停摆与节点缩水', url: '/articles/airport-exit-scam-risk-checklist/', type: '风险报告', prio: 'P1', comm: '中' },
  { kw: '机场服务中断怎么办', group: 'G-风险退款与替代方案', intent: '故障解决', need: '建立双机场容灾与本地配置备份', url: '/articles/airport-risks-precautions-alternatives/', type: '风险报告', prio: 'P1', comm: '中' },
  { kw: '机场节点异常排查', group: 'G-风险退款与替代方案', intent: '故障解决', need: '判断上游线路维护还是服务终止', url: '/risk/', type: '风险报告', prio: 'P1', comm: '低' },
  { kw: '自建VPS和买机场哪个好', group: 'G-风险退款与替代方案', intent: '商业调研', need: '对比自建维护成本、线路质量与隐私控制', url: '/articles/airport-risks-precautions-alternatives/', type: '风险报告', prio: 'P1', comm: '中' },
  { kw: '机场审计规则是什么', group: 'G-风险退款与替代方案', intent: '信息查询', need: '了解机场端屏蔽特定端口与合规站点原因', url: '/risk/', type: '技术百科', prio: 'P2', comm: '低' },
  { kw: '机场套餐临时变更维权', group: 'G-风险退款与替代方案', intent: '信息查询', need: '留存购买时条款快照与合理止损', url: '/articles/airport-risks-precautions-alternatives/', type: '风险报告', prio: 'P2', comm: '低' },
  { kw: '永久套餐机场可信吗', group: 'G-风险退款与替代方案', intent: '交易决策', need: '揭示带宽持续成本与一次性买断的矛盾', url: '/articles/airport-exit-scam-risk-checklist/', type: '风险报告', prio: 'P1', comm: '中' },
  { kw: '机场注册邮箱安全建议', group: 'G-风险退款与替代方案', intent: '信息查询', need: '避免复用实名高频密码与主邮箱', url: '/articles/airport-risks-precautions-alternatives/', type: '风险报告', prio: 'P2', comm: '低' },
  { kw: '机场跑路后如何迁移订阅', group: 'G-风险退款与替代方案', intent: '故障解决', need: '在客户端安全移除失效配置并切换备用服务', url: '/articles/airport-risks-precautions-alternatives/', type: '操作教程', prio: 'P2', comm: '低' },
  { kw: '机场停服应急清单', group: 'G-风险退款与替代方案', intent: '故障解决', need: '日常提前做好公告渠道与备用节点储备', url: '/risk/', type: '风险报告', prio: 'P2', comm: '低' },
  { kw: '机场支付方式安全对比', group: 'G-风险退款与替代方案', intent: '商业调研', need: '了解不同支付通道的隐私与售后边界', url: '/articles/airport-exit-scam-risk-checklist/', type: '风险报告', prio: 'P2', comm: '低' },

  // H. AI 与流媒体 (20)
  { kw: 'ChatGPT机场推荐', group: 'H-AI与流媒体', intent: '商业调研', need: '筛选对 OpenAI 风控友好的低欺诈分节点', url: '/articles/ai-tools-network-connectivity-study/', type: '支柱页', prio: 'P0', comm: '高' },
  { kw: 'Claude连接问题解决', group: 'H-AI与流媒体', intent: '故障解决', need: '规避 Anthropic 严格 IP 风控与账号封禁', url: '/articles/ai-tools-network-connectivity-study/', type: '支柱页', prio: 'P0', comm: '高' },
  { kw: 'Gemini地区不支持怎么办', group: 'H-AI与流媒体', intent: '故障解决', need: '配置支持 Google Gemini 的美日新节点与分流', url: '/articles/ai-tools-network-connectivity-study/', type: '支柱页', prio: 'P0', comm: '高' },
  { kw: 'ChatGPT Cloudflare验证循环', group: 'H-AI与流媒体', intent: '故障解决', need: '理解机房 IP 欺诈分与切换干净落地节点', url: '/articles/ai-tools-network-connectivity-study/', type: '操作教程', prio: 'P0', comm: '中' },
  { kw: 'Cursor IDE代理配置', group: 'H-AI与流媒体', intent: '故障解决', need: '解决 AI 编程工具在代理下的流式断连问题', url: '/articles/ai-tools-network-connectivity-study/', type: '操作教程', prio: 'P1', comm: '中' },
  { kw: 'AI工具机场节点怎么选', group: 'H-AI与流媒体', intent: '商业调研', need: '区分机房IP与原生ISP节点对AI服务的影响', url: '/articles/ai-tools-network-connectivity-study/', type: '支柱页', prio: 'P0', comm: '高' },
  { kw: '流媒体解锁机场', group: 'H-AI与流媒体', intent: '商业调研', need: '理解 Netflix/Disney+/YouTube 解锁机制', url: '/articles/streaming-unlock-compatibility-study/', type: '支柱页', prio: 'P0', comm: '高' },
  { kw: 'Netflix非自制剧解锁测试', group: 'H-AI与流媒体', intent: '信息查询', need: '验证节点是否为完整区域解锁而非仅自制剧', url: '/articles/streaming-unlock-compatibility-study/', type: '深度评测', prio: 'P1', comm: '中' },
  { kw: 'Disney+解锁地区限制', group: 'H-AI与流媒体', intent: '故障解决', need: '排查 Disney+ 报错 83/42 与节点 DNS 解锁', url: '/articles/streaming-unlock-compatibility-study/', type: '操作教程', prio: 'P1', comm: '中' },
  { kw: 'YouTube 4K缓冲卡顿原因', group: 'H-AI与流媒体', intent: '故障解决', need: '分析单线程吞吐与晚高峰丢包对4K码率的影响', url: '/articles/streaming-unlock-compatibility-study/', type: '深度评测', prio: 'P1', comm: '低' },
  { kw: 'IP纯净度检测方法', group: 'H-AI与流媒体', intent: '信息查询', need: '学习检查 ASN 类型、欺诈分与黑名单状态', url: '/articles/ai-tools-network-connectivity-study/', type: '技术百科', prio: 'P1', comm: '低' },
  { kw: '为什么香港节点用不了ChatGPT', group: 'H-AI与流媒体', intent: '信息查询', need: '解释 OpenAI 地区政策与路由分流方案', url: '/articles/ai-tools-network-connectivity-study/', type: '技术百科', prio: 'P0', comm: '中' },
  { kw: 'Clash AI分流规则配置', group: 'H-AI与流媒体', intent: '信息查询', need: '将 OpenAI/Anthropic/Google 独立指定至美日节点', url: '/articles/clash-subscription-config-guide/', type: '操作教程', prio: 'P1', comm: '低' },
  { kw: 'DNS解锁流媒体原理', group: 'H-AI与流媒体', intent: '信息查询', need: '理解机场通过上游 DNS 代理实现流媒体解锁', url: '/articles/streaming-unlock-compatibility-study/', type: '技术百科', prio: 'P1', comm: '低' },
  { kw: 'TikTok解锁节点要求', group: 'H-AI与流媒体', intent: '商业调研', need: '了解地区一致与家宽IP对短视频运营的影响', url: '/articles/streaming-unlock-compatibility-study/', type: '深度评测', prio: 'P2', comm: '中' },
  { kw: 'OpenAI API连接超时排查', group: 'H-AI与流媒体', intent: '故障解决', need: '检查终端代理、TLS 握手与节点长连接稳定', url: '/articles/ai-tools-network-connectivity-study/', type: '操作教程', prio: 'P1', comm: '低' },
  { kw: 'Spotify解锁与跨区', group: 'H-AI与流媒体', intent: '信息查询', need: '了解音乐流媒体账号地区与节点归属关系', url: '/articles/streaming-unlock-compatibility-study/', type: '技术百科', prio: 'P2', comm: '低' },
  { kw: 'YouTube Premium跨区送中问题', group: 'H-AI与流媒体', intent: '故障解决', need: '理解 Google IP 定位漂移与节点选择', url: '/articles/streaming-unlock-compatibility-study/', type: '技术百科', prio: 'P1', comm: '低' },
  { kw: 'Claude账号防封网络规范', group: 'H-AI与流媒体', intent: '信息查询', need: '保持固定国家出口与避免频繁切换污染IP', url: '/articles/ai-tools-network-connectivity-study/', type: '操作教程', prio: 'P1', comm: '中' },
  { kw: '流媒体与AI节点兼容性测试', group: 'H-AI与流媒体', intent: '商业调研', need: '系统评估多平台解锁稳定性', url: '/articles/streaming-unlock-compatibility-study/', type: '深度评测', prio: 'P1', comm: '中' },

  // I. 新手入门与基础知识 (18)
  { kw: '机场是什么', group: 'I-新手入门与基础知识', intent: '信息查询', need: '从零理解机场代理服务概念', url: '/articles/what-is-airport-proxy/', type: '支柱页', prio: 'P0', comm: '中' },
  { kw: '机场和VPN的区别', group: 'I-新手入门与基础知识', intent: '信息查询', need: '对比协议机制、分流灵活性与客户端形态', url: '/articles/what-is-airport-proxy/', type: '支柱页', prio: 'P0', comm: '中' },
  { kw: '机场订阅链接是什么', group: 'I-新手入门与基础知识', intent: '信息查询', need: '理解订阅地址的自动更新机制与保密要求', url: '/articles/clash-subscription-config-guide/', type: '操作教程', prio: 'P0', comm: '低' },
  { kw: '机场节点是什么意思', group: 'I-新手入门与基础知识', intent: '信息查询', need: '理解节点名称中地区、线路与倍率标识', url: '/articles/what-is-airport-proxy/', type: '技术百科', prio: 'P0', comm: '低' },
  { kw: '规则模式和全局模式区别', group: 'I-新手入门与基础知识', intent: '信息查询', need: '明白日常为何优先选择 Rule 规则分流', url: '/articles/clash-subscription-config-guide/', type: '操作教程', prio: 'P0', comm: '低' },
  { kw: '新手怎么买第一个机场', group: 'I-新手入门与基础知识', intent: '交易决策', need: '遵循月付试错、客户端准备与分流验证流程', url: '/guide/', type: '支柱页', prio: 'P0', comm: '高' },
  { kw: '机场代理工作原理', group: 'I-新手入门与基础知识', intent: '信息查询', need: '通过数据流向图理解本地到目标站点过程', url: '/articles/what-is-airport-proxy/', type: '技术百科', prio: 'P1', comm: '低' },
  { kw: '什么是分流规则', group: 'I-新手入门与基础知识', intent: '信息查询', need: '理解域名、IP与地理位置匹配分流', url: '/articles/clash-subscription-config-guide/', type: '技术百科', prio: 'P1', comm: '低' },
  { kw: '什么是代理端口和混合端口', group: 'I-新手入门与基础知识', intent: '信息查询', need: '认识 7890/7897 等本地 HTTP/SOCKS 端口', url: '/articles/tun-mode-vs-system-proxy/', type: '技术百科', prio: 'P2', comm: '低' },
  { kw: '订阅链接泄露了怎么办', group: 'I-新手入门与基础知识', intent: '故障解决', need: '立即在机场后台重置订阅令牌', url: '/articles/clash-subscription-config-guide/', type: '操作教程', prio: 'P1', comm: '低' },
  { kw: '手机电脑怎么共用一个机场', group: 'I-新手入门与基础知识', intent: '信息查询', need: '在不同平台导入同一订阅并核查设备上限', url: '/guide/', type: '操作教程', prio: 'P1', comm: '低' },
  { kw: '机场的倍率0.5x和2x什么意思', group: 'I-新手入门与基础知识', intent: '信息查询', need: '理解不同成本节点的流量扣减系数', url: '/articles/airport-pricing-cycles-study/', type: '技术百科', prio: 'P1', comm: '低' },
  { kw: '什么是延迟和抖动', group: 'I-新手入门与基础知识', intent: '信息查询', need: '区分 RTT 延迟值与网络波动幅度', url: '/articles/how-to-read-airport-speedtest/', type: '技术百科', prio: 'P1', comm: '低' },
  { kw: '什么是单线程和多线程测速', group: 'I-新手入门与基础知识', intent: '信息查询', need: '理解日常网页浏览为何更看重单线程表现', url: '/articles/how-to-read-airport-speedtest/', type: '技术百科', prio: 'P1', comm: '低' },
  { kw: '机场客户端怎么选择', group: 'I-新手入门与基础知识', intent: '商业调研', need: '按系统平台选择开源或成熟商业客户端', url: '/clients/', type: '数据工具', prio: 'P0', comm: '低' },
  { kw: '为什么不建议用机场自带客户端', group: 'I-新手入门与基础知识', intent: '信息查询', need: '比较通用开源客户端与闭源定制壳的风险', url: '/clients/', type: '风险报告', prio: 'P1', comm: '低' },
  { kw: '代理内核是什么意思', group: 'I-新手入门与基础知识', intent: '信息查询', need: '认识 Mihomo、sing-box 与 Xray-core 分工', url: '/clients/', type: '技术百科', prio: 'P1', comm: '低' },
  { kw: '局域网共享代理怎么设置', group: 'I-新手入门与基础知识', intent: '信息查询', need: '开启 Allow LAN 让同网络设备共享连接', url: '/guide/', type: '操作教程', prio: 'P2', comm: '低' },

  // J. 年份词及持续更新长尾词 (18)
  { kw: '2026好用机场排行榜', group: 'J-年份词与长尾词', intent: '商业调研', need: '2026年分预算与场景综合对比', url: '/ranking/', type: '专题排行', prio: 'P0', comm: '高' },
  { kw: '2026性价比机场推荐', group: 'J-年份词与长尾词', intent: '交易决策', need: '2026年高性价比方案筛选标准', url: '/recommend/', type: '支柱页', prio: 'P0', comm: '高' },
  { kw: '2026便宜稳定机场', group: 'J-年份词与长尾词', intent: '交易决策', need: '平衡低价与可用性的筛选方法', url: '/articles/how-to-choose-cheap-airport/', type: '支柱页', prio: 'P0', comm: '高' },
  { kw: '2026专线机场研究', group: 'J-年份词与长尾词', intent: '商业调研', need: '追踪2026年 IEPL/IPLC 市场格局与价格趋势', url: '/research/', type: '深度评测', prio: 'P1', comm: '高' },
  { kw: '2026 Clash客户端推荐', group: 'J-年份词与长尾词', intent: '信息查询', need: '在原版 Clash 归档后选择活跃维护客户端', url: '/clients/', type: '支柱页', prio: 'P0', comm: '低' },
  { kw: '2026 ChatGPT稳定节点方案', group: 'J-年份词与长尾词', intent: '商业调研', need: '应对2026年最新 AI 风控策略的网络建议', url: '/articles/ai-tools-network-connectivity-study/', type: '支柱页', prio: 'P0', comm: '高' },
  { kw: '2026机场价格走势报告', group: 'J-年份词与长尾词', intent: '信息查询', need: '观察年度套餐结构与成本变化', url: '/research/2026-airport-pricing-and-line-trends/', type: '深度评测', prio: 'P1', comm: '中' },
  { kw: '2026代理协议趋势对比', group: 'J-年份词与长尾词', intent: '信息查询', need: '了解 VLESS Reality / Hysteria2 / AnyTLS 演进', url: '/articles/protocols-ss-trojan-vless-comparison/', type: '技术百科', prio: 'P1', comm: '低' },
  { kw: '2026机场防跑路避坑指南', group: 'J-年份词与长尾词', intent: '信息查询', need: '最新购买核查清单与风控策略', url: '/articles/airport-exit-scam-risk-checklist/', type: '风险报告', prio: 'P1', comm: '中' },
  { kw: '2026 iOS代理软件选择', group: 'J-年份词与长尾词', intent: '信息查询', need: '比较 iOS 平台 Shadowrocket/Stash/sing-box', url: '/clients/#compat-tool', type: '数据工具', prio: 'P1', comm: '低' },
  { kw: '2026 Windows Clash替代品', group: 'J-年份词与长尾词', intent: '信息查询', need: '原 Clash for Windows 用户的迁移指南', url: '/articles/clash-verge-rev-encyclopedia/', type: '操作教程', prio: 'P1', comm: '低' },
  { kw: '2026晚高峰稳定机场标准', group: 'J-年份词与长尾词', intent: '商业调研', need: '建立晚高峰丢包与延迟验收门槛', url: '/articles/how-to-judge-stable-airport/', type: '深度评测', prio: 'P1', comm: '高' },
  { kw: '2026机场研究报告', group: 'J-年份词与长尾词', intent: '信息查询', need: '阅读原创行业与技术研究专题', url: '/research/', type: '支柱页', prio: 'P0', comm: '中' },
  { kw: '2026按量付费备用机场', group: 'J-年份词与长尾词', intent: '交易决策', need: '挑选低成本长期容灾流量包', url: '/price/', type: '数据工具', prio: 'P1', comm: '高' },
  { kw: '2026流媒体4K解锁指南', group: 'J-年份词与长尾词', intent: '信息查询', need: 'Netflix/Disney+/YouTube 区域兼容研究', url: '/articles/streaming-unlock-compatibility-study/', type: '深度评测', prio: 'P1', comm: '中' },
  { kw: '2026 Mihomo配置最佳实践', group: 'J-年份词与长尾词', intent: '信息查询', need: '使用 MRS 规则集与 Sniffer 优化性能', url: '/articles/mihomo-core-deep-dive/', type: '操作教程', prio: 'P1', comm: '低' },
  { kw: '2026 sing-box迁移指南', group: 'J-年份词与长尾词', intent: '信息查询', need: '从旧版配置平滑升级至新版 sing-box', url: '/articles/sing-box-encyclopedia/', type: '操作教程', prio: 'P2', comm: '低' },
  { kw: '2026机场服务评测数据档案', group: 'J-年份词与长尾词', intent: '信息查询', need: '查询结构化品牌与价格核实档案', url: '/brands/', type: '品牌档案', prio: 'P1', comm: '中' },
];

export const KEYWORDS_LEDGER: KeywordRecord[] = SEEDS.map((seed, index) => {
  const meta = CLUSTER_SERP_META[seed.group];
  return {
    keyword_id: `KW-${String(index + 1).padStart(3, '0')}`,
    keyword: seed.kw,
    keyword_group: seed.group,
    search_intent: seed.intent,
    user_need: seed.need,
    primary_url: seed.url,
    secondary_keywords: seed.sec ?? [],
    content_type: seed.type,
    priority: seed.prio,
    commercial_value: seed.comm,
    monthly_search_volume: '未知',
    competition_observation: meta.comp,
    Google_SERP_sample: meta.googleSample,
    Bing_SERP_sample: meta.bingSample,
    competitor_urls: meta.competitors,
    content_gap: meta.gap,
    status: seed.status ?? '已映射上线',
    last_checked: '2026-12-04',
    source: '机场研究所 SEO 关键词工程（2026-12-04 真实 Google SERP 抽样 + 意图聚类）',
  };
});

export const URL_KEYWORD_MAP = [
  { url: '/', primaryKeyword: '机场推荐', intent: '机场推荐首页核心目标页（2026稳定机场、性价比机场与选择指南）' },
  { url: '/recommend/', primaryKeyword: '性价比机场推荐', intent: '按预算与使用场景的性价比机场与梯子推荐专题页' },
  { url: '/ranking/', primaryKeyword: '机场排行榜', intent: '多维度梯队比较与评测框架专题页' },
  { url: '/brands/', primaryKeyword: '机场品牌档案', intent: '结构化品牌数据库与筛选入口' },
  { url: '/speedtest/', primaryKeyword: '机场测评', intent: '五级证据体系、测速方法论与实测记录库' },
  { url: '/price/', primaryKeyword: '机场价格', intent: '套餐价目库、每GB成本计算器与套餐比较器' },
  { url: '/lines/', primaryKeyword: '机场线路', intent: 'IEPL/IPLC/BGP/直连与五大代理协议知识库' },
  { url: '/clients/', primaryKeyword: 'Clash客户端', intent: '客户端与代理内核百科及兼容性查询工具' },
  { url: '/guide/', primaryKeyword: '机场指南', intent: '新手入门、配置教程与故障诊断中心' },
  { url: '/risk/', primaryKeyword: '机场风险', intent: '跑路风险、年付评估、退款政策与替代方案' },
  { url: '/research/', primaryKeyword: '机场研究报告', intent: '原创行业观察与方法论研究报告中心' },
];
