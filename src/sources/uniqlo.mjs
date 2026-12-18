// Uniqlo Thailand: the same JSON API the uniqlo.com/th website uses.
import { get, mapLimit } from '../http.mjs';

const BASE = 'https://www.uniqlo.com/th/api/commerce/v5';
const API = `${BASE}/en`;
const HEADERS = { 'x-fr-clientid': 'uq.th.web-spa' };

// Uniqlo's "classes" (sections) per gender that hold things this app is
// about. Innerwear & socks, HEATTECH and AIRism are left out on purpose.
const SECTIONS = [
  {
    gender: 'men',
    id: 6987,
    classes: {
      8367: 'Outerwear',
      95187: 'Shirts & Polo Shirts',
      8368: 'T-Shirts, Sweats & Fleece',
      95186: 'Knitwear & Sweaters',
      8369: 'Bottoms',
      8371: 'Loungewear',
      8372: 'Accessories',
    },
  },
  {
    gender: 'women',
    id: 6986,
    classes: {
      8356: 'Outerwear',
      95183: 'Shirts & Blouses',
      8357: 'T-Shirts, Sweats & Fleece',
      95182: 'Knitwear & Cardigans',
      8359: 'Bottoms',
      8358: 'Dresses & Skirts',
      8361: 'Loungewear & Pajamas',
      8363: 'Accessories',
    },
  },
];

async function listClass(genderId, classId, lang = 'en') {
  const items = [];
  for (let offset = 0; ; offset += 100) {
    const data = await get(`${BASE}/${lang}/products/search?httpFailure=true`, {
      method: 'POST',
      headers: { ...HEADERS, 'content-type': 'application/json' },
      body: JSON.stringify({ genderIds: [genderId], classIds: [Number(classId)], offset, limit: 100 }),
    });
    const r = data.result;
    items.push(...r.items);
    if (offset + 100 >= r.pagination.total) break;
  }
  return items;
}

const flagCodes = (p) =>
  [...(p.representative?.flags?.priceFlags ?? []), ...(p.representative?.flags?.productFlags ?? [])].map(
    (f) => f.code,
  );

// Which sizes of a product can be bought online right now.
async function sizesInStock(p) {
  const base = `${API}/products/${p.productId}/price-groups/${p.priceGroup}`;
  const [l2s, stock] = await Promise.all([
    get(`${base}/l2s?withPrices=false&withStocks=false&httpFailure=true`, { headers: HEADERS }),
    get(`${base}/stock?httpFailure=true`, { headers: HEADERS }),
  ]);
  const sizeName = Object.fromEntries((p.sizes ?? []).map((s) => [s.code, s.name]));
  const order = (p.sizes ?? []).map((s) => s.code);
  const inStock = new Set();
  for (const l2 of l2s.result.l2s ?? []) {
    const s = stock.result[l2.l2Id];
    if (l2.sales && s && s.statusCode !== 'STOCK_OUT' && s.quantity > 0) inStock.add(l2.size.code);
  }
  return order.filter((c) => inStock.has(c)).map((c) => sizeName[c]);
}

// Unisex items often lead with a photo of the other gender; prefer one that
// matches (a man for unisex items, since women's sections show women).
function pickImage(images = {}, color, gender) {
  const want = gender === 'women' ? 'Women' : 'Men';
  const onMan = (img) => img?.model?.some((m) => m.modelGender === want);
  const main = images.main ?? {};
  if (onMan(main[color])) return main[color].image;
  const anyMain = Object.values(main).find(onMan);
  if (anyMain) return anyMain.image;
  const sub = (images.sub ?? []).find(onMan);
  if (sub) return sub.image;
  return main[color]?.image ?? Object.values(main)[0]?.image;
}

export async function fetchUniqlo(brand) {
  const seen = new Map();
  for (const section of SECTIONS) for (const [classId, className] of Object.entries(section.classes)) {
    for (const p of await listClass(section.id, classId)) {
      // A product can sit in several classes (easy shorts are Bottoms and
      // Loungewear); remember them all.
      if (seen.has(p.productId)) {
        const e = seen.get(p.productId);
        if (!e.classNames.includes(className)) e.classNames.push(className);
        if (e.gender !== section.gender) e.gender = 'unisex';
        continue;
      }
      const flags = flagCodes(p);
      if (flags.includes('comingSoon') || p.representative?.sales === false) continue;
      const gender = { MEN: 'men', WOMEN: 'women', UNISEX: 'unisex' }[p.genderCategory] ?? section.gender;
      seen.set(p.productId, { p, gender, classNames: [className] });
    }
  }

  // Thai product names, from the same listing in Thai.
  const nameTh = new Map();
  for (const section of SECTIONS)
    for (const classId of Object.keys(section.classes))
      for (const p of await listClass(section.id, classId, 'th').catch(() => [])) nameTh.set(p.productId, p.name);

  const entries = [...seen.values()];
  const items = await mapLimit(entries, 6, async ({ p, gender, classNames }) => {
    let sizes = [];
    let storeOnly = Boolean(p.storeStockOnly);
    if (!storeOnly) {
      try {
        sizes = await sizesInStock(p);
      } catch {
        return null; // could not confirm stock: leave it out
      }
      if (sizes.length === 0) return null; // sold out online
    }
    const color = p.representativeColorDisplayCode;
    const promo = p.prices.promo?.value;
    return {
      id: `uniqlo-${p.productId}`,
      brand: brand.name,
      name: p.name,
      nameTh: nameTh.get(p.productId) ?? p.name,
      gender,
      url: `https://www.uniqlo.com/th/en/products/${p.productId}/${p.priceGroup}`,
      urlTh: `https://www.uniqlo.com/th/th/products/${p.productId}/${p.priceGroup}`,
      image: pickImage(p.images, color, gender),
      price: promo ?? p.prices.base.value,
      fullPrice: p.prices.base.value,
      sizes,
      colors: (p.colors ?? []).map((c) => c.name),
      storeOnly,
      category: classNames.join(' / '),
      rating: p.rating?.count ? p.rating.average : null,
    };
  });
  return items.filter(Boolean);
}
