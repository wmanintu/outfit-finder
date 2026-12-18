// COS Thailand (th.cos.com): the brand's own Thai store (cos.com links to it
// for Thailand). Its robots.txt allows readers everywhere except account,
// checkout and search pages.
//
// Read politely, one page at a time, 5 seconds apart, under an honest user
// agent; if the store refuses (HTTP 403/429), the reader stops and COS is
// left out of that update. It never retries in disguise.
//
// 1. Category pages (Women / Men, Clothing / Accessories), 60 products a page:
//    name, link, photo and price.
// 2. Each product's page, for its stock per size and colour.
// About 500 products, so a full read takes 45 minutes or so: COS is `slow`
// and runs in the weekly workflow (.github/workflows/slow-stores.yml).
// `COS_LIMIT=10 npm run fetch -- cos` reads only the first 10 products.
import { byName } from './words.mjs';

const SITE = 'https://th.cos.com';
const UA = 'MeeMaiBot/1.0 (+https://github.com/wmanintu/outfit-finder; free, read-only list of clothes in stock in Thailand)';
const DELAY = Number(process.env.COS_DELAY_MS ?? 5_000);
const LISTS = [
  ['women', 'cos/women/clothing.html'],
  ['women', 'cos/women/accessories.html'],
  ['men', 'cos/men/clothing.html'],
  ['men', 'cos/men/accessories.html'],
];
const MAX_PAGES = 20;
const SIZE_ORDER = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', 'ONE SIZE'];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const decode = (s) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;?/g, ' ')
    .replace(/&amp;/g, '&');
const baht = (s) => Number(String(s).replace(/[^\d.]/g, ''));

async function page(url) {
  const res = await fetch(url, { headers: { 'user-agent': UA, 'accept-language': 'en' }, signal: AbortSignal.timeout(60_000) });
  if (res.status === 403 || res.status === 429) {
    const err = new Error(`the site refused the reader (HTTP ${res.status}), stopping`);
    err.refused = true;
    throw err;
  }
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.text();
}

// Product cards on a category page.
function cardsOf(html) {
  const out = [];
  for (const chunk of html.split('class="gx-0 product-card-container"').slice(1)) {
    const url = /href="(https:\/\/th\.cos\.com\/th_en\/[^"]+\.html)"/.exec(chunk)?.[1];
    const name = /<span class="product-name text-truncate">\s*([^<]+?)\s*<\/span>/.exec(chunk)?.[1];
    if (!url || !name) continue;
    const image = /<img[^>]*\ssrc="([^"]+)"/.exec(chunk)?.[1] ?? '';
    const priceBlock = /<span class="card-text product-price">([\s\S]*?)<\/span>\s*<\/div>/.exec(chunk)?.[1] ?? '';
    const prices = [...priceBlock.matchAll(/฿\s?([\d,]+)/g)].map((m) => baht(m[1]));
    if (!prices.length) continue;
    out.push({ url, name: decode(name).trim(), image, price: Math.min(...prices), fullPrice: Math.max(...prices) });
  }
  return out;
}

// Stock per size and colour on a product page:
// <input type="hidden" id="allproducts" value='[{"color":"Brown","size":"42","is_in_stock":true,...}]'>
function stockOf(html) {
  const raw = /id="allproducts"\s+value='([^']*)'/.exec(html)?.[1];
  if (!raw) return null;
  try {
    return JSON.parse(decode(raw));
  } catch {
    return null;
  }
}

const sizeRank = (s) => {
  const i = SIZE_ORDER.indexOf(s.toUpperCase());
  return i === -1 ? 99 : i;
};

export async function fetchCos(brand) {
  // 1. The product lists.
  const found = new Map(); // url -> card with genders
  let first = true;
  for (const [gender, path] of LISTS) {
    for (let n = 1; n <= MAX_PAGES; n++) {
      if (!first) await sleep(DELAY);
      first = false;
      const cards = cardsOf(await page(`${SITE}/th_en/${path}${n > 1 ? `?p=${n}` : ''}`));
      let added = 0;
      for (const c of cards) {
        const seen = found.get(c.url);
        if (seen) {
          if (!seen.genders.includes(gender)) seen.genders.push(gender);
          continue;
        }
        found.set(c.url, { ...c, genders: [gender], rank: found.size });
        added++;
      }
      if (!added) break; // past the last page
    }
  }
  let cards = [...found.values()];
  const limit = Number(process.env.COS_LIMIT) || cards.length;
  cards = cards.slice(0, limit);
  console.log(`${brand.name}: ${cards.length} products listed, reading each page ${DELAY / 1000}s apart (about ${Math.ceil((cards.length * DELAY) / 60000)} min)`);

  // 2. Stock per size from each product page.
  const items = [];
  let errors = 0;
  for (const [i, c] of cards.entries()) {
    await sleep(DELAY);
    let stock;
    try {
      stock = stockOf(await page(c.url));
      errors = 0;
    } catch (err) {
      if (err.refused) throw err;
      if (++errors >= 10) throw new Error(`10 pages in a row failed (${err.message})`);
      continue;
    }
    if ((i + 1) % 100 === 0) console.log(`  ${i + 1}/${cards.length} read, ${items.length} in stock`);
    const inStock = (stock ?? []).filter((v) => v.is_in_stock);
    if (!inStock.length) continue;
    const sizes = [...new Set(inStock.map((v) => String(v.size ?? '').trim()).filter(Boolean))].map((s) => (/^one ?size$/i.test(s) ? 'One Size' : s));
    const category = byName(c.name);
    items.push({
      id: `${brand.id}-${c.url.split('/').pop().replace(/\.html$/, '')}`,
      brand: brand.name,
      name: c.name,
      nameTh: c.name,
      gender: c.genders.length > 1 ? 'unisex' : c.genders[0],
      url: c.url,
      urlTh: c.url.replace('/th_en/', '/th_th/'),
      image: c.image,
      price: c.price,
      fullPrice: c.fullPrice,
      sizes: sizes.sort((a, b) => sizeRank(a) - sizeRank(b) || a.localeCompare(b, 'en', { numeric: true })),
      colors: [...new Set(inStock.map((v) => String(v.color ?? '').trim()).filter(Boolean))],
      storeOnly: false,
      category,
      rating: null,
      rank: { men: c.rank, women: c.rank },
    });
  }
  return items;
}
