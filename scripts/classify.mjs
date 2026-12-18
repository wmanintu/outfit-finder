// Step 2 of `npm run update`: sort the saved store data (data/raw, from
// `npm run fetch`) into outfits, accessories, pieces and sports, and write
// site/data/items.json for the website. No network, so it runs in seconds:
// change a rule in src/category-map.mjs or src/categorize.mjs and re-run.
//
// Each product's store category is looked up in src/category-map.mjs. A
// category not in the map falls back to the name rules and is listed in
// data/unmapped.md (and in the GitHub Actions summary), so new categories are
// reviewed once instead of checking products one by one.
import { appendFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { BRANDS, STORES, TIERS } from '../src/brands.mjs';
import { tidyName } from '../src/names.mjs';

// Verified official: only items read from a store marked official in
// src/brands.mjs AND whose own link is on that store's host. A marketplace
// seller's name ("Coach", "Levi's official store") is not proof, since the
// marketplace does not verify it, so it is kept only as information.
const hostOf = (url) => {
  try {
    return new URL(url).host;
  } catch {
    return '';
  }
};
const notVerified = new Map(); // brand -> count of items that failed the check
function sellerOf(item, brand) {
  const store = STORES[brand.store ?? brand.source];
  if (store?.official) {
    const ok = store.host && hostOf(item.url) === store.host && hostOf(item.urlTh ?? item.url) === store.host;
    if (ok) return { verified: true };
    notVerified.set(brand.name, (notVerified.get(brand.name) ?? 0) + 1);
  }
  return { verified: false, name: item.seller?.trim() || '' };
}
import { ACCESSORIES, GROUPS, OUTFITS, PIECE_ORDER, SPORTS, fixGender } from '../src/categorize.mjs';
import { classify } from '../src/classify-item.mjs';

const RAW = new URL('../data/raw/', import.meta.url);
const out = {
  updatedAt: new Date().toISOString(),
  groups: GROUPS,
  outfits: OUTFITS,
  accessories: ACCESSORIES,
  sports: SPORTS,
  pieces: PIECE_ORDER,
  tiers: TIERS,
  stores: STORES,
  brands: [],
  missing: [],
  items: [],
};
const unmapped = new Map(); // category key -> { brands, count, examples }
let oldest = null;
// A brand's read older than this is left out (and named as missing) rather
// than showing stock that may be long gone. Normally every read is at most a
// day old; the slow stores' weekly read is reused from the Actions cache, so
// if one week's read fails, the previous one would otherwise linger.
const MAX_AGE_DAYS = 10;

for (const brand of BRANDS) {
  let raw;
  try {
    raw = JSON.parse(await readFile(new URL(`${brand.id}.json`, RAW), 'utf8'));
  } catch {
    raw = { failed: 'not fetched' };
  }
  const ageDays = raw.fetchedAt ? (Date.now() - new Date(raw.fetchedAt)) / 86_400_000 : 0;
  if (!raw.failed && ageDays > MAX_AGE_DAYS) raw = { failed: `last read ${Math.floor(ageDays)} days ago, over the ${MAX_AGE_DAYS}-day limit` };
  if (raw.failed || !raw.items?.length) {
    out.missing.push(brand.name);
    console.log(`${brand.name}: missing (${raw.failed ?? 'no items'})`);
    continue;
  }
  if (!oldest || raw.fetchedAt < oldest) oldest = raw.fetchedAt;

  const items = [];
  for (const item of raw.items) {
    const result = classify(item);
    if (!result.mapped) {
      const u = unmapped.get(result.key) ?? { brands: new Set(), count: 0, examples: [] };
      u.brands.add(brand.name);
      u.count++;
      if (u.examples.length < 4) u.examples.push(`${item.name} → ${result.groups.join(', ') || 'dropped'} / ${result.type}`);
      unmapped.set(result.key, u);
    }
    if (!result.groups.length) continue;
    const gender = fixGender(item);
    // Re-tagged as women's: use the photo on a woman.
    const image = gender === 'women' && item.imageWomen ? item.imageWomen : item.image;
    items.push({ ...item, name: tidyName(item.name), nameTh: tidyName(item.nameTh), gender, image, groups: result.groups, type: result.type, sports: result.sports, tier: brand.tier, store: brand.store ?? brand.source, seller: sellerOf(item, brand) });
  }
  out.items.push(...items);
  out.brands.push({ id: brand.id, name: brand.name, tier: brand.tier, store: brand.store ?? brand.source, count: items.length,
    // Sold by the brand itself (its website or its own shop) for most items?
    official: items.length > 0 && items.every((i) => i.seller.verified) });
  console.log(`${brand.name}: ${items.length} of ${raw.items.length} kept`);
}

if (out.brands.length < BRANDS.length / 2) {
  console.error('\nMost brands are missing. Not writing items.json, so the last good list stays published.');
  process.exit(1);
}
// The list is only as fresh as its oldest brand.
if (oldest) out.updatedAt = oldest;

// Mix the brands: each brand's own best sellers first, in turn.
const firstListed = (i) => Math.min(i.rank?.men ?? 1e6, i.rank?.women ?? 1e6);
out.items.sort((a, b) => firstListed(a) - firstListed(b));

for (const g of GROUPS) console.log(`  ${g}: ${out.items.filter((i) => i.groups.includes(g)).length}`);
const ITEMS = new URL('../site/data/items.json', import.meta.url);
let previous = null;
try {
  previous = JSON.parse(await readFile(ITEMS, 'utf8'));
} catch {}
await mkdir(new URL('../site/data/', import.meta.url), { recursive: true });
await writeFile(ITEMS, JSON.stringify(out));
for (const [brand, n] of notVerified)
  console.log(`${brand}: ${n} items not verified (link not on the official store's host)`);
console.log(`\nWrote ${out.items.length} items to site/data/items.json`);

// Report categories that are not in the map yet.
const rows = [...unmapped].sort((a, b) => b[1].count - a[1].count);
const report = rows.length
  ? [
      `## ${rows.length} store categories not in src/category-map.mjs`,
      '',
      'These were sorted by the name rules instead. Add each one to the map once.',
      '',
      ...rows.flatMap(([key, u]) => [
        `- \`'${key}'\`: ${u.count} items (${[...u.brands].join(', ')})`,
        ...u.examples.map((e) => `  - ${e}`),
      ]),
      '',
    ].join('\n')
  : '## Every store category is in the map\n';
await mkdir(new URL('../data/', import.meta.url), { recursive: true });
await writeFile(new URL('../data/unmapped.md', import.meta.url), report);
console.log(rows.length ? `${rows.length} unmapped categories: see data/unmapped.md` : 'All categories mapped.');
if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, report);

