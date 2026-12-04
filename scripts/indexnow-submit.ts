/**
 * IndexNow 自动提交脚本（支持全站提交或指定新发布 URL 提交）
 * 用法：
 *   npm run indexnow                        -> 自动读取 dist/sitemap-0.xml 中全部公开 URL 并推送至 IndexNow
 *   npm run indexnow -- /articles/foo/      -> 仅推送指定新增/更新的页面路径
 *   npm run indexnow -- --dry-run           -> 仅演练校验，不发起网络提交
 */
import fs from 'node:fs';
import path from 'node:path';
import { SITE_CONFIG } from '../src/config/site.ts';

const args = process.argv.slice(2);
const isDryRun = args.includes('--dry-run');
const explicitPaths = args.filter((a) => !a.startsWith('--'));

if (!SITE_CONFIG.environment.allowIndexNowSubmit && !isDryRun) {
  console.log('[BLOCKED] allowIndexNowSubmit 为 false，已拦截正式提交。');
  process.exit(0);
}

// 查找 public/ 下的 32 位十六进制 IndexNow Key 文件或从环境变量读取
function resolveKey(): string | null {
  if (process.env.INDEXNOW_KEY) return process.env.INDEXNOW_KEY.trim();
  const publicDir = path.resolve('public');
  if (!fs.existsSync(publicDir)) return null;
  const keyFile = fs
    .readdirSync(publicDir)
    .find((f) => /^[a-f0-9]{32}\.txt$/i.test(f));
  if (!keyFile) return null;
  return fs.readFileSync(path.join(publicDir, keyFile), 'utf-8').trim();
}

function collectUrlsFromSitemap(): string[] {
  const distDir = path.resolve('dist');
  const sitemapPath = path.join(distDir, 'sitemap-0.xml');
  if (!fs.existsSync(sitemapPath)) {
    return SITE_CONFIG.primaryNav.map((n) => new URL(n.href, SITE_CONFIG.domain).toString());
  }
  const xml = fs.readFileSync(sitemapPath, 'utf-8');
  const urls: string[] = [];
  const re = /<loc>([^<]+)<\/loc>/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(xml)) !== null) {
    urls.push(m[1].trim());
  }
  return urls;
}

const apiKey = resolveKey();
if (!apiKey) {
  console.error('[FAIL] 未找到 IndexNow Key（请检查 public/<key>.txt 或环境变量 INDEXNOW_KEY）。');
  process.exit(1);
}

const host = new URL(SITE_CONFIG.domain).host;
const keyLocation = `${SITE_CONFIG.domain}/${apiKey}.txt`;
const urlList =
  explicitPaths.length > 0
    ? explicitPaths.map((p) => (p.startsWith('http') ? p : new URL(p, SITE_CONFIG.domain).toString()))
    : collectUrlsFromSitemap();

console.log('=== IndexNow Submission ===');
console.log(`Host: ${host}`);
console.log(`KeyLocation: ${keyLocation}`);
console.log(`URLs queued: ${urlList.length}`);

if (isDryRun) {
  urlList.slice(0, 10).forEach((u) => console.log(`  - ${u}`));
  if (urlList.length > 10) console.log(`  ... and ${urlList.length - 10} more`);
  console.log('[DRY-RUN] 校验通过，未发起实际提交。');
  process.exit(0);
}

const payload = {
  host,
  key: apiKey,
  keyLocation,
  urlList,
};

try {
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
  });
  const bodyText = await res.text();
  console.log(`IndexNow API HTTP Status: ${res.status} ${res.statusText}`);
  if (bodyText) console.log(`Response: ${bodyText}`);
  if (res.status === 200 || res.status === 202) {
    console.log('[PASS] IndexNow 已接收 URL 提交通知（注：接收通知不等同于搜索引擎保证收录，具体收录以 Bing Webmaster Tools 为准）。');
  } else {
    console.error('[WARN] IndexNow 返回非 200/202 状态，请确认线上已可访问 keyLocation 文件。');
    process.exit(1);
  }
} catch (err) {
  console.error('[FAIL] 请求 IndexNow API 失败：', err);
  process.exit(1);
}
