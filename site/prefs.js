// Preferences shared by the list (app.js) and the Preferences page
// (settings.js). All saved in this browser only.
//
//   outfit-prefs    default filters: the list opens with these on every visit
//   outfit-sizes    sizes per brand: { UNIQLO: { tops: 'L', waist: '32' } }
//   outfit-filters  (sessionStorage) filters changed on the list, for this tab only
import { t } from './i18n.js';
import { AREAS, LETTER_SIZES, areaOf, esc, waistIn } from './render.js';

export const PREF_DEFAULTS = { gender: 'all', seller: '', tier: '', max: '', sort: '', onlyMine: true, deals: false };
export const GENDERS = ['men', 'women', 'all'];

function read(storage, key, fallback) {
  try {
    return JSON.parse(storage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}
function write(storage, key, value) {
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {}
}
export const load = (key, fallback) => read(globalThis.localStorage, key, fallback);
export const store = (key, value) => write(globalThis.localStorage, key, value);
export const loadSession = (key, fallback) => read(globalThis.sessionStorage, key, fallback);
export const storeSession = (key, value) => write(globalThis.sessionStorage, key, value);

// Keeps only known keys with sensible values.
function clean(p) {
  const out = { ...PREF_DEFAULTS };
  if (GENDERS.includes(p.gender)) out.gender = p.gender;
  if (['', 'official', 'third-party'].includes(p.seller)) out.seller = p.seller;
  for (const k of ['tier', 'max', 'sort']) if (typeof p[k] === 'string' || typeof p[k] === 'number') out[k] = String(p[k]);
  for (const k of ['onlyMine', 'deals']) if (typeof p[k] === 'boolean') out[k] = p[k];
  return out;
}

export function loadPrefs() {
  let saved = load('outfit-prefs', null);
  if (!saved) {
    // Before the Preferences page, every filter was kept forever. Keep the
    // choice of men/women and "only my sizes" as defaults; drop the rest.
    const old = load('outfit-filters', null);
    saved = old ? { gender: old.gender, onlyMine: old.onlyMine } : {};
    try {
      localStorage.removeItem('outfit-filters');
    } catch {}
    if (old) store('outfit-prefs', clean(saved));
  }
  return clean(saved);
}
export const savePrefs = (prefs) => store('outfit-prefs', clean(prefs));

// --- Sizes per brand ---------------------------------------------------------

// Sizes a brand offers for a kind of piece, from what is in the list.
function sizeOptions(items, brand, area, fitsGender) {
  const set = new Set();
  for (const i of items)
    if (i.brand === brand && areaOf(i) === area && fitsGender(i))
      i.sizes.forEach((s) => set.add(area === 'waist' ? String(Math.round(waistIn(s))) : s));
  const rank = (s) => {
    const k = LETTER_SIZES.indexOf(s.toUpperCase());
    return k === -1 ? 100 + (parseFloat(s) || 0) : k;
  };
  return [...set].sort((x, y) => rank(x) - rank(y) || x.localeCompare(y));
}

// Fills `table` with one row per brand and a size menu per kind of piece.
// `onChange(sizes)` runs after each change, once the sizes are saved.
export function renderSizesTable(table, { lang, items, brands, sizes, gender = 'all', onChange = () => {} }) {
  const fitsGender = (i) => gender === 'all' || i.gender === 'unisex' || i.gender === gender;
  const areas = Object.keys(AREAS);
  const rows = brands
    .map((br) => {
      const cells = areas.map((area) => {
        const opts = sizeOptions(items, br.name, area, fitsGender);
        const saved = sizes[br.name]?.[area] ?? '';
        if (opts.length === 0 && !saved) return '<td class="na">—</td>';
        const caption = esc(t(lang, `areas.${area}`));
        if (saved && !opts.includes(saved)) opts.unshift(saved);
        const label = (o) => (area === 'waist' ? t(lang, 'waistOption', { in: o, cm: Math.round(o * 2.54) }) : o);
        return `<td data-label="${caption}"><select data-brand="${esc(br.name)}" data-area="${area}" aria-label="${esc(br.name)} ${caption}">
          <option value="">${esc(t(lang, 'notSet'))}</option>${opts
            .map((o) => `<option value="${esc(o)}"${o === saved ? ' selected' : ''}>${esc(label(o))}</option>`)
            .join('')}
        </select></td>`;
      });
      // A brand with nothing to size here (bags only, for example) is left out.
      if (cells.every((c) => c.includes('class="na"'))) return '';
      return `<tr><th scope="row">${esc(br.name)}</th>${cells.join('')}</tr>`;
    })
    .join('');
  table.innerHTML = `<thead><tr><th></th>${areas
    .map((a) => `<th scope="col">${esc(t(lang, `areas.${a}`))}</th>`)
    .join('')}</tr></thead><tbody>${rows}</tbody>`;
  for (const sel of table.querySelectorAll('select')) {
    sel.onchange = () => {
      const { brand, area } = sel.dataset;
      sizes[brand] = { ...sizes[brand], [area]: sel.value };
      if (!sel.value) delete sizes[brand][area];
      if (!Object.keys(sizes[brand]).length) delete sizes[brand];
      store('outfit-sizes', sizes);
      onChange(sizes);
    };
  }
}
