// Brands whose own Thai store runs on Shopify (Levi's: levi.co.th, Skechers:
// skechers.co.th). Shopify stores publish their catalogue, with stock per
// size, at /products.json; their robots.txt allows it.
//
// Read politely: one page of 250 products at a time, 10 seconds apart, under
// an honest user agent that names this project. If the store refuses
// (HTTP 403/429), the reader stops and the brand is left out of that update:
// it never retries in disguise.
//
// Brand settings (src/brands.mjs): `site` (the store's address) and
// `kind` (levis, skechers, benlai, greyhound, jaspal), which picks how its
// categories are read.

import { byName, byWords } from './words.mjs';

const UA = 'MeeMaiBot/1.0 (+https://github.com/wmanintu/outfit-finder; free, read-only list of clothes in stock in Thailand)';
const DELAY = Number(process.env.SHOPIFY_DELAY_MS ?? 10_000);
const MAX_PAGES = 40;
const SIZE_ORDER = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '2XL', '3XL', '4XL', 'One Size'];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// A store that does not answer (a dropped connection or a timeout, which
// happens now and then) is asked again twice, 30 seconds apart. A refusal
// (HTTP 403/429) is never retried.
async function page(url, tries = 3) {
  for (let i = 1; ; i++) {
    try {
      return await pageOnce(url);
    } catch (err) {
      if (err.refused || i >= tries) throw err;
      console.log(`  ${url}: ${err.message}, trying again in 30 s`);
      await sleep(30_000);
    }
  }
}

