// Charles & Keith Thailand (charleskeith.co.th): the brand's own store.
//
// Read politely, by the rules in the site's robots.txt:
// - one page at a time, waiting its Crawl-delay (10 seconds) between pages;
// - only pages it allows: the sitemap and the product pages. Category pages
//   load their products through /on/demandware.store/, which it disallows,
//   so the product list comes from the sitemap instead;
// - an honest user agent that names this project.
// If the site starts refusing (HTTP 403/429), the reader stops and the brand
// is left out of that update: it never retries in disguise.
//
// That makes about 1,500 pages, so a full read takes about 4.5 hours. It
// runs once a week in its own workflow (.github/workflows/charleskeith.yml).
// `CK_LIMIT=20 npm run fetch -- charles-keith` reads only the first 20.
import { get } from '../http.mjs';

const SITE = 'https://www.charleskeith.co.th';
const UA = 'OutfitFinderBot/1.0 (+https://github.com/wmanintu/outfit-finder; free, read-only list of clothes in stock in Thailand)';
const MIN_DELAY = 10; // seconds, also the site's own Crawl-delay

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const decode = (s) => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');

async function page(url) {
  // One try only: a failure is reported, not hammered.
  const res = await fetch(url, { headers: { 'user-agent': UA, 'accept-language': 'en' }, signal: AbortSignal.timeout(60_000) });
  if (res.status === 403 || res.status === 429) {
    const err = new Error(`the site refused the reader (HTTP ${res.status}), stopping`);
    err.refused = true;
    throw err;
  }
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.text();
}

// Crawl-delay for "User-agent: *" in robots.txt.
async function crawlDelay() {
  const robots = await page(`${SITE}/robots.txt`);
  let inStar = false;
  for (const line of robots.split('\n')) {
    const [k, ...v] = line.split(':');
    const key = k.trim().toLowerCase();
    const value = v.join(':').trim();
    if (key === 'user-agent') inStar = value === '*';
    else if (inStar && key === 'crawl-delay') return Math.max(MIN_DELAY, Number(value) || 0);
  }
  return MIN_DELAY;
}

// The product page does not name its category, but the product code does:
// CK1/SL1 shoes, CK2/SL2 bags, CK6/SL6 wallets and card holders; the other
// lines (sunglasses, jewellery, charms) are not listed, except belts. The
// result uses the same category names as Central Online, so the same entries
// of src/category-map.mjs apply.
function categoryOf(code, name) {
  const line = /^(?:CK|SL)(\d)/.exec(code)?.[1];
  if (line === '1') return /sneaker|trainer/i.test(name) ? 'shoes / sneakers' : 'shoes';
  if (line === '2') {
    if (/backpack/i.test(name)) return 'bags / backpacks';
    if (/tote/i.test(name)) return 'bags / tote bags';
    if (/clutch|pochette|wristlet/i.test(name)) return 'bags / clutches';
    if (/shoulder|crossbody|cross-body|sling|hobo|saddle|bucket|baguette|messenger/i.test(name)) return 'bags / shoulder bags';
    return 'bags';
  }
  if (line === '6') return 'bags / wallets';
  if (/\bbelt\b/i.test(name)) return 'accessories / belts';
  return 'other';
}

const locs = (xml) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());

function productOf(html, url) {
  const ldText = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html)?.[1];
  if (!ldText) return null;
  let ld;
  try {
    ld = JSON.parse(ldText);
  } catch {
    return null;
  }
  if (ld['@type'] !== 'Product' || !ld.offers) return null;
  const inStock = /InStock|LimitedAvailability/.test(ld.offers.availability ?? '');
  // Prices shown on the page: the sale price and, when reduced, the old one.
  const block = /class="pdp-prices[\s\S]{0,2500}?<\/div>\s*<\/div>/.exec(html)?.[0] ?? '';
  const shown = [...block.matchAll(/฿\s?([\d,]+(?:\.\d+)?)/g)].map((m) => Number(m[1].replace(/,/g, '')));
  const price = Number(ld.offers.price) || Math.min(...shown);
  const fullPrice = Math.max(price, ...shown.filter(Number.isFinite));
  return {
    inStock,
    name: decode(String(ld.name ?? '')).trim(),
    image: String(ld.image ?? '').replace(/\?.*$/, '') + '?sw=600&sh=800',
    price,
    fullPrice,
    color: String(ld.color ?? ''),
    url,
  };
}

export async function fetchCharlesKeith(brand) {
  const delay = (await crawlDelay()) * 1000;
  await sleep(delay);
  const index = await page(`${SITE}/th/sitemap_index.xml`);
  const productMaps = locs(index).filter((u) => /product/i.test(u));
  let urls = [];
  for (const map of productMaps) {
    await sleep(delay);
    urls.push(...locs(await page(map)).filter((u) => u.includes('/th-en/') && !/GIFTCARD/i.test(u)));
  }
  urls = [...new Set(urls)];
  const limit = Number(process.env.CK_LIMIT) || urls.length;
  urls = urls.slice(0, limit);
  console.log(`${brand.name}: ${urls.length} product pages, one every ${delay / 1000}s (about ${Math.ceil((urls.length * delay) / 60000)} min)`);

  const items = [];
  let errors = 0;
  for (const [i, url] of urls.entries()) {
    await sleep(delay);
    let html;
    try {
      html = await page(url);
      errors = 0;
    } catch (err) {
      if (err.refused) throw err;
      // A product removed since the sitemap was made: skip it.
      if (++errors >= 10) throw new Error(`10 pages in a row failed (${err.message})`);
      continue;
    }
    const p = productOf(html, url);
    if ((i + 1) % 100 === 0) console.log(`  ${i + 1}/${urls.length} read, ${items.length} in stock`);
    if (!p?.inStock || !p.name) continue;
    const name = p.name;
    items.push({
      id: `${brand.id}-${url.split('/').pop().replace(/\.html$/, '')}`,
      brand: brand.name,
      name,
      nameTh: name,
      // The Thai store's line is women's; a men's piece says so in its name.
      gender: /\bmen'?s\b/i.test(name) ? 'men' : /unisex/i.test(name) ? 'unisex' : 'women',
      url,
      urlTh: url.replace('/th-en/', '/th/'),
      image: p.image,
      price: p.price,
      fullPrice: p.fullPrice,
      // Stock per size is loaded by the page's script from a disallowed
      // address, so sizes are left out rather than guessed.
      sizes: [],
      colors: p.color ? [p.color] : [],
      storeOnly: false,
      category: categoryOf(url.split('/').pop(), name),
      rating: null,
      rank: { women: i, men: i },
    });
  }
  return items;
}
