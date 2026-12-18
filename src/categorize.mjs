// Sort each product into the groups the app shows. A product can be in more
// than one outfit (a polo works for the office and the weekend). Shoes, bags,
// wallets and belts are accessories, not outfits. Products that fit none of
// them (socks, hats, umbrellas...) are dropped.
//
// Work, Casual (id 'weekend'), Sport and Sleep are the everyday outfits: every piece of
// clothing gets at least one. The occasions (Formal, Beach, Rainy season,
// Cold-weather trip, Funeral) are added on top by occasionsOf(), from the
// product name, its store category, its piece and its colour.

export const OUTFITS = ['work', 'weekend', 'formal', 'sport', 'beach', 'rainy', 'travel', 'funeral', 'sleepwear'];
export const EVERYDAY = ['work', 'weekend', 'sport', 'sleepwear'];
export const ACCESSORIES = ['shoes', 'bags', 'wallets', 'belts'];
export const GROUPS = [...OUTFITS, ...ACCESSORIES];

// Kinds of sport, for the row under Sport (and Shoes). Checked in order.
const SPORT_RULES = [
  ['running', /\b(running|runner|jogging|marathon)\b/],
  ['training', /\b(training|gym|workout|fitness|crossfit|hiit)\b/],
  ['yoga', /\b(yoga|pilates)\b/],
  ['football', /\b(football|soccer|futsal)\b/],
  ['basketball', /\bbasketball\b/],
  ['racket', /\b(tennis|badminton|padel|pickleball|squash)\b/],
  ['golf', /\bgolf\b/],
  ['swimming', /\b(swim|swimming|swimwear|swimsuit|rash ?guard|board ?shorts|bikini)\b/],
  ['cycling', /\b(cycling|bicycle)\b/],
  ['outdoor', /\b(hiking|hike|trail|trekking|outdoor|camping)\b/],
];
export const SPORTS = SPORT_RULES.map(([id]) => id);
// Sportswear in general, with no one sport named.
const SPORTY =
  /\b(sports?|sportswear|athletic|active|activewear|dry-ex|performance|compression|track ?(jacket|pants|top|suit)|dri-fit|climacool|aeroready|heatgear|tracksuit)\b/;

// The product name wins: stores file running shorts under "Yoga Pants".
export function sportsOf(item) {
  const find = (text) => SPORT_RULES.filter(([, re]) => re.test(text)).map(([id]) => id);
  const byName = find(cleanName(item));
  return byName.length ? byName : find(item.category.toLowerCase());
}

const has = (text, re) => re.test(text);
// Uniqlo adds "Can Be Set Up With Pants" to tops; that is not what the item is.
// The brand's own name is left out too: "POLO RALPH LAUREN" is not a polo.
const cleanName = (item) =>
  item.name
    .toLowerCase()
    .replace(/can be set up with \w+/g, '')
    .replace(/crystal linen/g, '') // an adidas colour, not linen
    .replace(item.brand ? item.brand.toLowerCase() : /$^/, ' ');

const SKIP =
  /\b(sock|socks|boxer|briefs?|trunks|underwear|innerwear|tank top|camisole|hat|cap|beanie|bucket|umbrella|gloves?|sunglasses|scarf|stole|muffler|mask|hanger|storage bag|jewelry|makeup|cosmetic|gift bag|reusable bag|laundry|shoe ?horn|insole|shoe care|toiletry|pen case|bra|bras|bralette|bra top|sports? bra|sport bar|(light|medium|high) support|lingerie|panties|shorts? innerwear|kids?|baby|maternity)\b/i;

// Never wanted, even when the name also says "bag" or "shoes".
const NEVER =
  /\b(storage bag|gift bag|reusable bag|jewelry|makeup|cosmetic|shoe ?horn|shoe care|insole|key ?rings?|keychains?|charms?|sorting case|hanging case|organi[sz]er|case removal)\b/i;

