// The brands the app collects. To add a brand, add an entry here.
//
// source: 'uniqlo'  -> Uniqlo Thailand's own online store
// source: 'central' -> any brand sold on Central Online (central.co.th).
//                      `paths` are the brand's listing pages on that site,
//                      e.g. https://www.central.co.th/en/muji/men -> 'muji/men'.
//                      Many brands (Levi's, Lacoste, Adidas, Samsonite...)
//                      live there, so adding one is usually just a new entry.

export const BRANDS = [
  {
    id: 'uniqlo',
    name: 'UNIQLO',
    source: 'uniqlo',
  },
  {
    id: 'muji',
    name: 'MUJI',
    source: 'central',
    paths: ['muji/men', 'muji/women', 'muji/fashion-accessories'],
  },
  // H&M Thailand's own web store (hm.com/th_th) is offline, and H&M is not
  // on Central Online, so it has no source yet.
];
