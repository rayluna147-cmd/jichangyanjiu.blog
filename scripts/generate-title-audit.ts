import fs from 'node:fs';
import path from 'node:path';
import { URL_KEYWORD_MAP } from '../src/data/keywords.ts';

const distDir = path.resolve('dist');
const outFile = path.resolve('docs/seo/title-audit.csv');

function walkHtml(dir: string, acc: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'pagefind') continue;
      walkHtml(full, acc);
    } else if (entry.name.endsWith('.html')) {
      acc.push(full);
    }
  }
  return acc;
}

function csvEscape(val: string): string {
  const clean = val.replace(/\r?\n/g, ' ').replace(/\s+/g, ' ').trim();
  return `"${clean.replace(/"/g, '""')}"`;
}

function stripTags(html: string): string {
  return html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
}

function relToUrlPath(rel: string): string {
  if (rel === 'index.html') return '/';
  if (rel.endsWith('/index.html')) return `/${rel.slice(0, -'index.html'.length)}`;
  return `/${rel}`;
}

const kwByUrl = new Map<string, string>(URL_KEYWORD_MAP.map((item) => [item.url, item.primaryKeyword]));

// Also read frontmatter primaryKeyword from articles & research
function loadFrontmatterPrimaryKeywords() {
  const map = new Map<string, string>();
  const dirs = [
    { prefix: '/articles/', dir: path.resolve('src/content/articles') },
    { prefix: '/research/', dir: path.resolve('src/content/research') },
  ];
  for (const { prefix, dir } of dirs) {
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir)) {
      if (!f.endsWith('.md')) continue;
      const slug = f.replace(/\.md$/, '');
      const content = fs.readFileSync(path.join(dir, f), 'utf-8');
      const m = content.match(/primaryKeyword:\s*['"]([^'"]+)['"]/);
      if (m) map.set(`${prefix}${slug}/`, m[1]);
    }
  }
  return map;
}

const fmKeywords = loadFrontmatterPrimaryKeywords();
const htmlFiles = walkHtml(distDir).sort();

const rows: string[] = [
  ['URL', 'HTML Title', 'H1', 'Meta Description', 'Canonical', 'Primary Keyword', 'Status'].join(','),
];

const seenTitles = new Set<string>();
const seenDescs = new Set<string>();
const seenCanons = new Set<string>();

let homepageAudit: Record<string, string> = {};

for (const file of htmlFiles) {
  const rel = path.relative(distDir, file).replace(/\\/g, '/');
  const urlPath = relToUrlPath(rel);
  const html = fs.readFileSync(file, 'utf-8');

  const title = html.match(/<title>([^<]+)<\/title>/i)?.[1]?.trim() ?? '';
  const desc = html.match(/<meta\s+name="description"\s+content="([^"]+)"/i)?.[1]?.trim() ?? '';
  const canon = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i)?.[1]?.trim() ?? '';
  const ogTitle = html.match(/<meta\s+property="og:title"\s+content="([^"]+)"/i)?.[1]?.trim() ?? '';
  const h1Matches = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)];
  const h1Text = h1Matches.length > 0 ? stripTags(h1Matches[0][1]) : '';

  const primaryKw =
    kwByUrl.get(urlPath) ??
    fmKeywords.get(urlPath) ??
    (urlPath.startsWith('/brands/') ? `${h1Text.split(' ')[0]}评测` : urlPath.startsWith('/clients/') ? `${h1Text.split(' ')[0]}客户端` : h1Text);

  const issues: string[] = [];
  if (!title) issues.push('missing-title');
  if (seenTitles.has(title)) issues.push('dup-title');
  seenTitles.add(title);

  if (!desc) issues.push('missing-desc');
  if (seenDescs.has(desc)) issues.push('dup-desc');
  seenDescs.add(desc);

  if (!canon) issues.push('missing-canonical');
  if (seenCanons.has(canon)) issues.push('dup-canonical');
  seenCanons.add(canon);

  if (h1Matches.length !== 1) issues.push(`h1-count-${h1Matches.length}`);

  const status = issues.length === 0 ? 'PASS' : `FAIL:${issues.join('|')}`;

  if (urlPath === '/') {
    homepageAudit = { urlPath, title, h1Text, desc, ogTitle, canon, h1Count: String(h1Matches.length), status };
  }

  rows.push(
    [
      csvEscape(`https://jichangyanjiu.blog${urlPath}`),
      csvEscape(title),
      csvEscape(h1Text),
      csvEscape(desc),
      csvEscape(canon),
      csvEscape(primaryKw),
      csvEscape(status),
    ].join(',')
  );
}

fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, '\uFEFF' + rows.join('\n') + '\n', 'utf-8');

console.log('=== Homepage SEO Verification ===');
console.log(JSON.stringify(homepageAudit, null, 2));
console.log(`Generated ${outFile} with ${htmlFiles.length} pages.`);
