import { BRANDS } from '../src/data/brands.ts';
import { PACKAGES, PRICE_HISTORY } from '../src/data/packages.ts';
import { CLIENTS } from '../src/data/clients.ts';
import { LINES_AND_PROTOCOLS } from '../src/data/protocols.ts';
import { RISK_OBSERVATIONS } from '../src/data/risks.ts';
import { TEST_RECORDS } from '../src/data/tests.ts';
import { SITE_CONFIG } from '../src/config/site.ts';

let errors = 0;

const envMode: string = SITE_CONFIG.environment.mode;
const isIndexable: boolean = SITE_CONFIG.environment.indexable;

if (envMode === 'production' && !isIndexable) {
  console.error('[FAIL] Production mode requires indexable === true.');
  errors++;
}

if (envMode === 'development' && isIndexable) {
  console.error('[FAIL] Development mode requires indexable === false.');
  errors++;
}

const brandIds = new Set<string>();
for (const b of BRANDS) {
  if (brandIds.has(b.brand_id)) {
    console.error(`[FAIL] Duplicate brand_id: ${b.brand_id}`);
    errors++;
  }
  brandIds.add(b.brand_id);
  if (b.is_commercial_partner && !b.commercial_disclosure) {
    console.error(`[FAIL] Commercial partner ${b.brand_name} missing disclosure.`);
    errors++;
  }
}

const clientSlugs = new Set<string>();
for (const c of CLIENTS) {
  if (clientSlugs.has(c.slug)) {
    console.error(`[FAIL] Duplicate client slug: ${c.slug}`);
    errors++;
  }
  clientSlugs.add(c.slug);
}

console.log('=== Data Integrity Audit Summary ===');
console.log(`Brands: ${BRANDS.length}`);
console.log(`Packages (verified): ${PACKAGES.length}`);
console.log(`Price History: ${PRICE_HISTORY.length}`);
console.log(`Clients & Cores: ${CLIENTS.length}`);
console.log(`Lines & Protocols: ${LINES_AND_PROTOCOLS.length}`);
console.log(`Risk Observations: ${RISK_OBSERVATIONS.length}`);
console.log(`Independent Test Logs: ${TEST_RECORDS.length}`);
console.log(`Indexable flag: ${SITE_CONFIG.environment.indexable}`);

if (errors > 0) {
  console.error(`Data audit failed with ${errors} error(s).`);
  process.exit(1);
}
console.log('[PASS] Data integrity & authorization boundary audit passed.');
