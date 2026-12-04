export type DataVerificationStatus =
  | 'verified-official'
  | 'pending-official-sheet'
  | 'pending-independent-test'
  | 'framework-template';

export interface BrandRecord {
  brand_id: string;
  slug: string;
  rank?: number;
  brand_name: string;
  brand_en?: string;
  logo_monogram: string;
  official_url: string | null;
  affiliate_url?: string;
  coupon_code?: string;
  starting_monthly_price?: number;
  starting_traffic_gb?: number;
  rank_reason?: string;
  is_commercial_partner: boolean;
  commercial_disclosure?: string;
  summary: string;
  positioning: string;
  tier_category: '商业合作档案' | '专线型研究样本' | '中转型研究样本' | '性价比研究样本';
  operation_notes: string;
  line_info: string;
  node_regions: string[];
  supported_protocols: string[];
  client_compatibility: string[];
  ai_service_notes: string;
  streaming_notes: string;
  pros: string[];
  cons: string[];
  suitable_for: string[];
  not_suitable_for: string[];
  data_sources: string[];
  data_status: DataVerificationStatus;
  missing_fields: string[];
  last_verified: string;
}

export const BRANDS: BrandRecord[] = [
  {
    brand_id: 'DB-BRAND-001',
    slug: 'guangnianti',
    rank: 1,
    brand_name: '光年梯',
    brand_en: 'GuangNianTi',
    logo_monogram: 'GN',
    official_url: null,
    affiliate_url: 'https://gnt001.gntvipaff.cc/#/?code=FRrxGbbY',
    coupon_code: 'GNT80',
    starting_monthly_price: 18,
    starting_traffic_gb: 120,
    rank_reason:
      '折前 18 元即可拿到每月 120G 流量，1x 基准下折合每 GB 仅 ¥0.15，在本次入库的 6 家品牌里单位流量成本最低、月度流量冗余最足，叠加优惠码 GNT80 后入手门槛进一步压低，综合性价比与主力适用面排在第一。',
    is_commercial_partner: true,
    commercial_disclosure:
      '本档案包含本站商业合作推广链接与专属优惠码 GNT80（rel="nofollow sponsored noopener"）。折前月付价格与流量已按入库资料核录，实际折后价请以下单页使用优惠码后的实时结算金额为准。',
    summary:
      '本期综合排名第 1 位。折前月付 18 元提供 120G 月流量，是 20 元以内预算区间里单 GB 成本最低（¥0.15/GB）的方案，配合优惠码 GNT80，兼顾了新手试错成本与日常主力流量余量。',
    positioning: '高性价比主力首选 · 20 元内大流量标杆（排名第 1）',
    tier_category: '性价比研究样本',
    operation_notes: '已收录合作直达通道与优惠码 GNT80；折前基础月付档位明确，支持以低周期月付起步验货。',
    line_info: '具体底层节点清单与倍率细则以官网面板实时公示为准（建议首次月付先测晚高峰）。',
    node_regions: ['常见亚太及欧美主力地区（以官网实时列表为准）'],
    supported_protocols: ['主流订阅协议（以官网实时面板为准）'],
    client_compatibility: ['Clash Verge Rev', 'Mihomo', 'Shadowrocket', 'Stash', 'Hiddify / sing-box（按官网订阅格式选择）'],
    ai_service_notes: '建议下单月付后使用美/日/新节点实测 ChatGPT、Claude 与 Gemini 连通性，并关闭本地 IPv6 泄漏。',
    streaming_notes: '建议结合本地宽带晚高峰（20:00–23:30）实测 4K 缓冲与 Netflix 非自制剧解锁状态。',
    pros: [
      '折前 18 元 / 120G（¥0.15/GB），6 家入库品牌中每 GB 基准单价最低',
      '120G 月流量比同价位 100G 或 15 元 50G 方案多出明显缓冲空间，不易月底焦虑',
      '提供专属优惠码 GNT80，进一步降低首月实测门槛',
    ],
    cons: [
      '三网多时段独立测速原始日志尚未归档，晚高峰表现仍需结合自身运营商月付实测',
      '更高流量档位与节点倍率明细需登录官网面板核对',
    ],
    suitable_for: [
      '预算控制在 20 元/月以内，但希望流量宽裕、能当日常主力使用的用户',
      '需要同时兼顾网页查阅、常规高清视频与 AI 工具的理性性价比派',
    ],
    not_suitable_for: [
      '每月只需 10–20G 极轻度流量的纯应急用户（可对比 15 元档或按量包）',
    ],
    data_sources: ['项目方提供品牌入库价目与优惠码资料（2026-12-04）'],
    data_status: 'verified-official',
    missing_fields: ['季付/年付具体档位价目', '各节点倍率明细', '三网晚高峰独立实测原始日志'],
    last_verified: '2026-12-04',
  },
  {
    brand_id: 'DB-BRAND-002',
    slug: 'jilianyun',
    rank: 2,
    brand_name: '极连云',
    brand_en: 'JiLianYun',
    logo_monogram: 'JL',
    official_url: null,
    affiliate_url: 'https://haozevpn02.jlyvipaff.com/#/?code=6aTAi9bW',
    coupon_code: 'JLY888',
    starting_monthly_price: 18,
    starting_traffic_gb: 100,
    rank_reason:
      '折前同样是 18 元月付门槛，提供每月 100G 流量（折合 ¥0.18/GB），紧贴光年梯位列单 GB 成本第二梯队；100G 刚好踩在大多数上班族和学生党的月均舒适线上，叠加优惠码 JLY888 后是极稳妥的主力第二顺位与双机互备首选。',
    is_commercial_partner: true,
    commercial_disclosure:
      '本档案包含本站商业合作推广链接与专属优惠码 JLY888（rel="nofollow sponsored noopener"）。折前价格与月流量已按入库资料核录，实际折后价以官网结算页为准。',
    summary:
      '本期综合排名第 2 位。折前 18 元/月配 100G 流量（¥0.18/GB），配合优惠码 JLY888，在 20 元以内档位中流量规整、门槛友好，既可直接当主力，也适合和光年梯组成低成本「一主一备」。',
    positioning: '均衡主力第二顺位 · 100G 标准月付档（排名第 2）',
    tier_category: '性价比研究样本',
    operation_notes: '已收录合作直达通道与优惠码 JLY888；基础月付结构清晰，无强制年付压力。',
    line_info: '具体线路架构与节点倍率以官网面板实时说明为准。',
    node_regions: ['常见港/日/新/美等主流地区（以官网实时列表为准）'],
    supported_protocols: ['主流订阅协议（以官网实时面板为准）'],
    client_compatibility: ['Clash Verge Rev', 'Mihomo', 'Shadowrocket', 'Stash', 'v2rayN'],
    ai_service_notes: '建议优先在非香港节点测试 ChatGPT / Claude / Gemini，并配置固定 select 策略组。',
    streaming_notes: '建议在晚高峰 21:00 前后用常用终端验证 4K 缓冲与地区解锁。',
    pros: [
      '折前 18 元 / 100G（¥0.18/GB），单位流量成本仅次于光年梯',
      '100G 月额度对绝大多数不常下大文件的日常用户刚好够用不浪费',
      '支持优惠码 JLY888，首月试错成本低',
    ],
    cons: [
      '同等 18 元折前标价下，标称流量比第 1 名光年梯少 20G',
      '三网独立晚高峰测速日志待后续补充归档',
    ],
    suitable_for: [
      '月均消耗 60–100G 的日常办公、学习与 AI 工具用户',
      '希望准备第二家同价位备用服务以防单点故障的用户',
    ],
    not_suitable_for: [
      '每月经常看大量 4K 视频、轻松超过 150G 的重度影音用户',
    ],
    data_sources: ['项目方提供品牌入库价目与优惠码资料（2026-12-04）'],
    data_status: 'verified-official',
    missing_fields: ['季付/年付具体档位价目', '各节点倍率明细', '三网晚高峰独立实测原始日志'],
    last_verified: '2026-12-04',
  },
  {
    brand_id: 'DB-BRAND-003',
    slug: 'kuaili',
    rank: 3,
    brand_name: '快狸',
    brand_en: 'KuaiLi',
    logo_monogram: 'KL',
    official_url: null,
    affiliate_url: 'https://aolaiyun01.kuailiaff.com/#/?code=AFR8PsiY',
    coupon_code: 'kl888',
    starting_monthly_price: 15,
    starting_traffic_gb: 50,
    rank_reason:
      '打折前月付门槛压到 15 元（全场最低起步价档位），每月 50G 流量，叠加优惠码 kl888 后实际月开销更轻。虽然单 GB 成本（¥0.30/GB）高于 18 元百 G 档，但对只刷网页、查资料、轻度用 AI 或买来当备用线路的人来说，绝对月支出最低、零负担，因此排在第三。',
    is_commercial_partner: true,
    commercial_disclosure:
      '本档案包含本站商业合作推广链接与专属优惠码 kl888（rel="nofollow sponsored noopener"）。折前价格与月流量已核录，折后实付以官网结算页为准。',
    summary:
      '本期综合排名第 3 位。折前 15 元/月配 50G 流量，配合优惠码 kl888，主打低起步价的轻量化入门与备用定位，适合月流量不高、不想为多余流量买单的用户。',
    positioning: '15 元低门槛轻度主力 / 优质备用首选（排名第 3）',
    tier_category: '性价比研究样本',
    operation_notes: '已收录合作直达通道与优惠码 kl888；起步月费仅 15 元，试错心理门槛极低。',
    line_info: '具体线路与节点倍率请以官网面板实时信息为准。',
    node_regions: ['常见主流节点地区（以官网实时列表为准）'],
    supported_protocols: ['主流订阅协议（以官网实时面板为准）'],
    client_compatibility: ['Clash Verge Rev', 'Mihomo', 'Shadowrocket', 'Stash', 'Hiddify'],
    ai_service_notes: '50G 流量用来纯跑 ChatGPT/Claude 文字对话与代码补全非常充裕，建议配合规则分流省流量。',
    streaming_notes: '50G 不建议长时间挂 4K 视频，轻度 1080P 观影可按需控制用量。',
    pros: [
      '折前 15 元起步，属于本次 6 家中的最低绝对月费档位之一',
      '支持优惠码 kl888，非常适合新手低成本上手或当主力之外的备用订阅',
      '按 50G 精简配置，配合 Rule 规则分流可满足绝大多数文字办公与学术检索',
    ],
    cons: [
      '折合单 GB 成本 ¥0.30/GB，若月用量经常超过 50G，不如加 3 元直接上光年梯（120G）或极连云（100G）',
      '三网晚高峰独立测速记录待补充',
    ],
    suitable_for: [
      '预算卡在 15 元以内、主要用来查文献/写代码/用 AI 对话的轻度用户',
      '已经有一家主力机场，需要低月费第二线路防断网的上班族',
    ],
    not_suitable_for: [
      '习惯每天刷数小时 YouTube 4K 或频繁下载大文件的重度流量用户',
    ],
    data_sources: ['项目方提供品牌入库价目与优惠码资料（2026-12-04）'],
    data_status: 'verified-official',
    missing_fields: ['季付/年付具体档位价目', '各节点倍率明细', '三网晚高峰独立实测原始日志'],
    last_verified: '2026-12-04',
  },
  {
    brand_id: 'DB-BRAND-004',
    slug: 'sujie',
    rank: 4,
    brand_name: '速界',
    brand_en: 'SpeedWorld',
    logo_monogram: 'SJ',
    official_url: null,
    affiliate_url: 'https://pygllc.speedworldaff.cc/#/?code=7s0EsI7w',
    coupon_code: 'sujie888',
    starting_monthly_price: 15,
    starting_traffic_gb: 50,
    rank_reason:
      '与快狸同处折前 15 元 / 50G 的轻量起步梯队（¥0.30/GB），提供优惠码 sujie888。排在第四位主要是作为 15 元档的平行对比与互备选项：如果你本地宽带测试快狸表现一般，可以无缝切换到同价位的速界做对照。',
    is_commercial_partner: true,
    commercial_disclosure:
      '本档案包含本站商业合作推广链接与专属优惠码 sujie888（rel="nofollow sponsored noopener"）。折前价格与月流量已核录，折后实付以官网为准。',
    summary:
      '本期综合排名第 4 位。折前 15 元/月配 50G 流量，叠加优惠码 sujie888，与快狸构成 15 元轻量档的双选组合，适合小流量日常或作为主力线路的低成本冗余备份。',
    positioning: '15 元轻量档双选备选 · 低负担容灾方案（排名第 4）',
    tier_category: '性价比研究样本',
    operation_notes: '已收录合作直达通道与优惠码 sujie888；月付门槛友好，适合按月灵活体验。',
    line_info: '具体线路架构与节点倍率请以官网实时说明为准。',
    node_regions: ['常见主流节点地区（以官网实时列表为准）'],
    supported_protocols: ['主流订阅协议（以官网实时面板为准）'],
    client_compatibility: ['Clash Verge Rev', 'Mihomo', 'Shadowrocket', 'Stash', 'Hiddify'],
    ai_service_notes: '轻度文字型 AI 对话和网页搜索耗流极低，50G 月额可稳定覆盖全月。',
    streaming_notes: '适合偶发观影，重度 4K 流媒体建议优先考虑 100G–120G 档位。',
    pros: [
      '折前 15 元低门槛起步，配专属优惠码 sujie888',
      '与第 3 名快狸同档位形成互备，便于不同地区电信/联通/移动用户横向择优',
      '月付试错风险极低，无需一次掏出大额年费',
    ],
    cons: [
      '单 GB 基准成本 ¥0.30/GB，在大流量场景下性价比不及 18 元 100G–120G 档位',
      '三网独立晚高峰实测原始日志待补充',
    ],
    suitable_for: [
      '想把单月试错预算压在 15 元以内的轻量上网用户',
      '需要在 15 元档多留一个备用渠道的谨慎型消费者',
    ],
    not_suitable_for: [
      '月流量稳定超过 80G 的重度影音或大文件同步用户',
    ],
    data_sources: ['项目方提供品牌入库价目与优惠码资料（2026-12-04）'],
    data_status: 'verified-official',
    missing_fields: ['季付/年付具体档位价目', '各节点倍率明细', '三网晚高峰独立实测原始日志'],
    last_verified: '2026-12-04',
  },
  {
    brand_id: 'DB-BRAND-005',
    slug: 'bianyuanjiedian',
    rank: 5,
    brand_name: '边缘节点',
    brand_en: 'EdgeNova',
    logo_monogram: 'EN',
    official_url: null,
    affiliate_url: 'https://wep.edgenovaaff.com/#/?code=4wmwcLDL',
    coupon_code: 'xk808',
    starting_monthly_price: 25,
    starting_traffic_gb: 100,
    rank_reason:
      '折前 25 元 / 100G（折合 ¥0.25/GB），起步价在本次 6 家品牌中最高（比前两名贵 7 元/月，比 15 元档贵 10 元/月）。从纯价格门槛看它不占便宜，因此排在第五；但对于预算本身就在 25–30 元档、更看重错峰分流人群（避免全挤在最低价档）且能用优惠码 xk808 降低实付的用户，它依然有独立配置价值。',
    is_commercial_partner: true,
    commercial_disclosure:
      '本档案包含本站商业合作推广链接与专属优惠码 xk808（rel="nofollow sponsored noopener"）。折前价格与月流量已核录，折后实付以官网结算页为准。',
    summary:
      '本期综合排名第 5 位。折前 25 元/月配 100G 流量（¥0.25/GB），提供优惠码 xk808。定价高于 15–18 元亲民档，面向预算略宽裕、愿意用适度溢价换取不同上游选择的用户。',
    positioning: '25 元进阶档 · 100G 差异化备选（排名第 5）',
    tier_category: '中转型研究样本',
    operation_notes: '已收录合作直达通道与优惠码 xk808；定位略高于入门低价档。',
    line_info: '具体线路级别、节点数量与倍率规则请以官网实时面板为准。',
    node_regions: ['常见主力国家与地区（以官网实时列表为准）'],
    supported_protocols: ['主流订阅协议（以官网实时面板为准）'],
    client_compatibility: ['Clash Verge Rev', 'Mihomo', 'Shadowrocket', 'Stash', 'v2rayN'],
    ai_service_notes: '较高定价档位通常有助于筛掉部分极低价羊毛流量，具体 AI 节点纯净度建议月付后实测确认。',
    streaming_notes: '100G 额度兼顾日常办公与中度 1080P/4K 流媒体需求。',
    pros: [
      '100G 月流量规整，折合单 GB ¥0.25 仍低于 15 元 50G 档的 ¥0.30/GB',
      '25 元档位天然与超低价拥挤池错开，适合追求差异化上游的用户',
      '支持优惠码 xk808 抵扣，可缩短与 18 元档的实付差距',
    ],
    cons: [
      '折前 25 元起步价是 6 家中最高，单看标价流量比不及光年梯（18元120G）与极连云（18元100G）',
      '缺少公开的独立三网晚高峰实测对比数据来验证溢价回报率，建议先月付验货',
    ],
    suitable_for: [
      '月预算在 25–30 元区间、不执着于最低标价而想多测一家中档服务的用户',
      '希望主力与备用拉开价位梯度、避免同质化低价池的用户',
    ],
    not_suitable_for: [
      '对月费高度敏感、追求极致每 GB 低价的学生党或纯省钱派',
    ],
    data_sources: ['项目方提供品牌入库价目与优惠码资料（2026-12-04）'],
    data_status: 'verified-official',
    missing_fields: ['季付/年付具体档位价目', '各节点倍率明细', '三网晚高峰独立实测原始日志'],
    last_verified: '2026-12-04',
  },
  {
    brand_id: 'DB-BRAND-006',
    slug: 'kexinyun',
    rank: 6,
    brand_name: '可信云',
    brand_en: 'KeXinYun',
    logo_monogram: 'KX',
    official_url: null,
    affiliate_url: 'https://everett7623.kosingaff.com//#/?code=4PQnpXx6',
    coupon_code: 'kxy80',
    starting_monthly_price: 15,
    starting_traffic_gb: 60,
    rank_reason:
      '折前 15 元提供每月 60G 流量（折合 ¥0.25/GB），配合优惠码 kxy80。单看 15 元档它比 50G 多出 10G，但与 18 元直接翻倍到 100G–120G 的前两名相比，多花 3 元就能多拿 40–60G 流量，因此在本期 6 家综合排序中放在第六位，作为 15 元轻量区间里的补充备选。',
    is_commercial_partner: true,
    commercial_disclosure:
      '本档案包含本站商业合作推广链接与专属优惠码 kxy80（rel="nofollow sponsored noopener"）。折前价格与月流量已核录，折后实付以官网结算页为准。',
    summary:
      '本期综合排名第 6 位。折前 15 元/月配 60G 流量（¥0.25/GB），提供优惠码 kxy80，在 15 元起步档中略多出 10G 流量余量，适合作为轻度上网的补充候选池。',
    positioning: '15 元 60G 补充备选档（排名第 6）',
    tier_category: '性价比研究样本',
    operation_notes: '已收录合作直达通道与优惠码 kxy80；基础月付 15 元起步，门槛亲民。',
    line_info: '具体线路架构与节点倍率以官网面板实时公示为准。',
    node_regions: ['常见主流节点地区（以官网实时列表为准）'],
    supported_protocols: ['主流订阅协议（以官网实时面板为准）'],
    client_compatibility: ['Clash Verge Rev', 'Mihomo', 'Shadowrocket', 'Stash', 'Hiddify'],
    ai_service_notes: '60G 月额足以支撑日常 AI 对话与检索，具体解锁表现以月付实测为准。',
    streaming_notes: '偏向轻量浏览与偶发视频观看，重度 4K 建议上 100G+ 档位。',
    pros: [
      '同为折前 15 元起步，每月给到 60G（比 50G 档多 20% 流量余量，单 GB 降至 ¥0.25）',
      '支持优惠码 kxy80，首次月付试错成本低',
    ],
    cons: [
      '加 3 元预算即可触及 100G–120G 的前两名方案，夹在中间档位时容易被 18 元档分流',
      '综合推荐顺位靠后，且尚待补充三网晚高峰独立实测数据',
    ],
    suitable_for: [
      '预算严格锁死在 15 元/月以内，又想比 50G 稍微多 10G 缓冲空间的用户',
      '需要低月费应急备用的轻度用户',
    ],
    not_suitable_for: [
      '愿意多花 3 元直接一步到位买 100G–120G 主力流量的用户',
    ],
    data_sources: ['项目方提供品牌入库价目与优惠码资料（2026-12-04）'],
    data_status: 'verified-official',
    missing_fields: ['季付/年付具体档位价目', '各节点倍率明细', '三网晚高峰独立实测原始日志'],
    last_verified: '2026-12-04',
  },
  {
    brand_id: 'DB-BRAND-007',
    slug: 'muguang-jiasu',
    brand_name: '暮光加速',
    brand_en: 'Twilight / Muguang',
    logo_monogram: 'MG',
    official_url: null,
    affiliate_url: 'https://varnexa.twilightaff.com/#/?code=L55yOIBo',
    is_commercial_partner: true,
    commercial_disclosure:
      '本档案包含本站商业合作推广链接（rel="nofollow sponsored noopener"）。具体套餐价格与线路实测指标待导入官方公开资料后补充。',
    summary:
      '机场研究所历史建档的商业合作推广品牌（未纳入本期 6 家实价榜单排序，因官方月付套餐明细尚未录入）。',
    positioning: '商业合作推广档案（套餐价目待核实）',
    tier_category: '商业合作档案',
    operation_notes: '已确认合作推广入口；运营主体历史与套餐细则待核实归档。',
    line_info: '待核实官方公开线路说明。',
    node_regions: ['待核实官方节点列表'],
    supported_protocols: ['待核实官方协议支持列表'],
    client_compatibility: ['待核实官方订阅格式'],
    ai_service_notes: '尚未开展独立实测，暂不承诺 AI 解锁表现。',
    streaming_notes: '尚未开展独立实测，暂不承诺流媒体解锁表现。',
    pros: ['已建立直达合作推广入口，按统一规范披露商业关系'],
    cons: ['暂缺官方实时套餐价目表与三网实测记录，未进入本期 1–6 名实价榜单'],
    suitable_for: ['希望自行访问官网核对最新套餐并月付试用的用户'],
    not_suitable_for: ['要求先看明确月付标价与每 GB 对比后再决定是否点击的用户'],
    data_sources: ['项目商业合作配置记录（2026-12-04）'],
    data_status: 'pending-official-sheet',
    missing_fields: ['官方公开套餐价格与流量', '倍率与重置规则', '三网晚高峰独立实测记录'],
    last_verified: '2026-12-04',
  },
];

export const RANKED_BRANDS = BRANDS.filter((b) => typeof b.rank === 'number').sort(
  (a, b) => (a.rank ?? 99) - (b.rank ?? 99)
);

export function getBrandBySlug(slug: string): BrandRecord | undefined {
  return BRANDS.find((b) => b.slug === slug);
}
