// Beverly Hills Polo Club Thailand (bhpcthailand.com): the brand's own Thai
// store. It has no robots.txt, so nothing is off limits; it is still read
// gently, one page every 3 seconds under an honest user agent, and the reader
// stops if the site refuses (HTTP 403/429).
//
// 1. The Men, Women and Accessories listings, 8 products a page, for the
//    product ids.
// 2. Each product's page: the data it publishes for search engines
//    (schema.org JSON-LD: name, photo, code, price, in stock or not) and its
//    breadcrumb ("MEN > เสื้อโปโล"), which gives the section and category.
// Stock per size is only available through a form request the page sends, so
// it is not read: an item is listed when the brand says it is in stock.
import { byName } from './words.mjs';

const SITE = 'https://www.bhpcthailand.com';
const UA = 'MeeMaiBot/1.0 (+https://github.com/wmanintu/outfit-finder; free, read-only list of clothes in stock in Thailand)';
const DELAY = Number(process.env.BHPC_DELAY_MS ?? 3_000);
const LISTS = ['productsmen', 'productswomen', 'productsacc'];

// The store's own category names (Thai and English) -> categories named like
// Central Online's (see src/category-map.mjs). Order matters: first match wins.
const CATEGORIES = [
  [/เด็ก|kid|family set|ตุ๊กตา|หมวก|ผ้าขนหนู|ถุงเท้า|ร่ม|แมส|หน้ากาก|พวงกุญแจ/i, 'other'],
  [/knit|sweater|ไหมพรม/i, 'clothing / knitwear'],
  [/โปโล|polo/i, 'clothing / polos'],
  [/เชิ้ต|shirt(?!.*t-shirt)/i, 'clothing / shirts'],
  [/เสื้อยืด|t-shirt|tee/i, 'clothing / t-shirts'],
  [/แจ็คเก็ต|แจ็กเก็ต|jacket|coat/i, 'clothing / jackets & coats'],
  [/ฮู้ด|hood/i, 'clothing / hoodies'],
  [/สเวต|sweat/i, 'clothing / sweaters & sweat shirts'],
  [/ยีนส์|jean|denim/i, 'clothing / jeans'],
  [/ขาสั้น|short/i, 'clothing / shorts'],
  [/กางเกง|pant|trouser/i, 'clothing / pants'],
  [/กระโปรง|skirt/i, 'clothing / skirts'],
  [/เดรส|ชุดกระโปรง|dress/i, 'clothing / dresses'],
  [/เป้|backpack/i, 'bags / backpacks'],
  [/กระเป๋าสตางค์|wallet/i, 'bags / wallets'],
  [/กระเป๋าผ้า|tote/i, 'bags / tote bags'],
  [/กระเป๋า|bag/i, 'bags'],
  [/เข็มขัด|belt/i, 'accessories / belts'],
  [/รองเท้าผ้าใบ|sneaker/i, 'shoes / sneakers'],
  [/รองเท้า|shoe|sandal|slipper/i, 'shoes'],
];
const fromLabel = (label) => CATEGORIES.find(([re]) => re.test(label))?.[1];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const text = (html) =>
  html
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ');

// A dropped connection (the store's server hiccups now and then) is tried
// again twice, 30 seconds apart, before the page counts as failed.
async function page(url, tries = 3) {
  for (let i = 1; ; i++) {
    try {
      return await pageOnce(url);
    } catch (err) {
      if (err.refused || i >= tries) throw err;
      await sleep(30_000);
    }
  }
}

async function pageOnce(url) {
  const res = await fetch(url, { headers: { 'user-agent': UA, 'accept-language': 'th,en' }, signal: AbortSignal.timeout(60_000) });
  if (res.status === 403 || res.status === 429) {
    const err = new Error(`the site refused the reader (HTTP ${res.status}), stopping`);
    err.refused = true;
    throw err;
  }
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.text();
}

