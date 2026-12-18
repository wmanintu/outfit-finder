// Collects every men's product that can be bought right now from the brands in
// src/brands.mjs and writes site/data/items.json. The file is rebuilt from
// scratch each run, so anything sold out or discontinued simply drops out.
import { mkdir, writeFile } from 'node:fs/promises';
import { BRANDS, TIERS } from '../src/brands.mjs';
import { categorize, fixGender, pieceType, sportsOf, ACCESSORIES, GROUPS, OUTFITS, PIECE_ORDER, SPORTS } from '../src/categorize.mjs';
import { fetchUniqlo } from '../src/sources/uniqlo.mjs';
import { fetchCentral } from '../src/sources/central.mjs';

const SOURCES = { uniqlo: fetchUniqlo, central: fetchCentral };
// If a brand returns fewer items than this, something is broken on our side
// (a site change, a block), so the brand counts as failed.
const MIN_ITEMS = 5;

const out = { updatedAt: new Date().toISOString(), groups: GROUPS, outfits: OUTFITS, accessories: ACCESSORIES, sports: SPORTS, pieces: PIECE_ORDER, tiers: TIERS, brands: [], missing: [], items: [] };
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
        // Sport kinds for sportswear and for sport shoes (running shoes...).
        let sports = groups.includes('sport') || groups.includes('shoes') ? sportsOf(item) : [];
        if (groups.includes('sport') && sports.length === 0) sports = ['training'];
        return { ...item, gender, image, groups, type, sports, tier: brand.tier };
      })
      .filter((item) => item.groups.length > 0);
    if (items.length < MIN_ITEMS) throw new Error(`only ${items.length} items found`);
    out.items.push(...items);
    out.brands.push({ id: brand.id, name: brand.name, tier: brand.tier, count: items.length });
    console.log(`${brand.name}: ${items.length} items (of ${raw.length} in stock) in ${((Date.now() - started) / 1000).toFixed(0)}s`);
  } catch (err) {
    failures.push(`${brand.name}: ${err.message}`);
    console.error(`${brand.name} FAILED: ${err.message}`);
  }
}

// One brand failing leaves it out of this update (the page says which), so
// the other brands stay current. If most fail, the problem is likely on our
// side: keep the last good list published instead.
if (failures.length > BRANDS.length / 2) {
  console.error('\nMost brands failed. Not writing items.json, so the last good list stays published.');
  process.exit(1);
}
out.missing = BRANDS.filter((b) => !out.brands.some((x) => x.id === b.id)).map((b) => b.name);

// Mix the brands: each brand's own best sellers first, in turn.
const firstListed = (i) => Math.min(i.rank?.men ?? 1e6, i.rank?.women ?? 1e6);
out.items.sort((a, b) => firstListed(a) - firstListed(b));

for (const g of GROUPS) console.log(`  ${g}: ${out.items.filter((i) => i.groups.includes(g)).length}`);
await mkdir(new URL('../site/data/', import.meta.url), { recursive: true });
await writeFile(new URL('../site/data/items.json', import.meta.url), JSON.stringify(out));
console.log(`\nWrote ${out.items.length} items to site/data/items.json`);
