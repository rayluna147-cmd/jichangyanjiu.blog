import fs from 'node:fs';
import path from 'node:path';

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
let errors = 0;
let internalLinksChecked = 0;
let affiliateLinksChecked = 0;

function targetExists(hrefPath: string): boolean {
  const clean = hrefPath.split('#')[0].split('?')[0];
  if (!clean || clean === '/') return fs.existsSync(path.join(distDir, 'index.html'));
  const rel = clean.replace(/^\//, '');
  if (fs.existsSync(path.join(distDir, rel))) return true;
  if (fs.existsSync(path.join(distDir, rel, 'index.html'))) return true;
  if (fs.existsSync(path.join(distDir, `${rel}.html`))) return true;
  return false;
}

for (const file of htmlFiles) {
  const rel = path.relative(distDir, file).replace(/\\/g, '/');
  const html = fs.readFileSync(file, 'utf-8');
  const anchorRegex = /<a\s+([^>]*?)href="([^"]+)"([^>]*)>/gi;
  let m: RegExpExecArray | null;

  while ((m = anchorRegex.exec(html)) !== null) {
    const fullTag = m[0];
    const href = m[2];

    if (href.startsWith('/') && !href.startsWith('//')) {
      internalLinksChecked++;
      if (!targetExists(href)) {
        console.error(`[FAIL] Broken internal link "${href}" in ${rel}`);
        errors++;
      }
    }

    const affDomains = [
      'twilightaff.com',
      'gntvipaff.cc',
      'jlyvipaff.com',
      'kuailiaff.com',
      'kosingaff.com',
      'edgenovaaff.com',
      'speedworldaff.cc',
    ];
    if (affDomains.some((d) => href.includes(d))) {
      affiliateLinksChecked++;
      if (!fullTag.includes('nofollow sponsored noopener') || !fullTag.includes('target="_blank"')) {
        console.error(`[FAIL] Affiliate link missing required rel/target attributes in ${rel}: ${href}`);
        errors++;
      }
    }
  }
}

console.log('=== Internal & Commercial Links Audit ===');
console.log(`Internal links verified: ${internalLinksChecked}`);
console.log(`Commercial affiliate links verified: ${affiliateLinksChecked}`);

if (errors > 0) {
  console.error(`Link audit failed with ${errors} error(s).`);
  process.exit(1);
}
console.log('[PASS] Zero broken internal links & all affiliate links properly disclosed.');
