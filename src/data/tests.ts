export type EvidenceSourceLevel =
  | 'A-官方资料'
  | 'B-第三方资料'
  | 'C-独立实测'
  | 'D-用户反馈'
  | 'E-编辑分析';

export interface TestRecord {
  test_id: string;
  target_brand_id: string;
  target_brand_name: string;
  test_date: string;
  time_window: string;
  region: string;
  isp: string;
  device: string;
  client_and_core: string;
  methodology: string;
  tools: string[];
  results_summary: string;
  raw_log_ref: string | null;
  proves: string;
  does_not_prove: string;
  limitations: string;
  status: 'verified-log' | 'scheduled-pending';
}

export const EVIDENCE_LEVELS: {
  code: EvidenceSourceLevel;
  title: string;
  definition: string;
  usageRule: string;
}[] = [
  {
    code: 'A-官方资料',
    title: '官方公开资料',
    definition: '服务商官网页面、公开套餐说明、官方公告、服务条款与退款政策原文。',
    usageRule: '仅代表服务商单方宣称，用于记录套餐与规则，不直接等同于实际网络表现。',
  },
  {
    code: 'B-第三方资料',
    title: '可核查第三方公开资料',
    definition: '开源协议文档、客户端官方仓库发布日志、公开网络路由/ASN 数据库与第三方研究报告。',
    usageRule: '必须注明来源机构或项目仓库与核查日期，便于读者复核。',
  },
  {
    code: 'C-独立实测',
    title: '本站独立实测记录',
    definition: '在明确记录时间、地区、运营商、客户端与测试工具条件下取得的原始测试数据。',
    usageRule: '未实际执行测试时严禁标注「亲测」；任何历史实测均保留时间戳，不以新记录覆盖旧记录。',
  },
  {
    code: 'D-用户反馈',
    title: '用户提交体验反馈',
    definition: '来自真实用户的服务体验、故障上报或工单沟通反馈。',
    usageRule: '必须标注提交时间及「未独立验证/已交叉验证」状态，严禁凭单一反馈定性品牌跑路。',
  },
  {
    code: 'E-编辑分析',
    title: '编辑部综合分析判断',
    definition: '研究编辑基于 A–D 类资料进行的逻辑推理、成本测算与风险评估。',
    usageRule: '必须清晰呈现推理前提与边界条件，与客观事实严格区分。',
  },
];

/**
 * 独立实测记录库
 * 严格原则：当前环境尚未开展真实三网实测，数组保持为空，不编造测速数字、延迟、解锁率或稳定率。
 */
export const TEST_RECORDS: TestRecord[] = [];
