import { KEYWORDS_LEDGER, URL_KEYWORD_MAP } from '../src/data/keywords.ts';

let errors = 0;
const seenKeywords = new Set<string>();
const groupCounts = new Map<string, number>();
let googleVerified = 0;
let bingVerified = 0;

for (const row of KEYWORDS_LEDGER) {
  const norm = row.keyword.trim().toLowerCase();
  if (seenKeywords.has(norm)) {
    console.error(`[FAIL] Duplicate keyword in ledger: ${row.keyword} (${row.keyword_id})`);
    errors++;
  }
  seenKeywords.add(norm);
  groupCounts.set(row.keyword_group, (groupCounts.get(row.keyword_group) ?? 0) + 1);
  if (row.Google_SERP_sample.includes('已抽样')) googleVerified++;
  if (!row.Bing_SERP_sample.includes('待补充')) bingVerified++;
}

if (KEYWORDS_LEDGER.length < 200) {
  console.error(`[FAIL] Keyword ledger has ${KEYWORDS_LEDGER.length} entries; minimum required is 200.`);
  errors++;
}

// Cannibalization check on URL_KEYWORD_MAP
const primaryKws = new Set<string>();
for (const entry of URL_KEYWORD_MAP) {
  if (primaryKws.has(entry.primaryKeyword)) {
    console.error(`[FAIL] Keyword cannibalization detected on primary URL map: ${entry.primaryKeyword}`);
    errors++;
  }
  primaryKws.add(entry.primaryKeyword);
}

console.log('=== Keyword Ledger & Cannibalization Audit ===');
console.log(`Total keywords: ${KEYWORDS_LEDGER.length}`);
console.log(`Google SERP sampled entries: ${googleVerified}`);
console.log(`Bing SERP sampled entries: ${bingVerified} (pending: ${KEYWORDS_LEDGER.length - bingVerified})`);
console.log(`Mapped core pillar URLs: ${URL_KEYWORD_MAP.length}`);
console.log('Cluster distribution:');
for (const [grp, cnt] of groupCounts.entries()) {
  console.log(`  - ${grp}: ${cnt}`);
}

if (errors > 0) {
  console.error(`Keyword audit failed with ${errors} error(s).`);
  process.exit(1);
}
console.log('[PASS] Keyword ledger & cannibalization audit passed.');
