// The shopping list: items saved from the list, kept in this browser only
// (localStorage 'outfit-list'). Each entry keeps a copy of the item as it was
// when saved, so it still shows if the item later sells out online, plus the
// size and colour picked and whether it has been picked up in the shop.
//
//   [{ id, addedAt, size, color, got, item: { id, brand, name, ... } }]

const KEY = 'outfit-list';
const FIELDS = ['id', 'brand', 'name', 'nameTh', 'image', 'price', 'fullPrice', 'url', 'urlTh', 'sizes', 'colors', 'type', 'store', 'seller', 'storeOnly', 'gender'];

export function loadList() {
  try {
    const list = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(list) ? list.filter((e) => e && e.id && e.item) : [];
  } catch {
    return [];
  }
}

export function saveList(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {}
  // Tells the header badge on this page; other tabs get a 'storage' event.
  window.dispatchEvent(new CustomEvent('outfit-list'));
}

export const isSaved = (id, list = loadList()) => list.some((e) => e.id === id);

// Adds or removes an item; returns true if it is now saved.
export function toggleSaved(item, size = '') {
  const list = loadList();
  const i = list.findIndex((e) => e.id === item.id);
  if (i !== -1) {
    list.splice(i, 1);
    saveList(list);
    return false;
  }
  const copy = {};
  for (const k of FIELDS) if (item[k] !== undefined) copy[k] = item[k];
  list.push({ id: item.id, addedAt: new Date().toISOString(), size: item.sizes?.includes(size) ? size : '', color: item.colors?.length === 1 ? item.colors[0] : '', got: false, item: copy });
  saveList(list);
  return true;
}

export const HEART_SVG =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.4C1.6 8 3.4 4.5 6.9 4.5c2 0 3.4 1.1 4.1 2.3.7-1.2 2.1-2.3 4.1-2.3 3.5 0 5.3 3.5 4.2 6.6-1.8 4.8-9.3 9.4-9.3 9.4z"/></svg>';
