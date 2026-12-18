// The brands the app collects. To add a brand, add an entry here.
//
// tier: the brand's usual price level in Thailand, for the budget filter.
//   'budget'  -> most clothes under about ฿1,000
//   'mid'     -> about ฿1,000 - ฿3,000
//   'premium' -> above about ฿3,000
// It is a rough guide set here by hand, not taken from the stores.
//
// source: 'uniqlo'  -> Uniqlo Thailand's own online store
// source: 'charleskeith' -> Charles & Keith Thailand's own online store. Read
//                      slowly (robots.txt asks for 10 s between pages), so it
//                      is `slow`: fetched by its own weekly workflow, not by
//                      every update (see src/sources/charleskeith.mjs).
// source: 'central' -> any brand sold on Central Online (central.co.th).
//                      `paths` are the brand's listing pages on that site,
//                      e.g. https://www.central.co.th/en/levis/men -> 'levis/men'.
//                      `match` lists the brand names the store uses for it
//                      (default: `name`); other brands on the page are skipped.
//                      Every subcategory linked from a path is read too; if a
//                      brand page links none, give its category pages instead.

export const TIERS = ['budget', 'mid', 'premium'];

// Where the products are read from. `official`: the brand's own Thai store.
// Otherwise a third-party retailer that resells the brand; the site says so on
// every product, so visitors know who they would be buying from.
// A brand's `store` (default: its `source`) is one of these.
//
// `official: true` means the brand's own website, checked by hand before it
// is set here. Only items whose link is on that exact `host` get the
// verified check on the site (scripts/classify.mjs checks every item).
// Central Online is a marketplace: it names a seller per product but does not
// say whether the seller is the brand itself, so nothing from it is verified.
//
// Levi's (levi.co.th) and Skechers (skechers.co.th) have their own Thai stores
// too, but they refuse automated readers (HTTP 429 for scripts), so they are
// read from Central Online.
export const STORES = {
  uniqlo: { name: 'uniqlo.com/th', official: true, host: 'www.uniqlo.com', url: 'https://www.uniqlo.com/th/' },
  charleskeith: { name: 'charleskeith.co.th', official: true, host: 'www.charleskeith.co.th', url: 'https://www.charleskeith.co.th/th-en/' },
  // A marketplace; the seller's name is kept per product, as shown there.
  central: { name: 'Central Online', official: false, url: 'https://www.central.co.th/' },
};

export const BRANDS = [
  // Budget
  { id: 'uniqlo', name: 'UNIQLO', tier: 'budget', source: 'uniqlo' },
  { id: 'giordano', name: 'GIORDANO', tier: 'budget', source: 'central', paths: ['giordano/men', 'giordano/women', 'giordano/fashion-accessories'] },
  { id: 'mc-jeans', name: 'MC JEANS', tier: 'budget', source: 'central', paths: ['mc-jeans'] },
  { id: 'arrow', name: 'ARROW', tier: 'budget', source: 'central', paths: ['arrow'] },
  { id: 'baoji', name: 'BAOJI', tier: 'budget', source: 'central', paths: ['baoji'] },

  // Mid-range
  { id: 'muji', name: 'MUJI', tier: 'mid', source: 'central', paths: ['muji/men', 'muji/women', 'muji/fashion-accessories'] },
  { id: 'levis', name: "LEVI'S", tier: 'mid', source: 'central', paths: ['levis/men', 'levis/women', 'levis/fashion-accessories'] },
  { id: 'g2000', name: 'G2000', tier: 'mid', source: 'central', paths: ['g2000/men/clothing', 'g2000/women/clothing'] },
  { id: 'skechers', name: 'SKECHERS', tier: 'mid', source: 'central', paths: ['skechers/men', 'skechers/women'] },
  { id: 'anello', name: 'ANELLO', tier: 'mid', source: 'central', paths: ['anello'] },
  { id: 'charles-keith', name: 'CHARLES & KEITH', tier: 'mid', source: 'charleskeith', slow: true },
  // Sportswear
  { id: 'nike', name: 'NIKE', tier: 'mid', source: 'central', paths: ['nike/men', 'nike/women', 'nike/fashion-accessories'] },
  { id: 'adidas', name: 'ADIDAS', tier: 'mid', source: 'central', paths: ['adidas/men', 'adidas/women', 'adidas/fashion-accessories'] },
  { id: 'under-armour', name: 'UNDER ARMOUR', tier: 'mid', source: 'central', paths: ['under-armour'] },
  { id: 'asics', name: 'ASICS', tier: 'mid', source: 'central', paths: ['asics'] },

  // Premium
  { id: 'lacoste', name: 'LACOSTE', tier: 'premium', source: 'central', paths: ['lacoste/men', 'lacoste/women', 'lacoste/fashion-accessories'] },
  { id: 'polo-ralph-lauren', name: 'POLO RALPH LAUREN', tier: 'premium', source: 'central', paths: ['polo-ralph-lauren/men', 'polo-ralph-lauren/women'] },
  {
    id: 'tommy-hilfiger',
    name: 'TOMMY HILFIGER',
    match: ['TOMMY HILFIGER', 'TOMMY JEANS'],
    tier: 'premium',
    source: 'central',
    paths: ['tommy-hilfiger/men', 'tommy-hilfiger/women', 'tommy-hilfiger/fashion-accessories'],
  },
  { id: 'coach', name: 'COACH', tier: 'premium', source: 'central', paths: ['coach/fashion-accessories', 'coach/men', 'coach/women'] },
  { id: 'ecco', name: 'ECCO', tier: 'premium', source: 'central', paths: ['ecco/men/shoes', 'ecco/women/shoes'] },

  // H&M Thailand's own web store (hm.com/th_th) is offline, and H&M is not
  // on Central Online, so it has no source yet.
];
