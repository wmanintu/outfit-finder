// Small fixes to product names as stores send them, for display only:
// - "Men s Polo" (an apostrophe lost on Central Online) -> "Men's Polo"
// - G2000's "Men Clothing Easy Care Blazer" -> "Easy Care Blazer" (the
//   Men / Women filter already says who it is for)
// - doubled or stray spaces
// Product codes stay: they help staff find the item in a shop.
export function tidyName(name) {
  if (!name) return name;
  return name
    .replace(/\b(Men|Women|Kid|Boy|Girl)s? s\b/g, "$1's")
    .replace(/^(Men|Women|Unisex) Clothing\s+/i, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}
