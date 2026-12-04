export interface PackageRecord {
  package_id: string;
  rank: number;
  brand_id: string;
  brand_slug: string;
  brand_name: string;
  package_name: string;
  monthly_price: number | null;
  quarterly_price: number | null;
  annual_price: number | null;
  one_time_price: number | null;
  currency: 'CNY' | 'USD';
  traffic_gb: number | null;
  traffic_reset: string;
  multiplier: string;
  device_limit: string;
  protocol: string;
  line_description: string;
  coupon_code?: string;
  affiliate_url?: string;
  package_features: string[];
  source_url: string | null;
  last_verified: string;
  verification_note: string;
}

/**
 * 套餐数据库（严格按入库资料核录：折前月付价格与月流量均来自实际提供资料，未提供的季付/年付/一次性保持 null）
 * 价格展示统一顺序：月付 → 季付 → 年付 → 一次性
 */
export const PACKAGES: PackageRecord[] = [
  {
    package_id: 'PKG-001',
    rank: 1,
    brand_id: 'DB-BRAND-001',
    brand_slug: 'guangnianti',
    brand_name: '光年梯',
    package_name: '光年梯 · 基础月付 120G（折前）',
    monthly_price: 18,
    quarterly_price: null,
    annual_price: null,
    one_time_price: null,
    currency: 'CNY',
    traffic_gb: 120,
    traffic_reset: '按月重置（具体重置日以官网条款为准）',
    multiplier: '1x 基准测算（高倍率节点以面板为准）',
    device_limit: '以官网实时条款为准',
    protocol: '主流订阅协议（Clash/Shadowrocket 等）',
    line_description: '以官网实时节点清单为准',
    coupon_code: 'GNT80',
    affiliate_url: 'https://gnt001.gntvipaff.cc/#/?code=FRrxGbbY',
    package_features: ['折前 ¥18/月', '120G 月流量', '基准 ¥0.15/GB 全场最低', '专属优惠码 GNT80'],
    source_url: 'https://gnt001.gntvipaff.cc/#/?code=FRrxGbbY',
    last_verified: '2026-12-04',
    verification_note: '折前月付价格与月流量已核录；使用优惠码 GNT80 后的折后实付以结算页为准。',
  },
  {
    package_id: 'PKG-002',
    rank: 2,
    brand_id: 'DB-BRAND-002',
    brand_slug: 'jilianyun',
    brand_name: '极连云',
    package_name: '极连云 · 标准月付 100G（折前）',
    monthly_price: 18,
    quarterly_price: null,
    annual_price: null,
    one_time_price: null,
    currency: 'CNY',
    traffic_gb: 100,
    traffic_reset: '按月重置（具体重置日以官网条款为准）',
    multiplier: '1x 基准测算（高倍率节点以面板为准）',
    device_limit: '以官网实时条款为准',
    protocol: '主流订阅协议（Clash/Shadowrocket 等）',
    line_description: '以官网实时节点清单为准',
    coupon_code: 'JLY888',
    affiliate_url: 'https://haozevpn02.jlyvipaff.com/#/?code=6aTAi9bW',
    package_features: ['折前 ¥18/月', '100G 月流量', '基准 ¥0.18/GB', '专属优惠码 JLY888'],
    source_url: 'https://haozevpn02.jlyvipaff.com/#/?code=6aTAi9bW',
    last_verified: '2026-12-04',
    verification_note: '折前月付价格与月流量已核录；使用优惠码 JLY888 后的折后实付以结算页为准。',
  },
  {
    package_id: 'PKG-003',
    rank: 3,
    brand_id: 'DB-BRAND-003',
    brand_slug: 'kuaili',
    brand_name: '快狸',
    package_name: '快狸 · 轻量月付 50G（折前）',
    monthly_price: 15,
    quarterly_price: null,
    annual_price: null,
    one_time_price: null,
    currency: 'CNY',
    traffic_gb: 50,
    traffic_reset: '按月重置（具体重置日以官网条款为准）',
    multiplier: '1x 基准测算（高倍率节点以面板为准）',
    device_limit: '以官网实时条款为准',
    protocol: '主流订阅协议（Clash/Shadowrocket 等）',
    line_description: '以官网实时节点清单为准',
    coupon_code: 'kl888',
    affiliate_url: 'https://aolaiyun01.kuailiaff.com/#/?code=AFR8PsiY',
    package_features: ['折前 ¥15/月低门槛', '50G 月流量', '基准 ¥0.30/GB', '专属优惠码 kl888'],
    source_url: 'https://aolaiyun01.kuailiaff.com/#/?code=AFR8PsiY',
    last_verified: '2026-12-04',
    verification_note: '折前月付价格与月流量已核录；使用优惠码 kl888 后的折后实付以结算页为准。',
  },
  {
    package_id: 'PKG-004',
    rank: 4,
    brand_id: 'DB-BRAND-004',
    brand_slug: 'sujie',
    brand_name: '速界',
    package_name: '速界 · 轻量月付 50G（折前）',
    monthly_price: 15,
    quarterly_price: null,
    annual_price: null,
    one_time_price: null,
    currency: 'CNY',
    traffic_gb: 50,
    traffic_reset: '按月重置（具体重置日以官网条款为准）',
    multiplier: '1x 基准测算（高倍率节点以面板为准）',
    device_limit: '以官网实时条款为准',
    protocol: '主流订阅协议（Clash/Shadowrocket 等）',
    line_description: '以官网实时节点清单为准',
    coupon_code: 'sujie888',
    affiliate_url: 'https://pygllc.speedworldaff.cc/#/?code=7s0EsI7w',
    package_features: ['折前 ¥15/月低门槛', '50G 月流量', '基准 ¥0.30/GB', '专属优惠码 sujie888'],
    source_url: 'https://pygllc.speedworldaff.cc/#/?code=7s0EsI7w',
    last_verified: '2026-12-04',
    verification_note: '折前月付价格与月流量已核录；使用优惠码 sujie888 后的折后实付以结算页为准。',
  },
  {
    package_id: 'PKG-005',
    rank: 5,
    brand_id: 'DB-BRAND-005',
    brand_slug: 'bianyuanjiedian',
    brand_name: '边缘节点',
    package_name: '边缘节点 · 进阶月付 100G（折前）',
    monthly_price: 25,
    quarterly_price: null,
    annual_price: null,
    one_time_price: null,
    currency: 'CNY',
    traffic_gb: 100,
    traffic_reset: '按月重置（具体重置日以官网条款为准）',
    multiplier: '1x 基准测算（高倍率节点以面板为准）',
    device_limit: '以官网实时条款为准',
    protocol: '主流订阅协议（Clash/Shadowrocket 等）',
    line_description: '以官网实时节点清单为准',
    coupon_code: 'xk808',
    affiliate_url: 'https://wep.edgenovaaff.com/#/?code=4wmwcLDL',
    package_features: ['折前 ¥25/月', '100G 月流量', '基准 ¥0.25/GB', '专属优惠码 xk808'],
    source_url: 'https://wep.edgenovaaff.com/#/?code=4wmwcLDL',
    last_verified: '2026-12-04',
    verification_note: '折前月付价格与月流量已核录；使用优惠码 xk808 后的折后实付以结算页为准。',
  },
  {
    package_id: 'PKG-006',
    rank: 6,
    brand_id: 'DB-BRAND-006',
    brand_slug: 'kexinyun',
    brand_name: '可信云',
    package_name: '可信云 · 轻量月付 60G（折前）',
    monthly_price: 15,
    quarterly_price: null,
    annual_price: null,
    one_time_price: null,
    currency: 'CNY',
    traffic_gb: 60,
    traffic_reset: '按月重置（具体重置日以官网条款为准）',
    multiplier: '1x 基准测算（高倍率节点以面板为准）',
    device_limit: '以官网实时条款为准',
    protocol: '主流订阅协议（Clash/Shadowrocket 等）',
    line_description: '以官网实时节点清单为准',
    coupon_code: 'kxy80',
    affiliate_url: 'https://everett7623.kosingaff.com//#/?code=4PQnpXx6',
    package_features: ['折前 ¥15/月', '60G 月流量', '基准 ¥0.25/GB', '专属优惠码 kxy80'],
    source_url: 'https://everett7623.kosingaff.com//#/?code=4PQnpXx6',
    last_verified: '2026-12-04',
    verification_note: '折前月付价格与月流量已核录；使用优惠码 kxy80 后的折后实付以结算页为准。',
  },
];

export interface PriceHistoryRecord {
  history_id: string;
  brand_id: string;
  brand_name: string;
  package_name: string;
  historical_price: number | null;
  current_price: number | null;
  billing_cycle: 'monthly' | 'quarterly' | 'annual' | 'one_time';
  recorded_at: string;
  price_change_note: string;
  source: string;
}

export const PRICE_HISTORY: PriceHistoryRecord[] = [];

export function formatPrice(price: number | null, currency: 'CNY' | 'USD' = 'CNY'): string {
  if (price === null || Number.isNaN(price)) return '待核实';
  const symbol = currency === 'CNY' ? '¥' : '$';
  return `${symbol}${price.toFixed(2).replace(/\.00$/, '')}`;
}

export function calcCostPerGB(price: number | null, trafficGb: number | null, multiplier = 1): number | null {
  if (price === null || trafficGb === null || trafficGb <= 0 || multiplier <= 0) return null;
  const effectiveGb = trafficGb / multiplier;
  return Number((price / effectiveGb).toFixed(4));
}