export function categorize(item) {
  const name = cleanName(item);
  const text = `${name} ${item.category.toLowerCase()}`;

  if (has(text, NEVER)) return [];
  // HEATTECH leggings are thermal innerwear.
  if (has(name, /\bheattech\b/) && has(name, /\bleggings\b/)) return [];
  if (has(text, SKIP) && !has(name, /\b(sneakers?|shoes?|bag|backpack|wallet)\b/)) return [];

  if (has(text, /\b(wallet|card ?case|card ?holder|coin ?case|coin purse|passport case|money clip)\b/)) return ['wallets'];
  if (has(text, /\b(sneakers?|shoes?|loafers?|sandals?|slippers?|boots?|slip-ons?|footwear|espadrilles?)\b/)) return ['shoes'];
  if (has(text, /\b(bags?|backpacks?|rucksacks?|tote|pouch|sacoche|messenger|briefcase|daypack|waist ?bag|shoulder ?bag|sling)\b/))
    return ['bags'];

  if (has(name, /\b(pyjamas?|pajamas?|sleep|sleepwear|room ?wear|relaco|nightwear|nightgown|lounge set)\b/) || has(text, /\b(sleepwear|pyjama sets?)\b/))
    return ['sleepwear'];
  // Only real sleepwear goes in this group. Uniqlo's "Loungewear" section is
  // easy shorts and pants, which are everyday clothes, so it is not used.

  // Belts and neckties, but not "Pants With Belt Loops" or "Tie-Ankle Pants".
  const garment = /\b(with|belted|loops?|pants|trousers|jeans|shorts|skirts?|dress(es)?|coats?|jackets?|shirts?|tops?|blouses?)\b/;
  if (has(text, /\b(belt|tie|necktie)\b/) && !has(name, garment)) return has(text, /\bbelt\b/) ? ['belts'] : [];

  const sports = sportsOf(item);
  // Denim "track tops" and the like are fashion, not sportswear.
  const sporty = (sports.length > 0 || has(text, SPORTY)) && !has(name, /\b(denim|jeans)\b/);

  const groups = new Set();
  const work = WORK;
  const weekend =
    /\b(t-?shirts?|tees?|jeans|denim|shorts|hoodie|sweat|sweatshirt|fleece|parka|cargo|jogger|easy pants|overshirt|flannel|graphic|ut\b|utility|blouson|puff|down|windproof|track|sports?|dry-ex|ultra stretch|polo|knit|cardigan|sweater|linen|chino|jacket|shirt|dress|skirt|culottes|camisole|bra top|tank|leggings|top)\b/;

  // Office wear is judged on the product name only: store section names like
  // "Shirts & Polo Shirts" would otherwise make every flannel shirt look formal.
  if (has(name, work)) groups.add('work');
  if (has(text, weekend)) groups.add('weekend');
  // Plain t-shirts and sweats are never office wear, even if "smart" or "wool".
  if (has(name, NOT_WORK)) groups.delete('work');
  // A plain dress shirt is office wear; a shirt that is only "shirt" leans both ways.
  if (groups.size === 0 && has(text, /\b(shirt|pants|jacket|top|bottoms|outerwear|knitwear|dress|skirt)\b/)) groups.add('weekend');
  if (sporty) addSport(groups, sports);
  return [...groups];
}

// Words that make a piece office wear (judged on the name only).
const WORK =
  /\b(blazer|suit|tailored|smart|slacks|chinos?|trousers|pleated|dress shirt|oxford|broadcloth|easy ?care|non[- ]?iron|wrinkle|miracle air|poplin|cardigan|knit polo|polo|merino|cashmere|wool|cotton linen|linen blend|ankle pants|tapered pants|business|office|formal|coat|turtleneck|mock neck|v neck sweater|crew neck sweater|sweater|blouse|pencil skirt|midi skirt|pleated skirt|shirt dress|tuck|culottes|wide pants|straight pants)\b/;

// Words that make a piece casual, whatever its store section says.
const NOT_WORK =
  /\b(t-?shirt|tee|hoodie|sweatshirt|sweatpants|shorts|short(?![\s-]*sleeve)|jeans|cargo|flannel|rugger|graphic|printed|hawaiian|open collar|camp collar|jogger|sweat|fleece|active|denim|leggings)\b/;
// Words that make a piece fine for the weekend too.
const CASUAL = /\b(casual|relaxed fit|resort|vacation|weekend)\b/;
const PYJAMA = /\b(pyjamas?|pajamas?|sleep|sleepwear|room ?wear|relaco|nightwear|nightgown|lounge set)\b/;

