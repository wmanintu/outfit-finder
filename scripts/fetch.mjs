// Step 1 of `npm run update`: download what each brand has in stock and save
// it unchanged to data/raw/<brand>.json. Sorting into outfits and pieces is
// step 2 (scripts/classify.mjs), which reads these files, so rules can be
// changed and re-run in seconds without downloading again.
//
//   npm run fetch               all brands
//   npm run fetch -- muji nike  only these brands (by id)
//
// Brands marked `slow` (see src/brands.mjs) are read only when named; a plain
// `npm run fetch` keeps their last saved file.
import { mkdir, writeFile } from 'node:fs/promises';
import { BRANDS } from '../src/brands.mjs';
import { mapLimit } from '../src/http.mjs';
import { fetchUniqlo } from '../src/sources/uniqlo.mjs';
import { fetchCentral } from '../src/sources/central.mjs';
import { fetchCharlesKeith } from '../src/sources/charleskeith.mjs';
import { fetchShopify } from '../src/sources/shopify.mjs';
import { fetchCos } from '../src/sources/cos.mjs';
import { fetchBhpc } from '../src/sources/bhpc.mjs';

const SOURCES = { uniqlo: fetchUniqlo, central: fetchCentral, charleskeith: fetchCharlesKeith, shopify: fetchShopify, cos: fetchCos, bhpc: fetchBhpc };
// If a brand returns fewer items than this, something is broken on our side
// (a site change, a block), so the brand counts as failed.
const MIN_ITEMS = 5;
// Brands on the same website are fetched this many at a time; different
// websites run side by side.
const PER_SITE = 2;

const RAW = new URL('../data/raw/', import.meta.url);
const only = process.argv.slice(2);
const brands = only.length ? BRANDS.filter((b) => only.includes(b.id)) : BRANDS.filter((b) => !b.slow);
if (!brands.length) {
  console.error(`No brand matches ${only.join(', ')}. Ids: ${BRANDS.map((b) => b.id).join(', ')}`);
  process.exit(1);
}
await mkdir(RAW, { recursive: true });

async function fetchBrand(brand) {
  const started = Date.now();
  try {
    const items = await SOURCES[brand.source](brand);
    if (items.length < MIN_ITEMS) throw new Error(`only ${items.length} items found`);
    await writeFile(new URL(`${brand.id}.json`, RAW), JSON.stringify({ brand: brand.id, fetchedAt: new Date().toISOString(), items }));
    console.log(`${brand.name}: ${items.length} in stock (${((Date.now() - started) / 1000).toFixed(0)}s)`);
    return null;
  } catch (err) {
    console.error(`${brand.name} FAILED: ${err.message}`);
    // A stale file must not be published as current: remove it.
    await writeFile(new URL(`${brand.id}.json`, RAW), JSON.stringify({ brand: brand.id, failed: err.message, items: [] }));
    return brand.name;
  }
}

const bySite = {};
for (const b of brands) (bySite[b.source] ??= []).push(b);
const failed = (
  await Promise.all(Object.values(bySite).map((list) => mapLimit(list, PER_SITE, fetchBrand)))
)
  .flat()
  .filter(Boolean);

if (failed.length) console.error(`\nFailed: ${failed.join(', ')}`);
// Most brands failing means the problem is on our side: stop the update so
// the last good list stays published.
if (failed.length > brands.length / 2) process.exit(1);
