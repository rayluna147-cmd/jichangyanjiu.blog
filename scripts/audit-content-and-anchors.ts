import fs from 'node:fs';
import path from 'node:path';

// 1. Check all articles & research word counts
const contentDirs = [
  { label: 'article', dir: 'src/content/articles' },
  { label: 'research', dir: 'src/content/research' },
];

console.log('=== 1. 全站文章与研究报告字数体检 (22 篇) ===');
const shortArticles: { label: string; name: string; zh: number; total: number }[] = [];

for (const { label, dir } of contentDirs) {
  for (const f of fs.readdirSync(dir).sort()) {
    if (!f.endsWith('.md')) continue;
    const raw = fs.readFileSync(path.join(dir, f), 'utf-8');
    const parts = raw.split('---');
    const body = parts.slice(2).join('---');
    const zh = (body.match(/[\u4e00-\u9fa5]/g) ?? []).length;
    const total = body.replace(/\s+/g, '').length;
    const flag = zh < 1500 ? ' [偏短 <1500]' : zh < 3000 ? ' [中等]' : ' [深度长文]';
    console.log(`[${label}] ${f}: ${zh} 纯汉字 / ${total} 非空字符${flag}`);
    if (zh < 1500) shortArticles.push({ label, name: f, zh, total });
  }
}

// 2. Check all internal links AND #hash anchors in dist/
const distDir = path.resolve('dist');
function walk(d: string, acc: string[] = []): string[] {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const full = path.join(d, e.name);
    if (e.isDirectory()) {
      if (e.name !== 'pagefind') walk(full, acc);
    } else if (e.name.endsWith('.html')) {
      acc.push(full);
    }
  }
  return acc;
}

const htmlFiles = walk(distDir);
const idCache = new Map<string, Set<string>>();

function getIds(filePath: string): Set<string> {
  if (idCache.has(filePath)) return idCache.get(filePath)!;
  const html = fs.readFileSync(filePath, 'utf-8');
  const ids = new Set<string>();
  const re = /\bid="([^"]+)"/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) !== null) ids.add(m[1]);
  idCache.set(filePath, ids);
  return ids;
}

function resolveFile(hrefPath: string): string | null {
  const clean = hrefPath.split('#')[0].split('?')[0];
  if (!clean || clean === '/') return path.join(distDir, 'index.html');
  const rel = clean.replace(/^\//, '');
  for (const cand of [
    path.join(distDir, rel),
    path.join(distDir, rel, 'index.html'),
    path.join(distDir, `${rel}.html`),
  ]) {
    if (fs.existsSync(cand) && fs.statSync(cand).isFile()) return cand;
  }
  return null;
}

let brokenLinks = 0;
let brokenAnchors = 0;
let totalLinks = 0;
let totalAnchors = 0;

for (const file of htmlFiles) {
  const rel = path.relative(distDir, file).replace(/\\/g, '/');
  const html = fs.readFileSync(file, 'utf-8');
  const re = /<a\s+[^>]*?href="([^"]+)"/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) !== null) {
    const href = m[1];
    if (href.startsWith('#')) {
      totalAnchors++;
      const hash = decodeURIComponent(href.slice(1));
      if (hash && !getIds(file).has(hash)) {
        console.log(`[BROKEN ANCHOR] ${rel} -> ${href}`);
        brokenAnchors++;
      }
    } else if (href.startsWith('/') && !href.startsWith('//')) {
      totalLinks++;
      const target = resolveFile(href);
      if (!target) {
        console.log(`[BROKEN LINK] ${rel} -> ${href}`);
        brokenLinks++;
      } else if (href.includes('#')) {
        totalAnchors++;
        const hash = decodeURIComponent(href.split('#')[1]);
        if (hash && target.endsWith('.html') && !getIds(target).has(hash)) {
          console.log(`[BROKEN CROSS-ANCHOR] ${rel} -> ${href}`);
          brokenAnchors++;
        }
      }
    }
  }
}

console.log('\n=== 2. 内链与锚点体检汇总 ===');
console.log(`HTML 页面数: ${htmlFiles.length}`);
console.log(`内部链接总数: ${totalLinks}，失效链接: ${brokenLinks}`);
console.log(`页内/跨页锚点总数: ${totalAnchors}，失效锚点: ${brokenAnchors}`);
console.log(`偏短文章数 (<1500 纯汉字): ${shortArticles.length} / 22`);
