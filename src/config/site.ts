export interface NavItem {
  label: string;
  href: string;
  code: string;
  description: string;
}

export const SITE_CONFIG = {
  brandZh: '机场研究所',
  brandEn: 'Jichang Research',
  domain: 'https://jichangyanjiu.blog',
  slogan: '研究机场服务，读懂线路技术，找到适合自己的选择。',
  description:
    '机场研究所（Jichang Research）是专注机场服务研究、线路技术、品牌评测、价格数据档案与代理客户端百科的中文科技研究平台。',
  language: 'zh-CN',
  locale: 'zh_CN',
  foundedDate: '2026-12-04',
  // 生产上线配置（已获授权开启正式公开索引与 IndexNow 推送）
  environment: {
    mode: 'production' as 'development' | 'production',
    indexable: true,
    allowIndexNowSubmit: true,
  },
  contact: {
    email: 'research@jichangyanjiu.blog',
    correctionsEmail: 'corrections@jichangyanjiu.blog',
  },
  // 商业合作主推配置（与独立评测严格分离）
  commercialPartner: {
    brandId: 'muguang-jiasu',
    brandName: '暮光加速',
    affiliateUrl: 'https://varnexa.twilightaff.com/#/?code=L55yOIBo',
    disclosureLabel: '商业合作推广',
    disclosureNote:
      '本站包含商业合作推广链接，点击注册或购买可能为本站带来佣金收益。所有合作推广均显著标注，并与独立评测及数据档案严格分离。',
    rel: 'nofollow sponsored noopener',
    target: '_blank',
  },
  primaryNav: [
    { label: '首页', href: '/', code: '00', description: '研究总览与检索入口' },
    { label: '机场推荐', href: '/recommend/', code: '01', description: '按预算与场景的理性选择' },
    { label: '品牌档案', href: '/brands/', code: '02', description: '结构化品牌与套餐数据库' },
    { label: '测试研究', href: '/speedtest/', code: '03', description: '评测方法、实测记录与证据体系' },
    { label: '价格数据库', href: '/price/', code: '04', description: '月/季/年/一次性成本与计算器' },
    { label: '线路协议', href: '/lines/', code: '05', description: 'IEPL/IPLC/BGP 与代理协议原理' },
    { label: '客户端百科', href: '/clients/', code: '06', description: '客户端、内核与兼容性查询' },
    { label: '教程中心', href: '/guide/', code: '07', description: '新手入门、配置与故障排查' },
    { label: '风险观察', href: '/risk/', code: '08', description: '跑路风险、年付评估与替代方案' },
    { label: '研究报告', href: '/research/', code: '09', description: '原创行业观察与专题报告' },
  ] as NavItem[],
} as const;
