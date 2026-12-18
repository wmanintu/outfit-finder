// The category map: each store category -> where its products go on the site.
// It is reviewed once per category, so the thousands of products inside need
// no review. `npm run classify` lists any store category that is not here yet
// (data/unmapped.md), with example products.
//
// Keys are the store's own category path in lower case, without the
// "Men"/"Women" in front of each level (gender is read separately):
//   Central Online  "Men Clothing / Men Shirts / Men Formal Shirts"
//                -> 'clothing / shirts / formal shirts'
//   UNIQLO          one section name, e.g. 'uniqlo / outerwear'
// A key also covers everything below it: 'clothing / shirts' applies to
// 'clothing / shirts / linen shirts' unless that has its own entry.
//
// Values:
//   { skip: true }                 never listed (underwear, beauty, kids...)
//   { group: 'shoes' | 'bags' | 'wallets' | 'belts' }   an accessory
//   { outfits: ['work', 'weekend'] }                    outfits it suits
//   piece: 'Shirts'                the piece filter; left out = from the name
//   sport: 'running'               the sport, when the name does not say
// No `outfits` or `group` means the name rules decide (for broad sections
// like UNIQLO's "Bottoms").
//
// The product name still adjusts the result: pyjamas go to Sleep & lounge,
// graphic or denim pieces leave Work, named sports (running, golf...) go to
// Sport, and key rings, innerwear and the like are dropped.

