// Sort each product into the groups the app shows. A product can be in more
// than one group (a polo works for the office and the weekend). Products that
// fit none of them (socks, hats, umbrellas...) are dropped.

export const GROUPS = ['work', 'weekend', 'sleepwear', 'shoes', 'bags', 'wallets'];

const has = (text, re) => re.test(text);
// Uniqlo adds "Can Be Set Up With Pants" to tops; that is not what the item is.
const cleanName = (item) => item.name.toLowerCase().replace(/can be set up with \w+/g, '');

const SKIP =
  /\b(sock|socks|boxer|briefs?|trunks|underwear|innerwear|tank top|camisole|hat|cap|beanie|bucket|umbrella|gloves?|sunglasses|scarf|stole|muffler|mask|hanger|storage bag|jewelry|makeup|cosmetic|gift bag|reusable bag|laundry|shoe ?horn|insole|shoe care|toiletry|pen case|bra|bras|bralette|bra top|lingerie|panties|shorts? innerwear|kids?|baby|maternity)\b/i;

// Never wanted, even when the name also says "bag" or "shoes".
const NEVER =
  /\b(storage bag|gift bag|reusable bag|jewelry|makeup|cosmetic|shoe ?horn|shoe care|insole|sorting case|hanging case|organi[sz]er|case removal)\b/i;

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

  if (has(text, /\b(belt|tie|necktie)\b/)) return has(text, /\bbelt\b/) ? ['work'] : [];

  const groups = new Set();
  const work =
    /\b(blazer|suit|tailored|smart|slacks|chinos?|trousers|pleated|dress shirt|oxford|broadcloth|easy ?care|non[- ]?iron|wrinkle|miracle air|poplin|cardigan|knit polo|polo|merino|cashmere|wool|cotton linen|linen blend|ankle pants|tapered pants|business|office|formal|coat|turtleneck|mock neck|v neck sweater|crew neck sweater|sweater|blouse|pencil skirt|midi skirt|pleated skirt|shirt dress|tuck|culottes|wide pants|straight pants)\b/;
  const weekend =
    /\b(t-?shirts?|tees?|jeans|denim|shorts|hoodie|sweat|sweatshirt|fleece|parka|cargo|jogger|easy pants|overshirt|flannel|graphic|ut\b|utility|blouson|puff|down|windproof|track|sports?|dry-ex|ultra stretch|polo|knit|cardigan|sweater|linen|chino|jacket|shirt|dress|skirt|culottes|camisole|bra top|tank|leggings|top)\b/;

  // Office wear is judged on the product name only: store section names like
  // "Shirts & Polo Shirts" would otherwise make every flannel shirt look formal.
  if (has(name, work)) groups.add('work');
  if (has(text, weekend)) groups.add('weekend');
  // Plain t-shirts and sweats are never office wear, even if "smart" or "wool".
  if (has(name, /\b(t-?shirt|tee|hoodie|sweatshirt|sweatpants|shorts|jeans|cargo|flannel|rugger|graphic|printed|hawaiian|open collar|camp collar|jogger|sweat|fleece|active|denim|leggings)\b/)) groups.delete('work');
  // A plain dress shirt is office wear; a shirt that is only "shirt" leans both ways.
  if (groups.size === 0 && has(text, /\b(shirt|pants|jacket|top|bottoms|outerwear|knitwear|dress|skirt)\b/)) groups.add('weekend');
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
  ['Other bags', /\b(bags?|pouch|briefcase|boston)\b/],
  ['Pyjamas', /\b(pyjamas?|pajamas?|sleep|sleepwear|nightwear|lounge set|nightgown)\b/],
  ['Belts', /\bbelts?\b/],
  // A knitted vest is a sweater, not a jacket.
  ['Knitwear', /\b(crew neck|v neck|sweater|knit|knitted) vest\b/],
  ['Jackets & coats', /\b(jackets?|coats?|blazers?|parkas?|blousons?|vests?|gilet|coverall|puffer|pufftech)\b/],
  ['Dresses', /\b(dress|dresses|jumpsuit|jumper skirt|overall)\b/],
  ['Skirts', /\b(skirts?|skort)\b/],
  // Bottoms before tops, so "Sweat Pants" are pants and "Sweat Shorts" are shorts.
  ['Shorts', /\b(shorts|jorts)\b/],
  ['Jeans', /\b(jeans|denim pants)\b/],
  ['Pants', /\b(pants|trousers|chinos?|slacks|joggers?|sweatpants|leggings|culottes?)\b/],
  ['Knitwear', /\b(sweaters?|cardigans?|knitwear|jumper)\b/],
  ['T-shirts', /\b(t-?shirts?|tees?|henley)\b/],
  ['Hoodies & sweats', /\b(hoodies?|sweatshirts?|sweat|fleece|pullover)\b/],
  ['Polos', /\bpolo\b/],
  ['Blouses', /\bblouses?\b/],
  ['Shirts', /\b(shirts?|overshirt)\b/],
  ['Tops', /\b(tops?|camisole|tank|bra top)\b/],
];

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
  'Pants', 'Jeans', 'Shorts', 'Skirts', 'Dresses', 'Pyjamas', 'Belts',
  'Sneakers', 'Shoes', 'Backpacks', 'Shoulder bags', 'Totes', 'Other bags', 'Wallets', 'Other',
];

// Some stores tag skirts, culottes and the like as unisex (Uniqlo lists its
// pleated culottes in the men's section). Count those as women's.
const WOMENS_PIECE = /\b(skirts?|skort|culottes?|dress|dresses|blouses?|leggings|capri|camisole|bra top|bralette)\b/;
export function fixGender(item) {
  return item.gender === 'unisex' && WOMENS_PIECE.test(cleanName(item)) ? 'women' : item.gender;
}