export async function fetchBhpc(brand) {
  // 1. Product ids from the listings. Every page also links a few featured
  //    products in its header, so a page that adds nothing new is the end.
  const ids = new Set();
  for (const list of LISTS) {
    for (let offset = 0; offset < 4000; offset += 8) {
      const html = await page(`${SITE}/${list}${offset ? `/${offset}` : ''}`);
      const before = ids.size;
      for (const m of html.matchAll(/product-details\/(\d+)/g)) ids.add(m[1]);
      await sleep(DELAY);
      if (ids.size === before) break;
    }
  }
  // BHPC_LIMIT=10 reads only some products (for testing), spread over the list.
  const limit = Number(process.env.BHPC_LIMIT) || 0;
  if (limit) {
    const all = [...ids];
    ids.clear();
    for (let i = 0; i < limit; i++) ids.add(all[Math.floor((i * all.length) / limit)]);
  }
  console.log(`${brand.name}: ${ids.size} products listed, reading each page ${DELAY / 1000}s apart`);

  // 2. Each product page.
  const items = [];
  const unknown = new Map();
  let errors = 0;
  let rank = 0;
  for (const id of ids) {
    const url = `${SITE}/product-details/${id}`;
    let html;
    try {
      html = await page(url);
      errors = 0;
    } catch (err) {
      if (err.refused) throw err;
      if (++errors >= 10) throw new Error(`10 pages in a row failed (${err.message})`);
      continue;
    } finally {
      await sleep(DELAY);
    }
    let ld;
    try {
      ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
        .map((m) => JSON.parse(m[1]))
        .find((x) => x['@type'] === 'Product');
    } catch {}
    if (!ld?.offers || !/InStock/i.test(ld.offers.availability ?? '')) continue;

    // Breadcrumb: "หน้าแรก สินค้าผู้ชาย เสื้อโปโล <name> <name> PRODUCT CODE"
    // (sections: สินค้าผู้ชาย men's, สินค้าผู้หญิง women's, ACCESSORIES ...)
    const crumbs = /หน้าแรก (.*?) PRODUCT CODE/.exec(text(html))?.[1] ?? '';
    const sectionWord = crumbs.split(' ')[0] ?? '';
    const section = /ผู้ชาย|^MEN$/i.test(sectionWord) ? 'MEN' : /ผู้หญิง|^WOMEN$/i.test(sectionWord) ? 'WOMEN' : /เด็ก|^KIDS?$/i.test(sectionWord) ? 'KIDS' : sectionWord.toUpperCase();
    const label = crumbs.slice(sectionWord.length).split(ld.name).join('').trim();
    const category = section === 'KIDS' ? 'other' : (fromLabel(label) ?? fromLabel(ld.name) ?? byName(ld.name));
    if (!fromLabel(label)) unknown.set(label, (unknown.get(label) ?? 0) + 1);

    const price = Number(ld.offers.price);
    const full = Number(ld.offers.originalPrice) || price;
    items.push({
      id: `${brand.id}-${id}`,
      brand: brand.name,
      name: ld.name,
      nameTh: ld.name,
      // The section decides; in Accessories the name may say who it is for.
      gender: /unisex/i.test(ld.name) ? 'unisex' : section === 'MEN' ? 'men' : section === 'WOMEN' ? 'women' : /ผู้หญิง|women/i.test(`${label} ${ld.name}`) ? 'women' : /ผู้ชาย|\bmen\b/i.test(`${label} ${ld.name}`) ? 'men' : 'unisex',
      url,
      urlTh: url,
      image: ld.image ?? '',
      price,
      fullPrice: Math.max(price, full),
      sizes: [],
      colors: [],
      storeOnly: false,
      category,
      rating: null,
      rank: { men: rank, women: rank++ },
    });
  }
  if (unknown.size) console.log(`${brand.name}: store categories not in the list (sorted by name): ${[...unknown].map(([l, n]) => `${l || '(none)'} ×${n}`).join(', ')}`);
  return items;
}
