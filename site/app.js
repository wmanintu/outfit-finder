import { t } from './i18n.js';
import { AREAS, LETTER_SIZES, areaOf, cardHTML, esc, sameSize, waistIn } from './render.js';

const lang = document.documentElement.lang === 'th' ? 'th' : 'en';
const PAGE = 60;
const GENDERS = ['men', 'women', 'all'];

const $ = (id) => document.getElementById(id);

// Filters live in the URL hash (shareable) and in localStorage (remembered).
const defaults = { gender: 'all', group: 'all', sport: '', piece: '', tier: '', q: '', brands: [], onlyMine: true, max: '', sort: '', deals: false };
// Sport kinds are shown for these groups.
const SPORT_GROUPS = ['sport', 'shoes'];
const load = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};
const store = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
};
let state = { ...defaults, ...load('outfit-filters', {}) };
delete state.size; // replaced by per-brand sizes
// Saved sizes, per brand and per kind of piece, since every brand sizes
// differently: { UNIQLO: { tops: 'L', waist: '32' }, MUJI: { tops: 'M' } }
let sizes = load('outfit-sizes', {});
try {
  const fromHash = Object.fromEntries(new URLSearchParams(location.hash.slice(1)));
  if (fromHash.group) state.group = fromHash.group;
  state.piece = fromHash.piece || (fromHash.group ? '' : state.piece);
  state.sport = fromHash.sport || (fromHash.group ? '' : state.sport);
} catch {}

let data = { items: [], brands: [], groups: [], outfits: [], accessories: [], sports: [], pieces: [] };
let shown = PAGE;

function save() {
  store('outfit-filters', state);
  const h = new URLSearchParams();
  if (state.group !== 'all') h.set('group', state.group);
  if (state.sport) h.set('sport', state.sport);
  if (state.piece) h.set('piece', state.piece);
  history.replaceState(null, '', h.size ? `#${h}` : location.pathname);
}

function ago(iso) {
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso)) / 60000));
  if (mins < 60) return t(lang, 'minsAgo', { n: mins });
  const h = Math.round(mins / 60);
  if (h === 1) return t(lang, 'hourAgo');
  return h < 48 ? t(lang, 'hoursAgo', { n: h }) : t(lang, 'daysAgo', { n: Math.round(h / 24) });
}

const mySize = (item) => sizes[item.brand]?.[areaOf(item)] ?? '';

function fitsSize(item) {
  if (!state.onlyMine) return true;
  const mine = mySize(item);
  // No saved size for this brand and kind of piece, or nothing to compare
  // (store-only items): keep it.
  if (!mine || item.sizes.length === 0) return true;
  return item.sizes.some((s) => sameSize(s, mine, areaOf(item)));
}

const fitsGender = (item) => state.gender === 'all' || item.gender === 'unisex' || item.gender === state.gender;

const fitsTier = (item) => !state.tier || item.tier === state.tier;
const brandsInTier = () => data.brands.filter((b) => !state.tier || b.tier === state.tier);

function filtered({ ignoreGroup = false, ignoreSport = false, ignorePiece = false, ignoreBrands = false } = {}) {
  const words = state.q.toLowerCase().split(/\s+/).filter(Boolean);
  const max = Number(state.max) || Infinity;
  // Brands picked earlier that are outside the chosen budget do not count.
  const chosen = state.brands.filter((n) => brandsInTier().some((b) => b.name === n));
  let list = data.items.filter(
    (i) =>
      (ignoreGroup || state.group === 'all' || i.groups.includes(state.group)) &&
      (ignoreGroup || ignoreSport || !state.sport || !SPORT_GROUPS.includes(state.group) || i.sports?.includes(state.sport)) &&
      (ignoreGroup || ignorePiece || !state.piece || i.type === state.piece) &&
      fitsTier(i) &&
      (ignoreBrands || chosen.length === 0 || chosen.includes(i.brand)) &&
      i.price <= max &&
      (!state.deals || i.price < i.fullPrice) &&
      fitsGender(i) &&
      fitsSize(i) &&
      words.every((w) => i._text.includes(w)),
  );
  const off = (i) => 1 - i.price / i.fullPrice;
  // Store order: follow each brand's own men's or women's listing, brands mixed.
  if (!state.sort && state.gender !== 'all') {
    const pos = (i) => i.rank?.[state.gender] ?? 1e6;
    list = [...list].sort((a, b) => pos(a) - pos(b));
  }
  if (state.sort === 'price-asc') list = [...list].sort((a, b) => a.price - b.price);
  if (state.sort === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);
  if (state.sort === 'deal') list = [...list].sort((a, b) => off(b) - off(a));
  return list;
}

function button(className, html, pressed, onclick) {
  const b = document.createElement('button');
  b.type = 'button';
  if (className) b.className = className;
  b.innerHTML = html;
  b.setAttribute('aria-pressed', String(pressed));
  b.onclick = () => {
    onclick();
    shown = PAGE;
    update();
  };
  return b;
}

function renderGender() {
  $('gender').replaceChildren(
    ...GENDERS.map((g) =>
      button('', esc(t(lang, `gender.${g}`)), state.gender === g, () => {
        state.gender = g;
        renderSizesDialog();
      }),
    ),
  );
}