function addSport(groups, sports) {
  groups.add('sport');
  groups.delete('work');
  // Kit made for one sport (running tights, football shirts, swimwear) is
  // not weekend wear; general sportswear, golf and outdoor clothes can be.
  if (sports.length && sports.every((s) => !['golf', 'outdoor', 'racket'].includes(s))) groups.delete('weekend');
}

// Products we never list, judged on the name alone (the category map decides
// whole store sections): key rings, innerwear, thermal leggings...
// (Hats, socks and the like are whole store sections, skipped in the map.)
const INNERWEAR = /\b(socks?|underwear|innerwear|boxers?|briefs|bra|bras|bralette|lingerie|panties|undershirt|kids?|baby|maternity)\b/;
export function isUnwanted(item) {
  const name = cleanName(item);
  if (has(name, NEVER) || has(name, INNERWEAR)) return true;
  return has(name, /\bheattech\b/) && has(name, /\bleggings\b/);
}

// Outfits given by the category map, adjusted by what the name says:
// pyjamas are sleepwear, a graphic polo is not office wear, a DRY-EX tee is
// also sportswear.
export function refineOutfits(outfits, item) {
  const name = cleanName(item);
  // A belt filed among clothes (but not a "Dress With Belt").
  if (has(name, /\bbelts?\b/) && !has(name, /\b(with|belted|loops?|dress|skirt|pants|trousers|jeans|shorts|coat|jacket)\b/)) return ['belts'];
  if (has(name, PYJAMA) || outfits.includes('sleepwear')) return ['sleepwear'];
  const groups = new Set(outfits);
  // An easy-care dress or a non-iron shirt in a casual section is also office wear.
  if (has(name, WORK) && !groups.has('sport')) groups.add('work');
  if (has(name, NOT_WORK)) groups.delete('work');
  if (has(name, CASUAL) && !groups.has('sport')) groups.add('weekend');
  const sports = sportsOf(item);
  const sporty = (sports.length > 0 || has(name, SPORTY)) && !has(name, /\b(denim|jeans)\b/);
  if (sporty && !groups.has('sleepwear')) addSport(groups, sports);
  if (groups.size === 0) groups.add('weekend');
  return [...groups];
}

// The kind of piece, for the second filter row (Shirts, Pants, ...).
// Checked in order: the first match wins, so "Shirt Jacket" is a jacket and
// "Easy Shorts | Denim" is shorts, not jeans.
const PIECES = [
  ['Wallets', /\b(wallet|card ?case|card ?holder|coin ?case|coin purse|passport case|money clip)\b/],
  ['Sneakers', /\bsneakers?\b/],
  ['Shoes', /\b(shoes?|loafers?|sandals?|slippers?|boots?|slip-ons?|footwear|espadrilles?)\b/],
  ['Backpacks', /\b(backpacks?|rucksacks?|daypack)\b/],
  ['Shoulder bags', /\b(shoulder|sling|messenger|sacoche|waist ?bag|crossbody)\b/],
  ['Totes', /\btote\b/],
  ['Other bags', /\b(bags?|pouch|briefcase|boston|duffel|duffle|satchel|bowling)\b/],
  ['Pyjamas', /\b(pyjamas?|pajamas?|sleep|sleepwear|nightwear|lounge set|nightgown)\b/],
  ['Swimwear', /\b(swimwear|swimsuit|swim shorts|swim trunks|rash ?guard|board ?shorts|bikini)\b/],
  ['Belts', /\bbelts?\b/],
  // A knitted vest is a sweater, not a jacket.
  ['Knitwear', /\b(crew neck|v neck|sweater|knit|knitted) vest\b/],
  ['Jackets & coats', /\b(suits?(?![\s-]*(pants|trousers|skirts?))|jackets?|coats?|blazers?|parkas?|blousons?|vests?|gilet|coverall|puffer|pufftech)\b/],
  ['Dresses', /\b(dress(?![\s-]*shirts?)|dresses|jumpsuit|jumper skirt|overall)\b/],
  ['Skirts', /\b(skirts?|skort)\b/],
  // Bottoms before tops, so "Sweat Pants" are pants and "Sweat Shorts" are shorts.
  ['Shorts', /\b(shorts?(?![\s-]*sleeve)(?![\s-]*(jacket|blouson|coat|parka))|jorts)\b/],
  ['Jeans', /\b(jeans|denim pants)\b/],
  ['Pants', /\b(pants|trousers|chinos?|slacks|joggers?|sweatpants|leggings|tights|culottes?|bottoms)\b/],
  ['Knitwear', /\b(sweaters?|cardigans?|knitwear|jumper)\b/],
  ['T-shirts', /\b(t-?shirts?|tees?|henley)\b/],
  ['Hoodies & sweats', /\b(hoodies?|sweatshirts?|sweat|fleece|pullover)\b/],
  ['Polos', /\bpolo\b/],
  ['Blouses', /\bblouses?\b/],
  ['Shirts', /\b(shirts?|overshirt)\b/],
  ['Tops', /\b(tops?|camisole|tank|bra top)\b/],
];

