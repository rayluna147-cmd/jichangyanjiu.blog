/**
 * 可选 IndexNow 提交脚本（受权限边界保护）
 * - 默认禁止正式提交（SITE_CONFIG.environment.allowIndexNowSubmit === false）
 * - API Key 仅从环境变量 INDEXNOW_KEY 读取，绝不写入公开页面
 */
import { SITE_CONFIG } from '../src/config/site.ts';

const isDryRun = process.argv.includes('--dry-run');
const apiKey = process.env.INDEXNOW_KEY;

if (!SITE_CONFIG.environment.allowIndexNowSubmit && !isDryRun) {
  console.log('[BLOCKED] 当前处于本地开发验收阶段（allowIndexNowSubmit: false），禁止执行 IndexNow 正式提交。');
  console.log('如需演练 URL 校验，请运行：npx tsx scripts/indexnow-submit.ts --dry-run');
  process.exit(0);
}

const sampleUrls = SITE_CONFIG.primaryNav.map((n) => new URL(n.href, SITE_CONFIG.domain).toString());

console.log('=== IndexNow Dry-Run Verification ===');
console.log(`Host: ${new URL(SITE_CONFIG.domain).host}`);
console.log(`API Key configured in env: ${apiKey ? 'YES (hidden)' : 'NO'}`);
console.log(`Candidate URLs (${sampleUrls.length}):`);
sampleUrls.forEach((u) => console.log(`  - ${u}`));
console.log('注：API 返回 HTTP 200/202 仅代表接收提交通知，不等同于搜索引擎正式收录或排名保证。');