// First row: outfits (Work, Weekend, Sport, Sleep), then accessories.
function renderGroups() {
  const base = filtered({ ignoreGroup: true });
  const tab = (g) => {
    const n = g === 'all' ? base.length : base.filter((i) => i.groups.includes(g)).length;
    return button('tab', `${esc(t(lang, `groups.${g}`))} <span>${n}</span>`, state.group === g, () => {
      state.group = g;
      state.piece = '';
      state.sport = '';
    });
  };
  const label = (key) => Object.assign(document.createElement('span'), { className: 'label', textContent: t(lang, key) });
  const divider = Object.assign(document.createElement('span'), { className: 'divider' });
  divider.setAttribute('aria-hidden', 'true');
  const outfits = data.outfits?.length ? data.outfits : data.groups;
  const accessories = data.accessories ?? [];
  $('groups').replaceChildren(
    tab('all'),
    ...outfits.map(tab),
    ...(accessories.length ? [divider, label('accessoriesLabel'), ...accessories.map(tab)] : []),
  );
}

// Under Sport and Shoes: the kind of sport (Running, Football...).
function renderSports() {
  const show = SPORT_GROUPS.includes(state.group);
  const base = show ? filtered({ ignoreSport: true, ignorePiece: true }) : [];
  const counts = {};
  for (const i of base) for (const s of i.sports ?? []) counts[s] = (counts[s] ?? 0) + 1;
  const kinds = (data.sports ?? []).filter((s) => counts[s]);
  if (state.sport && !counts[state.sport]) state.sport = '';
  $('sports').hidden = !show || kinds.length < 1;
  $('sports').replaceChildren(
    ...['', ...kinds].map((s) =>
      button('piece', `${esc(t(lang, `sports.${s}`))} <span>${s ? counts[s] : base.length}</span>`, state.sport === s, () => {
        state.sport = s;
        state.piece = '';
      }),
    ),
  );
}

// Second row: the kinds of piece in the chosen outfit, e.g. Work -> Shirts, Pants.
function renderPieces() {
  const base = filtered({ ignorePiece: true });
  const counts = {};
  for (const i of base) counts[i.type] = (counts[i.type] ?? 0) + 1;
  const kinds = (data.pieces ?? []).filter((p) => counts[p]);
  if (state.piece && !counts[state.piece]) state.piece = '';
  $('pieces').hidden = kinds.length < 2;
  $('pieces').replaceChildren(
    ...['', ...kinds].map((p) =>
      button('piece', `${esc(t(lang, `pieces.${p}`))} <span>${p ? counts[p] : base.length}</span>`, state.piece === p, () => {
        state.piece = p;
      }),
    ),
  );
}

// Brands live in their own panel, grouped by budget, so the filter bar
// stays one tidy row whatever the number of brands.
function renderBrands() {
  const shownBrands = brandsInTier();
  const picked = state.brands.filter((n) => shownBrands.some((b) => b.name === n));
  $('brands-open').textContent =
    picked.length === 0 ? t(lang, 'allBrands') : picked.length === 1 ? picked[0] : t(lang, 'nBrands', { n: picked.length });
  $('brands-open').classList.toggle('on', picked.length > 0);

  const base = filtered({ ignoreBrands: true });
  const counts = {};
  for (const i of base) counts[i.brand] = (counts[i.brand] ?? 0) + 1;
  const tiers = (data.tiers ?? ['']).filter((tier) => shownBrands.some((b) => (b.tier ?? '') === tier));
  $('brands').replaceChildren(
    ...tiers.map((tier) => {
      const group = document.createElement('section');
      group.className = 'brand-tier';
      const h = document.createElement('h3');
      h.textContent = tier ? t(lang, `tiers.${tier}`) : '';
      const chips = document.createElement('div');
      chips.className = 'chips';
      chips.replaceChildren(
        ...shownBrands
          .filter((b) => (b.tier ?? '') === tier)
          .map((br) =>
            button('chip', `${esc(br.name)} <span>${counts[br.name] ?? 0}</span>`, state.brands.includes(br.name), () => {
              state.brands = state.brands.includes(br.name)
                ? state.brands.filter((n) => n !== br.name)
                : [...state.brands, br.name];
            }),
          ),
      );
      group.append(h, chips);
      return group;
    }),
  );
}

// Sizes a brand offers for a kind of piece, from what is in the list.
function sizeOptions(brand, area) {
  const set = new Set();
  for (const i of data.items)
    if (i.brand === brand && areaOf(i) === area && fitsGender(i))
      i.sizes.forEach((s) => set.add(area === 'waist' ? String(Math.round(waistIn(s))) : s));
  const rank = (s) => {
    const k = LETTER_SIZES.indexOf(s.toUpperCase());
    return k === -1 ? 100 + (parseFloat(s) || 0) : k;
  };
  return [...set].sort((x, y) => rank(x) - rank(y) || x.localeCompare(y));
}

