import fs from 'node:fs';
import path from 'node:path';
import { SITE_CONFIG } from '../src/config/site.ts';

const distDir = path.resolve('dist');
if (!fs.existsSync(distDir)) {
  console.error('[FAIL] dist/ not found. Run npm run build first.');
  process.exit(1);
}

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

const htmlFiles = walkHtml(distDir);
const titles = new Map<string, string>();
const descriptions = new Map<string, string>();
const canonicals = new Map<string, string>();
let errors = 0;

for (const file of htmlFiles) {
  const rel = path.relative(distDir, file).replace(/\\/g, '/');
  const html = fs.readFileSync(file, 'utf-8');

  const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]+)"/i);
  const canonMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i);
  const robotsMatch = html.match(/<meta\s+name="robots"\s+content="([^"]+)"/i);
  const h1Matches = html.match(/<h1[\s>]/gi) ?? [];

  if (!titleMatch) {
    console.error(`[FAIL] Missing <title> in ${rel}`);
    errors++;
  } else if (titles.has(titleMatch[1])) {
    console.error(`[FAIL] Duplicate <title> "${titleMatch[1]}" in ${rel} and ${titles.get(titleMatch[1])}`);
    errors++;
  } else {
    titles.set(titleMatch[1], rel);
  }

  if (!descMatch) {
    console.error(`[FAIL] Missing meta description in ${rel}`);
    errors++;
  } else if (descriptions.has(descMatch[1])) {
    console.error(`[FAIL] Duplicate meta description in ${rel} and ${descriptions.get(descMatch[1])}`);
    errors++;
  } else {
    descriptions.set(descMatch[1], rel);
  }

  if (!canonMatch) {
    console.error(`[FAIL] Missing canonical in ${rel}`);
    errors++;
  } else {
    const canon = canonMatch[1];
    if (!canon.startsWith('https://jichangyanjiu.blog/')) {
      console.error(`[FAIL] Invalid canonical domain in ${rel}: ${canon}`);
      errors++;
    }
    if (canonicals.has(canon)) {
      console.error(`[FAIL] Duplicate canonical ${canon} in ${rel} and ${canonicals.get(canon)}`);
      errors++;
    } else {
      canonicals.set(canon, rel);
    }
  }

  const isAlwaysNoindex = rel === '404.html' || rel.startsWith('search/');
  if (isAlwaysNoindex || !SITE_CONFIG.environment.indexable) {
    if (!robotsMatch || !robotsMatch[1].includes('noindex')) {
      console.error(`[FAIL] Expected noindex in ${rel}: ${robotsMatch?.[1]}`);
      errors++;
    }
  } else {
    if (!robotsMatch || robotsMatch[1] !== 'index, follow') {
      console.error(`[FAIL] Expected "index, follow" in production page ${rel}, got: ${robotsMatch?.[1]}`);
      errors++;
    }
  }

  if (h1Matches.length !== 1) {
    console.error(`[FAIL] Expected exactly 1 <h1> in ${rel}, found ${h1Matches.length}`);
    errors++;
  }

  // Validate JSON-LD blocks
  const ldRegex = /<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi;
  let m: RegExpExecArray | null;
  while ((m = ldRegex.exec(html)) !== null) {
    try {
      JSON.parse(m[1]);
    } catch {
      console.error(`[FAIL] Invalid JSON-LD in ${rel}`);
      errors++;
    }
  }
}

// Check sitemap, robots, rss, pagefind
const requiredArtifacts = ['robots.txt', 'rss.xml', 'sitemap-index.xml', 'search-index.json'];
for (const req of requiredArtifacts) {
  if (!fs.existsSync(path.join(distDir, req))) {
    console.error(`[FAIL] Missing required build artifact: dist/${req}`);
    errors++;
  }
}

console.log('=== Technical SEO Audit Summary ===');
console.log(`HTML pages audited: ${htmlFiles.length}`);
console.log(`Unique titles: ${titles.size}`);
console.log(`Unique descriptions: ${descriptions.size}`);
console.log(`Unique canonicals: ${canonicals.size}`);
console.log(`Artifacts verified: ${requiredArtifacts.join(', ')}`);

if (errors > 0) {
  console.error(`SEO audit failed with ${errors} error(s).`);
  process.exit(1);
}
console.log('[PASS] Technical SEO & structured data audit passed.');
