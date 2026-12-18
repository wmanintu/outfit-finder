// Shared by the readers of brands' own stores: from words (a store's own type
// label, then the product name) to a category named like Central Online's,
// so the same entries of src/category-map.mjs apply.
// From words (a store's own type label, then the product name) to a
// category, for stores whose labels are free text or just "Apparel".
// Order matters: the first match wins.
export const WORD_RULES = [
  [/sock|underwear|\bbra\b|brief|boxer|thermal|base layer|cooling sleeve|glasses|sunglass|face mask|water cup|tumbler|earmuff|scar[fv]|scalf|\bhats?\b|\bcaps?\b|beanie|headband|scrunchie|hair|keychain|key ring|charm|\bpin\b|pet\b|candle|diffuser|cushion|towel|pillow|duvet|sheet|rug|tray|mug|umbrella|jewel|necklace|earring|bracelet|ring\b/i, 'other'],
  [/backpack/i, 'bags / backpacks'],
  [/tote/i, 'bags / tote bags'],
  [/shoulder bag|crossbody|cross-body|chest bag|sling bag|messenger|satchel/i, 'bags / shoulder bags'],
  [/wallet|purse|card holder|cardholder/i, 'bags / wallets'],
  [/clutch|handbag|\bbags?\b|pouch|duffle|duffel/i, 'bags'],
  [/\bbelts?\b/i, 'accessories / belts'],
  [/sneaker|trainer/i, 'shoes / sneakers'],
  [/shoe|sandal|loafer|boot|mule|slide|heel|moccasin|mocassin|flats?\b|ballet|slipper/i, 'shoes'],
  [/blazer/i, 'clothing / jackets & coats / blazers'],
  [/cardigan/i, 'clothing / jackets & coats / cardigans'],
  [/down|padded|puffer|\bcoat|waistcoat|jacket|vest|gilet|outerwear|parka|windbreaker/i, 'clothing / jackets & coats'],
  [/hoodie/i, 'clothing / hoodies'],
  [/sweatshirt|sweat shirt/i, 'clothing / sweaters & sweat shirts'],
  [/sweater|jumper|knitwear|\bknit(ted|ting)?\b(?! ?t-?shirt)/i, 'clothing / knitwear'],
  [/polo/i, 'clothing / polos'],
  [/denim shirt|jean shirt/i, 'clothing / jeans / jeans shirts'],
  [/denim skirt|jean skirt/i, 'clothing / jeans / jeans skirts'],
  [/blouse/i, 'clothing / tops / blouses'],
  [/t-?shirt|\btee\b|knitted t/i, 'clothing / t-shirts'],
  [/tank|camisole|\bcami\b|\btops?\b|bodysuit/i, 'clothing / tops / tank tops'],
  [/shirt|เสื้อเชิ/i, 'clothing / shirts'],
  [/dress|jumpsuit|playsuit/i, 'clothing / dresses'],
  [/skirt|skort/i, 'clothing / skirts'],
  [/short|jort/i, 'clothing / shorts'],
  [/legging/i, 'clothing / pants / leggings'],
  [/jogger|sweatpant|track ?pant/i, 'sports apparel / sports bottoms / joggers & sweatpants'],
  [/jean|denim/i, 'clothing / jeans'],
  [/trouser|pant|\bleg\b|chino|culotte/i, 'clothing / pants'],
];
// For a product name alone: English names end with the garment ("Belted
// Midi T-Shirt Dress" is a dress), so the word found last wins. A specific
// bag word beats plain "bag" ("Canvas Tote Bag" is a tote).
export function byName(fullName) {
  // "Shorts with Belt", "Wallet with Chain Strap": the extra comes after "with".
  const name = fullName.replace(/\s+with\s+.*$/i, '');
  let best = null;
  for (const [re, cat] of WORD_RULES) {
    const all = [...name.matchAll(new RegExp(re.source, 'gi'))];
    if (!all.length) continue;
    const m = all[all.length - 1];
    const end = m.index + m[0].length;
    // On a tie the earlier, more specific rule stays ("T-Shirt" over "Shirt").
    if (!best || end > best.end || (end === best.end && best.cat === 'bags')) best = { end, cat };
  }
  if (best?.cat === 'bags') {
    const specific = WORD_RULES.find(([re, cat]) => cat.startsWith('bags / ') && re.test(name));
    if (specific) return specific[1];
  }
  return best?.cat ?? 'other';
}

export const byWords = (...texts) => {
  for (const text of texts) for (const [re, cat] of WORD_RULES) if (text && re.test(text)) return cat;
  return 'other';
};