function renderSizesDialog() {
  const areas = Object.keys(AREAS);
  const rows = brandsInTier()
    .map((br) => {
      const cells = areas.map((area) => {
        const opts = sizeOptions(br.name, area);
        const saved = sizes[br.name]?.[area] ?? '';
        if (opts.length === 0 && !saved) return '<td class="na">—</td>';
        const caption = esc(t(lang, `areas.${area}`));
        if (saved && !opts.includes(saved)) opts.unshift(saved);
        const label = (o) => (area === 'waist' ? t(lang, 'waistOption', { in: o, cm: Math.round(o * 2.54) }) : o);
        return `<td data-label="${caption}"><select data-brand="${esc(br.name)}" data-area="${area}" aria-label="${esc(br.name)} ${esc(t(lang, `areas.${area}`))}">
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
  $('sizes-table').innerHTML = `<thead><tr><th></th>${areas
    .map((a) => `<th scope="col">${esc(t(lang, `areas.${a}`))}</th>`)
    .join('')}</tr></thead><tbody>${rows}</tbody>`;
  for (const sel of $('sizes-table').querySelectorAll('select')) {
    sel.onchange = () => {
      const { brand, area } = sel.dataset;
      sizes[brand] = { ...sizes[brand], [area]: sel.value };
      if (!sel.value) delete sizes[brand][area];
      if (!Object.keys(sizes[brand]).length) delete sizes[brand];
      store('outfit-sizes', sizes);
      shown = PAGE;
      update();
    };
  }
}

function renderSizesButton() {
  const n = Object.values(sizes).reduce((total, b) => total + Object.keys(b).length, 0);
  $('sizes-open').textContent = n ? t(lang, 'mySizesN', { n }) : t(lang, 'setSizes');
  $('only-mine').checked = state.onlyMine;
  $('only-mine-label').hidden = n === 0;
}

function render() {
  const list = filtered();
  $('count').textContent = list.length === 1 ? t(lang, 'count1') : t(lang, 'count', { n: list.length });
  $('empty').hidden = list.length > 0;
  $('grid').innerHTML = list
    .slice(0, shown)
    .map((i) => cardHTML(i, lang, mySize(i), state.gender))
    .join('');
  if (list.length > shown) {
    const li = document.createElement('li');
    li.className = 'more';
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = t(lang, 'showMore', { n: list.length - shown });
    b.onclick = () => {
      shown += PAGE;
      render();
    };
    li.append(b);
    $('grid').append(li);
  }
}

function update() {
  renderSports();
  renderPieces();
  save();
  renderGender();
  renderSizesButton();
  renderGroups();
  renderBrands();
  render();
}

function bindControls() {
  const q = $('q');
  q.value = state.q;
  let timer;
  q.oninput = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      state.q = q.value.trim();
      shown = PAGE;
      update();
    }, 150);
  };
  for (const id of ['tier', 'max', 'sort']) {
    $(id).value = state[id];
    $(id).onchange = () => {
      state[id] = $(id).value;
      shown = PAGE;
      update();
    };
  }
  for (const [id, key] of [
    ['deals', 'deals'],
    ['only-mine', 'onlyMine'],
  ]) {
    $(id).checked = state[key];
    $(id).onchange = () => {
      state[key] = $(id).checked;
      shown = PAGE;
      update();
    };
  }
  $('brands-open').onclick = () => {
    renderBrands();
    $('brands-dialog').showModal();
  };
  $('brands-clear').onclick = () => {
    state.brands = [];
    shown = PAGE;
    update();
  };
  $('sizes-open').onclick = () => {
    renderSizesDialog();
    $('sizes-dialog').showModal();
  };
  $('sizes-clear').onclick = () => {
    sizes = {};
    store('outfit-sizes', sizes);
    renderSizesDialog();
    update();
  };
}

async function main() {
  bindControls();
  try {
    const res = await fetch(new URL('data/items.json', import.meta.url), { cache: 'no-cache' });
    if (!res.ok) throw new Error(res.status);
    data = await res.json();
  } catch {
    $('status').textContent = t(lang, 'loadError');
    return;
  }
  for (const i of data.items) {
    i._text = [i.name, i.nameTh, i.brand, i.category, i.type, t(lang, `pieces.${i.type}`), ...i.colors]
      .join(' ')
      .toLowerCase();
  }
  if (!['all', ...data.groups].includes(state.group)) state.group = 'all';
  if (!GENDERS.includes(state.gender)) state.gender = 'all';
  state.brands = state.brands.filter((b) => data.brands.some((x) => x.name === b));
  if (!['', ...(data.tiers ?? [])].includes(state.tier)) state.tier = '';
  if (!(data.sports ?? []).includes(state.sport)) state.sport = '';

  const old = Date.now() - new Date(data.updatedAt) > 36 * 3600 * 1000;
  $('status').innerHTML =
    esc(t(lang, 'status', { n: data.items.length, ago: ago(data.updatedAt) })) +
    (old ? ` · <strong>${esc(t(lang, 'stale'))}</strong>` : '') +
    (data.missing?.length ? ` · <strong>${esc(t(lang, 'missingBrands', { brands: data.missing.join(', ') }))}</strong>` : '');
  update();
}

main();

