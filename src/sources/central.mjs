// Central Online (central.co.th): brand listing pages. Each page carries its
// product data (with stock) inside the HTML, so we read it from there.
import { get, mapLimit } from '../http.mjs';

const SITE = 'https://www.central.co.th';
const ASSETS = 'https://assets.central.co.th/';
const SIZE_ORDER = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '2XL', '3XL', '4XL', 'F', 'FREE'];

// Next.js streams page data as `self.__next_f.push([1,"..."])` strings.
function pageData(html) {
  let flight = '';
  for (const m of html.matchAll(/self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)/g)) {
    flight += JSON.parse(m[1]);
  }
  return flight;
}

// Parse the JSON value that starts at s[i].
function jsonAt(s, i) {
  let depth = 0;
  let inStr = false;
  let esc = false;
  for (let j = i; j < s.length; j++) {
    const c = s[j];
    if (inStr) {
      if (esc) esc = false;
      else if (c === '\\') esc = true;
      else if (c === '"') inStr = false;
    } else if (c === '"') inStr = true;
    else if (c === '[' || c === '{') depth++;
    else if (c === ']' || c === '}') {
      depth--;
      if (depth === 0) return JSON.parse(s.slice(i, j + 1));
    }
  }
  return null;
}

function hitsOf(flight) {
  const i = flight.indexOf('"hits":[');
  if (i === -1) return { hits: [], pages: 0 };
  const pages = Number(/"nbPages":(\d+)/.exec(flight)?.[1] ?? 1);
  return { hits: jsonAt(flight, i + 7) ?? [], pages };
}

// Page data shares repeated values as "$..." references; ignore those.
const str = (v) => (typeof v === 'string' && !v.startsWith('$') ? v : '');
const arr = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string' && !x.startsWith('$')) : []);

// A listing page shows only its first 20 products, and further pages are
// loaded by the site's own search service, which we do not use. So we walk
// the brand's category tree instead (Men -> Clothing -> Polos ...): each
// smaller category shows its own first 20, which together cover most of a
// brand. A category with more than 20 products is still only partly seen.
const MAX_PAGES = 150;
const SKIP_PATH = /(underwear|lingerie|innerwear|socks|kids|baby|mom|beauty|fragrance|perfume|watch|jewel|eyewear|sunglass|home|travel|luggage)/;

async function listPath(root) {
  const seen = new Set([root]);
  let level = [root];
  const all = [];
  while (level.length && seen.size <= MAX_PAGES) {
    const pages = await mapLimit(level, 4, async (path) => {
      const html = await get(`${SITE}/en/${path}`, { json: false });
      const children = [...html.matchAll(/\/en\/([a-z0-9\-/]+)/g)]
        .map((m) => m[1].replace(/\/$/, ''))
        .filter((p) => p.startsWith(`${path}/`) && !SKIP_PATH.test(p.slice(root.length)));
      return { hits: hitsOf(pageData(html)).hits, children };
    });
    level = [];
    for (const { hits, children } of pages) {
      all.push(...hits);
      for (const ch of children) {
        if (seen.has(ch) || seen.size > MAX_PAGES) continue;
        seen.add(ch);
        level.push(ch);
      }
    }
  }
  return all;
}

export async function fetchCentral(brand) {
  // One listing row is one size of a product; group sizes under their parent.
  const products = new Map();
  const position = { men: 0, women: 0 };
  const names = new Set((brand.match ?? [brand.name]).map((n) => n.toLowerCase()));
  for (const path of brand.paths) {
    const listedFor = /\/men\b/.test(path) ? ['men'] : /\/women\b/.test(path) ? ['women'] : ['men', 'women'];
    for (const h of await listPath(path)) {
      const pos = {};
      for (const g of listedFor) pos[g] = position[g]++;
      if (!names.has(str(h.brand_name).toLowerCase())) continue;
      const genders = arr(h.gender_standardize_en);
      const cats = arr(h.categories_en);
      const name = str(h.name_en);
      const isWomen = genders.some((g) => /^women/i.test(g)) || (!genders.length && cats.some((c) => /^women/i.test(c)));
      const isMen = genders.some((g) => /^men/i.test(g)) || (!genders.length && cats.some((c) => /^men/i.test(c)));
      const gender =
        /unisex/i.test(name) || genders.some((g) => /unisex/i.test(g)) || (isMen && isWomen)
          ? 'unisex'
          : isWomen
            ? 'women'
            : isMen
              ? 'men'
              : 'unisex';
      if (cats.some((c) => /^(kids|baby|mom)/i.test(c))) continue;

      const key = str(h.parent_sku) || str(h.sku);
      if (!key) continue;
      let p = products.get(key);
      if (!p) {
        p = {
          id: `${brand.id}-${key}`,
          brand: brand.name,
          name,
          nameTh: str(h.name_th) || name,
          gender,
          url: `${SITE}/en/${str(h.url_key)}`,
          urlTh: `${SITE}/th/${str(h.url_key)}`,
          image: str(h.image_url) ? ASSETS + str(h.image_url) : '',
          price: h.final_price ?? h.price,
          fullPrice: h.price,
          sizes: new Set(),
          colors: new Set(),
          storeOnly: false,
          category: cats.slice(1).join(' / '),
          // Who sells it on the marketplace: the brand's own shop or a retailer.
          seller: str(h.marketplace_seller) || str(h.seller),
          rating: null,
          rank: {},
          _inStock: false,
        };
        products.set(key, p);
      }
      for (const [g, n] of Object.entries(pos)) p.rank[g] ??= n;
      const inStock = h.stock?.is_in_stock === true;
      if (inStock) {
        p._inStock = true;
        p.price = Math.min(p.price, h.final_price ?? h.price);
        if (str(h.size)) p.sizes.add(str(h.size));
        const color = str(h.color_en).split('|')[0].trim();
        if (color) p.colors.add(color);
      }
    }
  }

  const rank = (s) => {
    const i = SIZE_ORDER.indexOf(s.toUpperCase());
    return i === -1 ? 99 : i;
  };
  return [...products.values()]
    .filter((p) => p._inStock && p.name && p.url)
    .map(({ _inStock, ...p }) => ({
      ...p,
      sizes: [...p.sizes].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b, 'en', { numeric: true })),
      colors: [...p.colors],
    }));
}
