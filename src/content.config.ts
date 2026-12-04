import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const faqItemSchema = z.object({
  question: z.string(),
  answer: z.string(),
});

const referenceItemSchema = z.object({
  title: z.string(),
  url: z.string().optional(),
  sourceType: z.enum(['official', 'third-party', 'independent-test', 'user-feedback', 'editorial']),
  note: z.string().optional(),
});

const evidenceItemSchema = z.object({
  claim: z.string(),
  sourceLevel: z.enum(['A-官方资料', 'B-第三方资料', 'C-独立实测', 'D-用户反馈', 'E-编辑分析']),
  verificationStatus: z.enum(['已核实', '待补充实测', '存在限制']),
  detail: z.string(),
});

const baseArticleSchema = z.object({
  articleId: z.string(),
  title: z.string(),
  description: z.string(),
  category: z.enum([
    '机场推荐',
    '测试研究',
    '价格研究',
    '线路协议',
    '客户端百科',
    '教程中心',
    '风险观察',
    '研究报告',
  ]),
  pillar: z.enum(['recommend', 'reviews', 'price', 'lines', 'clients', 'guide', 'risk', 'research']),
  tags: z.array(z.string()),
  author: z.string().default('机场研究所编辑部'),
  pubDate: z.string(),
  updatedDate: z.string(),
  featured: z.boolean().default(false),
  draft: z.boolean().default(false),
  primaryKeyword: z.string(),
  secondaryKeywords: z.array(z.string()).default([]),
  readingTimeMin: z.number().optional(),
  researchScope: z.string().optional(),
  directAnswer: z.string(),
  relatedSlugs: z.array(z.string()).default([]),
  faq: z.array(faqItemSchema).default([]),
  references: z.array(referenceItemSchema).default([]),
  evidence: z.array(evidenceItemSchema).default([]),
  reviewStatus: z.enum(['编辑部复核通过', '持续追踪更新', '待补充实测样本']).default('编辑部复核通过'),
});

const articles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articles' }),
  schema: baseArticleSchema,
});

const research = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/research' }),
  schema: baseArticleSchema.extend({
    reportCode: z.string(),
    methodology: z.string(),
    dataLimitation: z.string(),
  }),
});

export const collections = {
  articles,
  research,
};