async function pageOnce(url) {
  const res = await fetch(url, { headers: { 'user-agent': UA, accept: 'application/json' }, signal: AbortSignal.timeout(60_000) });
  if (res.status === 403 || res.status === 429) {
    const err = new Error(`the store refused the reader (HTTP ${res.status}), stopping`);
    err.refused = true;
    throw err;
  }
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

// Category names follow Central Online's, so the same entries of
// src/category-map.mjs apply. Unknown kinds get '<brand> / other', which the
// map skips.
function levisCategory(p) {
  const type = p.product_type;
  const name = p.title;
  if (!type) return 'levis / other'; // colour swatch placeholders ("SCL ... Color")
  if (/ชุดชั้นใน/.test(type)) return 'underwear';
  if (/เข็มขัด/.test(type)) return 'accessories / belts';
  if (/กระเป๋า/.test(type)) return /backpack/i.test(name) ? 'bags / backpacks' : /tote/i.test(name) ? 'bags / tote bags' : 'bags';
  if (/แจ็คเก็ต/.test(type)) return 'clothing / jackets & coats';
  if (/สเวต/.test(type)) return 'clothing / sweaters & sweat shirts';
  if (/เสื้อยืด|โปโล/.test(type)) return /polo/i.test(name) ? 'clothing / polos' : 'clothing / t-shirts';
  if (/เสื้อเชิ้ต|เบลา/.test(type)) return /blouse/i.test(name) ? 'clothing / tops / blouses' : 'clothing / shirts';
  if (/ยีนส์/.test(type)) return 'clothing / jeans';
  if (/ขาสั้น/.test(type)) return 'clothing / shorts';
  if (/ชิโน|กางเกง/.test(type)) return 'clothing / pants / chino pants';
  if (/เดรส|กระโปรง/.test(type)) return /skirt/i.test(name) ? 'clothing / skirts' : /dress/i.test(name) ? 'clothing / dresses' : 'clothing';
  return 'levis / other';
}

function skechersCategory(p) {
  const name = p.title;
  const tags = p.tags.map((t) => t.toLowerCase());
  // Shoe sizes ("US:8") mean shoes, whatever the product type says.
  const shoeSized = p.options.some((o) => /^size$/i.test(o.name) && o.values.some((v) => /^US:\s*(?!0+$)\d/i.test(v)));
  if (/shoe bag|shoe ?care|insole|lace/i.test(name)) return 'skechers / other';
  if (p.product_type === 'Footwear' || shoeSized) {
    if (/sandal|slide|flip/i.test(name)) return 'shoes';
    if (tags.includes('running') || /\bgo ?run\b/i.test(name)) return 'shoes / sport shoes / running shoes';
    if (/pickleball|tennis|court/i.test(name)) return 'shoes / sport shoes / tennis shoes';
    if (/golf/i.test(name)) return 'shoes / sport shoes / golf shoes';
    return 'shoes / sneakers';
  }
  if (p.product_type === 'Accessories') {
    if (/sock/i.test(name)) return 'accessories / socks';
    if (/cap|hat|visor|beanie/i.test(name)) return 'accessories / hats & caps';
    if (/backpack/i.test(name)) return 'bags / backpacks';
    if (/tote/i.test(name)) return 'bags / tote bags';
    if (/shoulder|sling|cross/i.test(name)) return 'bags / shoulder bags';
    if (/\bbag\b|duffel|duffle/i.test(name)) return 'bags';
    if (/wallet|card/i.test(name)) return 'bags / wallets';
    return 'skechers / other';
  }
  if (p.product_type === 'Apparel') {
    if (/bra\b/i.test(name)) return 'sports apparel / sports bra';
    return tags.includes('performance') || /performance|court|sport|running/i.test(name) ? 'sports apparel' : 'clothing';
  }
  return 'skechers / other';
}

// Benlai: "M_Straight Pants", "W_Jackets"; B_ / G_ are boys' and girls'.
function benlaiCategory(p) {
  const type = p.product_type.replace(/^(FALSE)?([MWBG]_)?/, '').replace(/[（(].*$/, '');
  return byWords(type, p.title);
}
const greyhoundCategory = (p) => byWords(p.product_type, p.title);
// Jaspal only says Apparel / Accessories / Home, so the name decides.
const jaspalCategory = (p) => (/^home/i.test(p.product_type) ? 'other' : byName(p.title));

const CATEGORY = { levis: levisCategory, skechers: skechersCategory, benlai: benlaiCategory, greyhound: greyhoundCategory, jaspal: jaspalCategory };

function genderOf(p) {
  const prefix = /^(?:FALSE)?([MW])_/.exec(p.product_type)?.[1];
  if (prefix) return prefix === 'M' ? 'men' : 'women';
  const words = [...p.tags, p.product_type, p.title].join(' | ');
  if (/\bunisex\b/i.test(words)) return 'unisex';
  const women = /\bwomen\b|ผู้หญิง/i.test(words);
  const men = /\bmen\b|ผู้ชาย/i.test(words);
  return women && men ? 'unisex' : women ? 'women' : men ? 'men' : 'unisex';
}

// One size label per variant, in the formats Central Online used for these
// brands ("30/32", "8 US", "M"), so saved sizes keep matching.
function sizeOf(p, v) {
  const opt = (re) => {
    const i = p.options.findIndex((o) => re.test(o.name));
    return i === -1 ? '' : String(v[`option${i + 1}`] ?? '');
  };
  const waist = opt(/^waist$/i);
  const length = opt(/^length$/i);
  if (waist) return length ? `${waist}/${length}` : waist;
  const size = opt(/^size$/i);
  if (/^US:\s*[1-9]/i.test(size)) return `${size.slice(3).trim()} US`;
  if (/^(OS|O\/S|one size|US:\s*0+)$/i.test(size)) return 'One Size';
  return size;
}

const colorOf = (p, v) => {
  const i = p.options.findIndex((o) => /^colou?r$|^สี$/i.test(o.name));
  return i === -1 ? '' : String(v[`option${i + 1}`] ?? '');
};

export async function fetchShopify(brand) {
  const products = [];
  for (let n = 1; n <= MAX_PAGES; n++) {
    if (n > 1) await sleep(DELAY);
    const { products: batch = [] } = await page(`${brand.site}/products.json?limit=250&page=${n}`);
    products.push(...batch);
    if (batch.length < 250) break;
  }
  const categoryOf = CATEGORY[brand.kind];
  const rank = (s) => {
    const i = SIZE_ORDER.indexOf(s);
    return i === -1 ? 99 : i;
  };
  const items = [];
  for (const [i, p] of products.entries()) {
    if (/\b(kids?|boys?|girls?|baby|toddler)\b|เด็ก/i.test([...p.tags, p.product_type, p.title].join(' '))) continue;
    if (/^(?:FALSE)?[BG]_/.test(p.product_type)) continue; // Benlai boys' and girls'
    // Other brands a store resells (Jaspal sells ASICS): not this brand's own.
    if (/^(asics|nike|adidas|new balance|puma|converse|vans|onitsuka|birkenstock|crocs)\b/i.test(p.title)) continue;
    const inStock = p.variants.filter((v) => v.available);
    if (!inStock.length) continue;
    const prices = inStock.map((v) => Number(v.price));
    const full = inStock.map((v) => Number(v.compare_at_price) || Number(v.price));
    const sizes = [...new Set(inStock.map((v) => sizeOf(p, v)).filter(Boolean))];
    const colors = [...new Set(inStock.map((v) => colorOf(p, v)).filter(Boolean))];
    const url = `${brand.site}/products/${p.handle}`;
    // The brand is shown above the name, so "Levi's® " in front is dropped.
    const name = p.title.replace(/\s+/g, ' ').trim().replace(/^Levi'?s®?\s+(?=\S)/i, '');
    items.push({
      id: `${brand.id}-${p.id}`,
      brand: brand.name,
      name,
      nameTh: name,
      gender: genderOf(p),
      url,
      urlTh: url,
      image: p.images?.[0]?.src ?? '',
      price: Math.min(...prices),
      fullPrice: Math.max(Math.min(...prices), ...full),
      sizes: sizes.sort((a, b) => rank(a) - rank(b) || a.localeCompare(b, 'en', { numeric: true })),
      colors,
      storeOnly: false,
      category: categoryOf(p),
      rating: null,
      rank: { men: i, women: i },
    });
  }
  return items;
}
