export interface RiskObservationRecord {
  risk_id: string;
  title: string;
  category: '跑路风险' | '年付风险' | '退款政策' | '域名与订阅' | '隐私与安全' | '替代方案';
  severity: '高关注' | '中关注' | '常态防范';
  problem: string;
  risk_source: string;
  evidence_basis: string;
  scope: string;
  unconfirmed_boundary: string;
  user_actions: string[];
  alternatives: string[];
  next_review_date: string;
  related_article_slug: string;
}

export const RISK_OBSERVATIONS: RiskObservationRecord[] = [
  {
    risk_id: 'RSK-2026-001',
    title: '长周期大额年付/两年付促销的资金沉没风险',
    category: '年付风险',
    severity: '高关注',
    problem: '部分服务商在缺少长期透明运营记录的情况下，以极低折扣推销年付、两年付甚至「永久套餐」，一旦服务中断或主体失联，用户难以追回剩余费用。',
    risk_source: '跨境代理服务普遍缺乏传统消费担保与第三方托管机制，且运营成本随上游专线带宽波动，低价长周期预售可能带来现金流错配。',
    evidence_basis: 'E-编辑分析 + B-第三方行业长期观察（多起历史服务关停案例均伴随大额年付清仓促销，但不构成对任意单一品牌的指控）。',
    scope: '所有计划一次性支付超过 3 个月以上费用的个人及团队用户。',
    unconfirmed_boundary: '无法仅凭「提供年付优惠」就断定某服务商必然跑路，需结合运营时长、上游稳定性与历史口碑综合判断。',
    user_actions: [
      '首次接触任何品牌时，优先选择月付或小额按量套餐完成至少 1 个完整账期验证',
      '将年度预算拆分为「主力月付/季付 + 独立备用按量」，避免单一供应商集中风险',
      '保存订单凭证、官网公告截图与工单沟通记录',
    ],
    alternatives: ['月付主力 + 不限时按量备用组合', '具备完整透明条款的合规国际网络工具或自建方案'],
    next_review_date: '2027-01-15',
    related_article_slug: 'airport-exit-scam-risk-checklist',
  },
  {
    risk_id: 'RSK-2026-002',
    title: '官网域名失联、订阅链接失效与「误判跑路」的区分',
    category: '域名与订阅',
    severity: '中关注',
    problem: '当用户遇到官网打不开或客户端无法更新订阅时，容易直接恐慌并误以为服务商跑路，或反之忽视真正的停服信号。',
    risk_source: '常见原因包括：主域名遭遇解析干扰、SSL 证书过期、面板上游维护、CDN 故障，以及极少数情况下的主体停止运营。',
    evidence_basis: 'E-编辑分析 + B-网络运维基础原理。',
    scope: '所有通过订阅链接管理节点的机场用户。',
    unconfirmed_boundary: '短期（24–72 小时内）域名访问异常与单一节点离线均不足以作为「跑路」的充分证据。',
    user_actions: [
      '提前记录官方永久发布页、公告频道或备用邮件通知渠道',
      '区分「官网打不开」与「现有已缓存节点是否仍可连通」',
      '定期导出本地可用配置副本，避免过度依赖单一在线订阅地址',
    ],
    alternatives: ['维护至少 2 家不同上游线路的独立服务', '本地保留经校验的应急配置'],
    next_review_date: '2027-01-15',
    related_article_slug: 'airport-risks-precautions-alternatives',
  },
  {
    risk_id: 'RSK-2026-003',
    title: '免费机场与来历不明共享节点的隐私与安全边界',
    category: '隐私与安全',
    severity: '高关注',
    problem: '部分免费节点或来源不明的公开订阅存在流量审计、DNS 劫持、中间人替换或恶意注入风险，同时伴随极高的 IP 污染率。',
    risk_source: '免费服务缺乏可持续的带宽付费来源，运维主体匿名且无服务协议约束。',
    evidence_basis: 'B-网络安全基本原理 + E-编辑分析。',
    scope: '使用免费节点登录网银、工作邮箱、AI 账号、SSH 或敏感管理后台的用户。',
    unconfirmed_boundary: '并非所有公益或测试节点都存在恶意行为，但在无审计能力的情况下，普通用户无法验证中转/落地节点的真实日志策略。',
    user_actions: [
      '严禁在来历不明的免费节点上明文传输敏感信息或登录核心财务/工作账号',
      '确保所有敏感业务强制使用端到端 HTTPS/TLS 或 SSH 校验主机指纹',
      '注意高共享度节点极易触发 ChatGPT/Claude 风控与账号封禁',
    ],
    alternatives: ['付费合规线路', '针对高隐私需求的独立 VPS 自建协议'],
    next_review_date: '2027-01-15',
    related_article_slug: 'airport-risks-precautions-alternatives',
  },
];
