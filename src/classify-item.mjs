// Sorts one product: its store category is looked up in the category map
// (src/category-map.mjs); the product name only adjusts the result. If the
// category is not in the map, the name rules decide alone and the category is
// reported as unmapped.
import { GROUPS, categorize, isUnwanted, occasionsOf, pieceFromName, piecesFor, pieceType, refineOutfits, sportsOf } from './categorize.mjs';
import { ruleFor } from './category-map.mjs';

export function classify(item) {
  const { key, rule } = ruleFor(item);
  if (!rule) return finish(item, categorize(item), null, false, key);
  if (rule.skip || isUnwanted(item)) return { mapped: true, key, groups: [], type: '', sports: [] };
  let groups;
  if (rule.group) {
    // Stores file some wallets under bags: a clear name wins.
    groups = [rule.group === 'bags' && pieceFromName(item, ['Wallets']) ? 'wallets' : rule.group];
  } else groups = rule.outfits ? refineOutfits(rule.outfits, item) : categorize(item);
  return finish(item, groups, rule, true, key);
}

function finish(item, groupList, rule, mapped, key) {
  // Same order every time (work before weekend...), so runs compare cleanly.
  let groups = GROUPS.filter((g) => groupList.includes(g));
  // The piece comes only from words that fit the kind of product, so "Dress
  // With Belt" stays a dress and a "Shoe Bag" stays a bag. A clear name wins
  // ("Track Pants" filed under chinos are still pants); then the map's piece.
  const allowed = piecesFor(groups);
  const fromRule = rule?.piece && allowed.includes(rule.piece) ? rule.piece : null;
  const fallback = pieceType(item);
  const type = groups.includes('sleepwear')
    ? 'Pyjamas'
    : (pieceFromName(item, allowed) ?? fromRule ?? (allowed.includes(fallback) ? fallback : allowed[0]));
  // Formal, Beach, Rainy season, Cold-weather trip, Funeral: on top of the everyday outfits.
  const occasions = occasionsOf(item, type, groups);
  if (occasions.length) groups = GROUPS.filter((g) => groups.includes(g) || occasions.includes(g));
  let sports = [];
  if (groups.includes('sport') || groups.includes('shoes')) {
    sports = sportsOf(item);
    if (!sports.length && rule?.sport) sports = [rule.sport];
  }
  if (groups.includes('sport') && !sports.length) sports = ['training'];
  return { mapped, key, groups, type, sports };
}
