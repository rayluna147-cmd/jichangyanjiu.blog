import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';
import { SITE_CONFIG } from '@config/site';

export async function GET(context: APIContext) {
  const articles = await getCollection('articles', ({ data }) => !data.draft);
  const reports = await getCollection('research', ({ data }) => !data.draft);

  const items = [
    ...articles.map((a) => ({
      title: a.data.title,
      pubDate: new Date(a.data.pubDate),
      description: a.data.description,
      link: `/articles/${a.id}/`,
    })),
    ...reports.map((r) => ({
      title: `[研究报告] ${r.data.title}`,
      pubDate: new Date(r.data.pubDate),
      description: r.data.description,
      link: `/research/${r.id}/`,
    })),
  ].sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());

  return rss({
    title: `${SITE_CONFIG.brandZh} (${SITE_CONFIG.brandEn})`,
    description: SITE_CONFIG.description,
    site: context.site ?? SITE_CONFIG.domain,
    items,
    customData: `<language>${SITE_CONFIG.language}</language>`,
  });
}