export const CATEGORY_MAP = {
  // --- Never listed -------------------------------------------------------
  'accessories / hats & caps': { skip: true },
  'accessories / hats & hair accessories': { skip: true },
  'accessories / scarves & gloves': { skip: true },
  'accessories / socks': { skip: true },
  'bags / makeup bags': { skip: true },
  'clothing / sleepwear / sleep shirts': { skip: true }, // undershirts (tank tops)
  'eyewear & sunglasses': { skip: true },
  'shoes / shoe accessories': { skip: true },
  'sports apparel / sports bra': { skip: true },
  underwear: { skip: true },
  'charleskeith / other': { skip: true }, // sunglasses, jewellery, charms
  'levis / other': { skip: true },
  'skechers / other': { skip: true },
  other: { skip: true }, // own-store items that are not clothes, shoes, bags or belts

  // --- Accessories --------------------------------------------------------
  'accessories / belts': { group: 'belts', piece: 'Belts' },
  'accessories / belts & suspenders': { group: 'belts', piece: 'Belts' },
  bags: { group: 'bags' },
  'bags / card holders': { group: 'wallets', piece: 'Wallets' },
  'bags / purses & wallets': { group: 'wallets', piece: 'Wallets' },
  'bags / wallets': { group: 'wallets', piece: 'Wallets' },
  'bags / backpacks': { group: 'bags', piece: 'Backpacks' },
  'bags / cross body bags': { group: 'bags', piece: 'Shoulder bags' },
  'bags / shoulder bags': { group: 'bags', piece: 'Shoulder bags' },
  'bags / tote bags': { group: 'bags', piece: 'Totes' },
  'bags / clutches': { group: 'bags', piece: 'Other bags' },
  'bags / duffle bags': { group: 'bags', piece: 'Other bags' },
  'bags / handbags': { group: 'bags', piece: 'Other bags' },
  'bags / laptop bags & briefcases': { group: 'bags', piece: 'Other bags' },
  'bags / sport bags': { group: 'bags', piece: 'Other bags' },
  shoes: { group: 'shoes', piece: 'Shoes' },
  'shoes / sneakers': { group: 'shoes', piece: 'Sneakers' },
  // Includes lifestyle shoes, so no sport unless the name names one.
  'shoes / sport shoes': { group: 'shoes', piece: 'Sneakers' },
  'shoes / sport shoes / badminton shoes': { group: 'shoes', piece: 'Sneakers', sport: 'racket' },
  'shoes / sport shoes / tennis shoes': { group: 'shoes', piece: 'Sneakers', sport: 'racket' },
  'shoes / sport shoes / basketball shoes': { group: 'shoes', piece: 'Sneakers', sport: 'basketball' },
  'shoes / sport shoes / football shoes': { group: 'shoes', piece: 'Sneakers', sport: 'football' },
  'shoes / sport shoes / futsal shoes': { group: 'shoes', piece: 'Sneakers', sport: 'football' },
  'shoes / sport shoes / golf shoes': { group: 'shoes', piece: 'Sneakers', sport: 'golf' },
  'shoes / sport shoes / running shoes': { group: 'shoes', piece: 'Sneakers', sport: 'running' },

  // --- Clothes: Central Online -------------------------------------------
  clothing: {}, // a few products filed at the top level: name rules decide
  'clothing / dresses': { outfits: ['weekend'], piece: 'Dresses' },
  'clothing / dresses / midi dresses': { outfits: ['work', 'weekend'], piece: 'Dresses' },
  'clothing / hoodies': { outfits: ['weekend'], piece: 'Hoodies & sweats' },
  'clothing / jackets & coats': { outfits: ['weekend'], piece: 'Jackets & coats' },
  'clothing / jackets & coats / blazers': { outfits: ['work'], piece: 'Jackets & coats' },
  'clothing / jackets & coats / suits & blazers': { outfits: ['work'], piece: 'Jackets & coats' },
  'clothing / jackets & coats / coats': { outfits: ['work', 'weekend'], piece: 'Jackets & coats' },
  'clothing / knitwear': { outfits: ['work', 'weekend'], piece: 'Knitwear' },
  'clothing / jackets & coats / cardigans': { outfits: ['work', 'weekend'], piece: 'Knitwear' },
  'clothing / jeans': { outfits: ['weekend'], piece: 'Jeans' },
  'clothing / jeans / jeans jackets': { outfits: ['weekend'], piece: 'Jackets & coats' },
  'clothing / jeans / jeans shirts': { outfits: ['weekend'], piece: 'Shirts' },
  'clothing / jeans / jeans skirts': { outfits: ['weekend'], piece: 'Skirts' },
  'clothing / pants': {}, // pants and shorts mixed: name rules decide
  'clothing / pants / cargo pants': { outfits: ['weekend'], piece: 'Pants' },
  'clothing / pants / woman cargo pants': { outfits: ['weekend'], piece: 'Pants' },
  'clothing / pants / chino pants': { outfits: ['work', 'weekend'], piece: 'Pants' },
  'clothing / pants / cropped & ankle pants': { outfits: ['work', 'weekend'], piece: 'Pants' },
  'clothing / pants / straight legs trousers': { outfits: ['work', 'weekend'], piece: 'Pants' },
  'clothing / pants / wide leg trousers': { outfits: ['work', 'weekend'], piece: 'Pants' },
  'clothing / pants / suit pants': { outfits: ['work'], piece: 'Pants' },
  'clothing / pants / fisherman pants': { outfits: ['weekend'], piece: 'Pants' },
  'clothing / pants / loose pants': { outfits: ['weekend'], piece: 'Pants' },
  'clothing / pants / skinny pants': { outfits: ['weekend'], piece: 'Pants' },
  'clothing / pants / leggings': { outfits: ['weekend', 'sport'], piece: 'Pants' },
  'clothing / polos': { outfits: ['work', 'weekend'], piece: 'Polos' },
  'clothing / tops / polos': { outfits: ['work', 'weekend'], piece: 'Polos' },
  'clothing / shirts': { outfits: ['weekend'], piece: 'Shirts' }, // dress shirts get Work from the name
  'clothing / shirts / casual shirts': { outfits: ['weekend'], piece: 'Shirts' },
  'clothing / shirts / formal shirts': { outfits: ['work'], piece: 'Shirts' },
  'clothing / tops / casual shirts': { outfits: ['weekend'], piece: 'Shirts' },
  'clothing / tops / formal shirts': { outfits: ['work'], piece: 'Shirts' },
  'clothing / tops / blouses': { outfits: ['work', 'weekend'], piece: 'Blouses' },
  'clothing / shorts': { outfits: ['weekend'], piece: 'Shorts' },
  'clothing / shorts / skirt pants': { outfits: ['weekend'], piece: 'Skirts' },
  'clothing / skirts': { outfits: ['weekend'], piece: 'Skirts' },
  'clothing / skirts / midi skirts': { outfits: ['work', 'weekend'], piece: 'Skirts' },
  'clothing / sleepwear': { outfits: ['sleepwear'], piece: 'Pyjamas' },
  'clothing / suits': { outfits: ['work'], piece: 'Jackets & coats' },
  'clothing / suits / suit vests': { outfits: ['weekend'], piece: 'Jackets & coats' }, // down vests, filed as suits
  'clothing / sweaters & sweat shirts': { outfits: ['weekend'], piece: 'Hoodies & sweats' },
  'clothing / tops / sweaters & sweat shirts': { outfits: ['weekend'], piece: 'Hoodies & sweats' },
  'clothing / tops / hoodies': { outfits: ['weekend'], piece: 'Hoodies & sweats' },
  'clothing / t-shirts': { outfits: ['weekend'], piece: 'T-shirts' },
  'clothing / tops / t-shirts': { outfits: ['weekend'], piece: 'T-shirts' },
  'clothing / tops / crop tops': { outfits: ['weekend'], piece: 'Tops' },
  'clothing / tops / tank tops': { outfits: ['weekend'], piece: 'Tops' },
  'sports apparel': { outfits: ['sport'] },
  'sports apparel / sports bottoms / joggers & sweatpants': { outfits: ['sport', 'weekend'], piece: 'Pants' },
  'sports apparel / sports bottoms / training shorts': { outfits: ['sport', 'weekend'], piece: 'Shorts' },
  'sports apparel / sports bottoms / yoga pants': { outfits: ['sport'], piece: 'Pants', sport: 'yoga' },
  'sports apparel / sports tops': { outfits: ['sport'], piece: 'Tops' },
  'sports apparel / swimwear': { outfits: ['sport'], piece: 'Swimwear', sport: 'swimming' },
  'gifts for him': {}, // gift sets: name rules decide
  '(no category)': {}, // some ANELLO bags have no category: name rules decide

  // --- Clothes: UNIQLO (broad sections, so the name decides the piece) ----
  'uniqlo / accessories': {}, // bags, belts, hats...: name rules decide
  'uniqlo / bottoms': {},
  'uniqlo / dresses & skirts': {},
  'uniqlo / knitwear & cardigans': { outfits: ['work', 'weekend'], piece: 'Knitwear' },
  'uniqlo / knitwear & sweaters': { outfits: ['work', 'weekend'], piece: 'Knitwear' },
  'uniqlo / loungewear & pajamas': {}, // also everyday easy shorts: only pyjamas count as sleepwear
  'uniqlo / outerwear': {},
  'uniqlo / shirts & blouses': {},
  'uniqlo / shirts & polo shirts': {},
  'uniqlo / t-shirts, sweats & fleece': { outfits: ['weekend'] },
};