// Which pieces belong to which kind of product, so words in a name that
// describe something else ("Dress With Belt", "Slim Boot" pants, "Shoe Bag")
// do not decide the piece.
const KIND_PIECES = {
  shoes: ['Sneakers', 'Shoes'],
  bags: ['Backpacks', 'Shoulder bags', 'Totes', 'Other bags'],
  wallets: ['Wallets'],
  belts: ['Belts'],
};
const ACCESSORY_PIECES = new Set(Object.values(KIND_PIECES).flat());
export const piecesFor = (groups) => {
  const accessory = groups.find((g) => KIND_PIECES[g]);
  return accessory ? KIND_PIECES[accessory] : PIECES.map(([l]) => l).filter((l) => !ACCESSORY_PIECES.has(l));
};

// The piece from the product name alone (among `allowed`), or null.
export function pieceFromName(item, allowed) {
  const name = cleanName(item);
  for (const [label, re] of PIECES) if ((!allowed || allowed.includes(label)) && re.test(name)) return label;
  return null;
}

export function pieceType(item) {
  const name = cleanName(item);
  for (const [label, re] of PIECES) if (re.test(name)) return label;
  const text = `${name} ${item.category.toLowerCase()}`;
  for (const [label, re] of PIECES) if (re.test(text)) return label;
  return 'Other';
}

// Order of the piece filters on the page: tops, bottoms, then the rest.
export const PIECE_ORDER = [
  'Shirts', 'Polos', 'T-shirts', 'Blouses', 'Tops', 'Knitwear', 'Hoodies & sweats', 'Jackets & coats',
  'Pants', 'Jeans', 'Shorts', 'Skirts', 'Dresses', 'Swimwear', 'Pyjamas', 'Belts',
  'Sneakers', 'Shoes', 'Backpacks', 'Shoulder bags', 'Totes', 'Other bags', 'Wallets', 'Other',
];

// Some stores tag skirts, culottes and the like as unisex (Uniqlo lists its
// pleated culottes in the men's section). Count those as women's.
const WOMENS_PIECE = /\b(skirts?|skort|culottes?|dress|dresses|blouses?|leggings|capri|camisole|bra top|bralette)\b/;
export function fixGender(item) {
  return item.gender === 'unisex' && WOMENS_PIECE.test(cleanName(item)) ? 'women' : item.gender;
}

// --- Occasions --------------------------------------------------------------

// Weddings, ceremonies, dinners. Judged on the name and the store category.
const FORMAL =
  /\b(blazers?|suits?|tuxedo|dress shirts?|formal( shirts?)?|tailored|slacks|dress pants|evening|cocktail|satin|silk|lace|sequin|gown|maxi dress|midi dress)\b/;
const NOT_FORMAL =
  /\b(t-?shirts?|tees?|hoodie|sweat\w*|jogger|cargo|denim|jeans|shorts|graphic|print(ed)?|track|fleece|puffer|padded|parka|knit blazer|casual blazer|jersey|overshirt|swim\w*|linen|camp|western|flannel|rugby|chambray|utility|aloha|hawaiian)\b/;

// Trips to Japan, Korea or Europe in winter. "Button down" is a collar, not down.
const COLD =
  /\b((?<!button[\s-])down|puffer|pufftech|padded|quilted|heattech|thermal|fleece|coats?|cashmere|merino|wool|turtleneck|mock neck|winter|warm(?![\s-]*up)|sherpa|boa|ultra light down)\b/;
const NOT_COLD = /\b(shorts|sleeveless|short[\s-]sleeves?|linen|swim\w*|tank|uv protection|cooling|airism)\b/;

