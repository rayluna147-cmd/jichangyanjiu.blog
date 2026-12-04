import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { BRANDS } from '@data/brands';
import { CLIENTS } from '@data/clients';
import { LINES_AND_PROTOCOLS } from '@data/protocols';
import { RISK_OBSERVATIONS } from '@data/risks';

export const GET: APIRoute = async () => {
  const articles = await getCollection('articles', ({ data }) => !data.draft);
  const reports = await getCollection('research', ({ data }) => !data.draft);

  const items = [
    ...articles.map((a) => ({
      title: a.data.title,
      url: `/articles/${a.id}/`,
      category: a.data.category,
      description: a.data.description,
      keywords: [a.data.primaryKeyword, ...a.data.secondaryKeywords, ...a.data.tags],
    })),
    ...reports.map((r) => ({
      title: r.data.title,
      url: `/research/${r.id}/`,
      category: '研究报告',
      description: r.data.description,
      keywords: [r.data.reportCode, r.data.primaryKeyword, ...r.data.tags],
    })),
    ...BRANDS.map((b) => ({
      title: `${b.brand_name}（品牌档案）`,
      url: `/brands/${b.slug}/`,
      category: '品牌档案',
      description: b.summary,
      keywords: [b.brand_name, b.brand_en ?? '', b.tier_category, ...b.supported_protocols],
    })),
    ...CLIENTS.map((c) => ({
      title: `${c.name} — ${c.type}`,
      url: `/clients/${c.slug}/`,
      category: '客户端百科',
      description: c.positioning,
      keywords: [c.name, ...c.platforms, ...c.protocols, ...c.config_formats],
    })),
    ...LINES_AND_PROTOCOLS.map((p) => ({
      title: p.name,
      url: `/lines/#${p.slug}`,
      category: p.category,
      description: p.summary,
      keywords: [p.name, p.short_tag, p.category],
    })),
    ...RISK_OBSERVATIONS.map((rk) => ({
      title: rk.title,
      url: `/risk/#${rk.risk_id}`,
      category: '风险观察',
      description: rk.problem,
      keywords: [rk.risk_id, rk.category, rk.severity],
    })),
  ];

  return new Response(JSON.stringify(items), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