// One-off fixes for single products the rules get wrong: a pattern on the
// product name (and, optionally, the brand) and the rule to use instead.
// Checked before the category map. Keep this short: if a pattern keeps
// coming back, fix the rule or the map instead.
//   { brand: 'LEVI\'S', name: /reversible classic belt/i, rule: { group: 'belts' } },
export const PRODUCT_FIXES = [];

const GENDER_PREFIX = /^(men's|women's|mens|womens|men|women|unisex|ladies)\s+/;

function centralKeys(category) {
  const levels = category
    .toLowerCase()
    .split('/')
    .map((s) => s.trim().replace(GENDER_PREFIX, ''))
    .filter(Boolean);
  // Most specific first: a / b / c, then a / b, then a.
  return levels.map((_, i) => levels.slice(0, levels.length - i).join(' / '));
}

// The keys to try for a product, most specific first. The first is the one
// reported when nothing matches.
export function categoryKeys(item) {
  // Brands read from their own stores (Charles & Keith, Levi's, Skechers):
  // categories named like Central Online's (see src/sources/).
  if (/charleskeith\.co\.th|levi\.co\.th|skechers\.co\.th|benlai\.co\.th|greyhound\.co\.th|jaspal\.com|th\.cos\.com|bhpcthailand\.com/.test(item.url)) {
    const parts = (item.category || 'other').split(' / ');
    return parts.map((_, i) => parts.slice(0, parts.length - i).join(' / ')).concat(item.category === 'other' ? ['charleskeith / other'] : []);
  }
  if (/uniqlo\.com/.test(item.url)) {
    const sections = item.category.split(' / ').filter(Boolean);
    return sections.length ? sections.map((s) => `uniqlo / ${s.toLowerCase()}`) : ['uniqlo / (none)'];
  }
  const keys = centralKeys(item.category);
  return keys.length ? keys : ['(no category)'];
}

export function ruleFor(item) {
  const keys = categoryKeys(item);
  const fix = PRODUCT_FIXES.find((f) => (!f.brand || f.brand === item.brand) && f.name.test(item.name));
  if (fix) return { key: keys[0], rule: fix.rule };
  for (const key of keys) if (CATEGORY_MAP[key]) return { key, rule: CATEGORY_MAP[key] };
  return { key: keys[0], rule: null };
}