const COLD_JACKET = /\b((?<!button[\s-])down|puffer|pufftech|padded|quilted|parka|trench)\b/;

// Holidays by the sea.
const BEACH =
  /\b(linen|resort|aloha|hawaiian|beach|vacation|holiday|swim\w*|rash ?guard|board ?shorts|bikini|open[- ]collar|camp[- ]collar|seersucker|sundress|tropical|cuban)\b/;
const NOT_BEACH = /\b(blazers?|suits?|coats?|wool|heattech|fleece|puffer|padded|(?<!button[\s-])down|sweater|turtleneck|trousers|slacks)\b/;

// June to October. Water words count on any piece; "quick dry" and
// "pocketable" only on jackets and bottoms (a quick-dry tee is gym wear).
const RAIN = /\b(water[- ]?(repellent|resistant|proof)|waterproof|rain|raincoat|rainwear|blocktech|gore-?tex|anorak|poncho|windbreaker|storm|repel)\b/;
// A light parka or shell (not a padded winter one) is rainwear too.
const SHELL = /\b(parka|shell jacket|hooded jacket|windrunner)\b/;
const RAIN_SOFT = /\b(quick[- ]?dry(ing)?|pocketable)\b/;

// Thai funerals: plain black. Only pieces that look respectful.
const FUNERAL_PIECES = ['Shirts', 'Blouses', 'Polos', 'Pants', 'Skirts', 'Dresses', 'Jackets & coats', 'Knitwear'];
const NOT_PLAIN =
  /\b(graphic|print(ed)?|logo|stripes?|striped|check(ed)?|plaid|gingham|floral|denim|jeans|cargo|jogger|track|camo|pattern\w*|dots?|tie[- ]dye|distressed|hoodie|puffer|padded|(?<!button[\s-])down|fleece|sweat\w*|shorts|sequin|lace|sheer|crop|sleeveless|capri|zebra|faux fur|colou?r[- ]block|team|f1|fc|jersey|mesh|leather)\b/;
// Sportswear brands make black clothes too, but not for a funeral.
const SPORT_BRANDS = /^(NIKE|ADIDAS|UNDER ARMOUR|ASICS|SKECHERS)$/;
const isBlack = (item) =>
  /\b(black|noir)\b/i.test(item.name) ||
  /สีดำ/.test(item.nameTh ?? '') ||
  // Only when black is the sole colour: the photo shows one colour, and a navy
  // cardigan that also comes in black looks wrong under Funerals.
  (item.colors?.length === 1 && /\bblack\b/i.test(item.colors[0]));

// `type` is the piece (Shirts, Pants...), `groups` the everyday outfits.
export function occasionsOf(item, type, groups) {
  if (!groups.some((g) => EVERYDAY.includes(g)) || groups.includes('sleepwear')) return [];
  const name = cleanName(item);
  const text = `${name} ${item.category.toLowerCase()}`;
  const sport = groups.includes('sport');
  const out = [];
  if (!sport && has(text, FORMAL) && !has(name, NOT_FORMAL) && !has(name, NOT_WORK)) out.push('formal');
  if (has(name, BEACH) && !has(name, NOT_BEACH)) out.push('beach');
  else if (type === 'Swimwear') out.push('beach');
  const outer = ['Jackets & coats', 'Pants', 'Shorts'].includes(type) && !has(name, /\b(blazers?|suits?)\b/);
  if (has(name, RAIN) || (outer && (has(name, RAIN_SOFT) || (has(name, SHELL) && !has(name, COLD))))) out.push('rainy');
  if (has(name, COLD) && !has(name, NOT_COLD) && type !== 'Swimwear') out.push('travel');
  // Only tailored jackets (a blazer, a suit jacket, a plain coat), and one
  // colour: "Black / White" is two.
  const plainJacket = type !== 'Jackets & coats' || (has(name, /\b(blazers?|suits?|coats?)\b/) && !has(name, COLD_JACKET));
  if (
    !sport &&
    FUNERAL_PIECES.includes(type) &&
    plainJacket &&
    isBlack(item) &&
    !item.name.includes('/') &&
    !SPORT_BRANDS.test(item.brand) &&
    !has(name, NOT_PLAIN)
  )
    out.push('funeral');
  return out;
}
