// Collects every men's product that can be bought right now from the brands in
// src/brands.mjs and writes site/data/items.json. The file is rebuilt from
// scratch each run, so anything sold out or discontinued simply drops out.
import { mkdir, writeFile } from 'node:fs/promises';
import { BRANDS } from '../src/brands.mjs';
import { categorize, fixGender, pieceType, GROUPS, PIECE_ORDER } from '../src/categorize.mjs';
import { fetchUniqlo } from '../src/sources/uniqlo.mjs';
import { fetchCentral } from '../src/sources/central.mjs';

const SOURCES = { uniqlo: fetchUniqlo, central: fetchCentral };
// If a brand returns fewer items than this, something is broken on our side
// (a site change, a block): stop rather than publish a near-empty list.
const MIN_ITEMS = 5;

const out = { updatedAt: new Date().toISOString(), groups: GROUPS, pieces: PIECE_ORDER, brands: [], items: [] };
const failures = [];

for (const brand of BRANDS) {
  const started = Date.now();
  try {
    const raw = await SOURCES[brand.source](brand);
    const items = raw
      .map((item) => {
        const groups = categorize(item);
        // Everything in Sleep & lounge is one kind of piece, even a pyjama top or pants.
        const type = groups.includes('sleepwear') ? 'Pyjamas' : pieceType(item);
        const gender = fixGender(item);
        // Re-tagged as women's: use the photo on a woman.
        const image = gender === 'women' && item.imageWomen ? item.imageWomen : item.image;
        return { ...item, gender, image, groups, type };
      })
      .filter((item) => item.groups.length > 0);
    if (items.length < MIN_ITEMS) throw new Error(`only ${items.length} items found`);
    out.items.push(...items);
    out.brands.push({ id: brand.id, name: brand.name, count: items.length });
    console.log(`${brand.name}: ${items.length} items (of ${raw.length} in stock) in ${((Date.now() - started) / 1000).toFixed(0)}s`);
  } catch (err) {
    failures.push(`${brand.name}: ${err.message}`);
    console.error(`${brand.name} FAILED: ${err.message}`);
  }
}

if (failures.length) {
  console.error('\nNot writing items.json, so the last good list stays published.');
  process.exit(1);
}

for (const g of GROUPS) console.log(`  ${g}: ${out.items.filter((i) => i.groups.includes(g)).length}`);
await mkdir(new URL('../site/data/', import.meta.url), { recursive: true });
await writeFile(new URL('../site/data/items.json', import.meta.url), JSON.stringify(out));
console.log(`\nWrote ${out.items.length} items to site/data/items.json`);