// What changed since the last run, grouped as "from -> to" with examples, so
// a rule change is reviewed as a few groups instead of item by item.
if (previous) {
  const label = (i) => `${i.groups.join('+')} · ${i.type}${i.sports?.length ? ` · ${i.sports.join('+')}` : ''}`;
  const before = new Map(previous.items.map((i) => [i.id, i]));
  const moves = new Map();
  const note = (key, item) => {
    const m = moves.get(key) ?? { count: 0, examples: [] };
    m.count++;
    if (m.examples.length < 5) m.examples.push(`${item.brand}: ${item.name}`);
    moves.set(key, m);
  };
  for (const item of out.items) {
    const old = before.get(item.id);
    if (!old) continue;
    before.delete(item.id);
    if (label(old) !== label(item)) note(`${label(old)}  →  ${label(item)}`, item);
  }
  const added = out.items.filter((i) => !previous.items.some((p) => p.id === i.id)).length;
  const rowsC = [...moves].sort((a, b) => b[1].count - a[1].count);
  const changes = [
    `## Changes since the last run`,
    '',
    `${added} new items, ${before.size} gone (sold out or no longer listed), ${rowsC.reduce((n, [, m]) => n + m.count, 0)} sorted differently:`,
    '',
    ...rowsC.flatMap(([key, m]) => [`- ${m.count} × ${key}`, ...m.examples.map((e) => `  - ${e}`)]),
    '',
  ].join('\n');
  await writeFile(new URL('../data/changes.md', import.meta.url), changes);
  console.log(`${rowsC.length} kinds of change: see data/changes.md`);
}
