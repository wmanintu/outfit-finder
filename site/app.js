import { t } from './i18n.js';
import { CHECK_SVG, areaOf, cardHTML, esc, sameSize, setStores } from './render.js';
import { loadList, toggleSaved } from './list.js';
import { GENDERS, load, loadPrefs, loadSession, renderSizesTable, store, storeSession } from './prefs.js';

const lang = document.documentElement.lang === 'th' ? 'th' : 'en';
const PAGE = 60;

const $ = (id) => document.getElementById(id);

// Filters live in the URL hash (shareable) and in localStorage (remembered).
const defaults = { gender: 'all', section: 'outfits', group: 'all', sport: '', piece: '', tier: '', seller: '', q: '', brands: [], onlyMine: true, max: '', sort: '', deals: false };
// Sport kinds are shown for these groups.
const SPORT_GROUPS = ['sport', 'shoes'];
// A visit starts from the default filters set on the Preferences page; changes
// made here last for this tab only (sessionStorage), and "Reset filters"
// brings the defaults back.
const startState = () => ({ ...defaults, ...loadPrefs() });
let state = { ...startState(), ...loadSession('outfit-filters', {}) };
// Saved sizes, per brand and per kind of piece, since every brand sizes
// differently: { UNIQLO: { tops: 'L', waist: '32' }, MUJI: { tops: 'M' } }
let sizes = load('outfit-sizes', {});
try {
  const fromHash = Object.fromEntries(new URLSearchParams(location.hash.slice(1)));
  if (fromHash.group) state.group = fromHash.group;
  if (fromHash.section || fromHash.group) state.section = fromHash.section || 'outfits';
  state.piece = fromHash.piece || (fromHash.group ? '' : state.piece);
  state.sport = fromHash.sport || (fromHash.group ? '' : state.sport);
} catch {}

let data = { items: [], brands: [], groups: [], outfits: [], accessories: [], sports: [], pieces: [] };
let shown = PAGE;

function save() {
  storeSession('outfit-filters', state);
  const h = new URLSearchParams();
  if (state.section === 'accessories' && state.group === 'all') h.set('section', 'accessories');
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
// Official: read from the brand's own website and checked by the build.
const isOfficial = (item) => item.seller?.verified === true && data.stores?.[item.store]?.official === true;
const fitsSeller = (item) => !state.seller || (state.seller === 'official') === Boolean(isOfficial(item));
const brandsInTier = () => data.brands.filter((b) => !state.tier || b.tier === state.tier);

// Outfits (clothes) or accessories (shoes, bags...): the switch above the row.
const sectionGroups = () => (state.section === 'accessories' ? data.accessories : data.outfits) ?? data.groups;
const inSection = (item) => item.groups.some((g) => sectionGroups().includes(g));

function filtered({ ignoreSection = false, ignoreGroup = false, ignoreSport = false, ignorePiece = false, ignoreBrands = false } = {}) {
  const words = state.q.toLowerCase().split(/\s+/).filter(Boolean);
  const max = Number(state.max) || Infinity;
  // Brands picked earlier that are outside the chosen budget do not count.
  const chosen = state.brands.filter((n) => brandsInTier().some((b) => b.name === n));
  let list = data.items.filter(
    (i) =>
      (ignoreSection || inSection(i)) &&
      (ignoreGroup || state.group === 'all' || i.groups.includes(state.group)) &&
      (ignoreGroup || ignoreSport || !state.sport || !SPORT_GROUPS.includes(state.group) || i.sports?.includes(state.sport)) &&
      (ignoreGroup || ignorePiece || !state.piece || i.type === state.piece) &&
      fitsTier(i) &&
      fitsSeller(i) &&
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

// The switch between outfits and accessories, with counts.
function renderSection() {
  const base = filtered({ ignoreSection: true, ignoreGroup: true });
  $('section').replaceChildren(
    ...['outfits', 'accessories'].map((s) => {
      const groups = (s === 'accessories' ? data.accessories : data.outfits) ?? [];
      const n = base.filter((i) => i.groups.some((g) => groups.includes(g))).length;
      return button('', `${esc(t(lang, `sections.${s}`))} <span>${n}</span>`, state.section === s, () => {
        state.section = s;
        state.group = 'all';
        state.piece = '';
        state.sport = '';
      });
    }),
  );
}

// First row: the outfits (Work, Weekend, Sport, Sleep) or the accessories
// (Shoes, Bags, Wallets, Belts), depending on the switch.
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
  const allTab = tab('all');
  allTab.firstChild.textContent = t(lang, state.section === 'accessories' ? 'groups.allAccessories' : 'groups.allOutfits') + ' ';
  $('groups').replaceChildren(allTab, ...sectionGroups().map(tab));
  $('groups').removeAttribute('aria-busy');
  $('pieces').removeAttribute('aria-busy');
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
            button('chip', `${esc(br.name)}${br.official ? `<i class="src-mark" aria-hidden="true">${CHECK_SVG}</i>` : ''} <span>${counts[br.name] ?? 0}</span>`, state.brands.includes(br.name), () => {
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

function renderSizesDialog() {
  renderSizesTable($('sizes-table'), {
    lang,
    items: data.items,
    brands: brandsInTier(),
    sizes,
    gender: state.gender,
    onChange: () => {
      shown = PAGE;
      update();
    },
  });
}

function renderSizesButton() {
  const n = Object.values(sizes).reduce((total, b) => total + Object.keys(b).length, 0);
  $('sizes-open').textContent = n ? t(lang, 'mySizesN', { n }) : t(lang, 'setSizes');
  $('only-mine').checked = state.onlyMine;
  $('only-mine-label').hidden = n === 0;
}

// Saved items (the shopping list). The heart on a card adds or removes it.
let savedIds = new Set(loadList().map((e) => e.id));
const refreshSaved = () => {
  savedIds = new Set(loadList().map((e) => e.id));
  for (const b of document.querySelectorAll('#grid .save')) {
    const on = savedIds.has(b.dataset.id);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.title = b.ariaLabel = t(lang, on ? 'listSaved' : 'listSave');
  }
};
window.addEventListener('storage', (e) => e.key === 'outfit-list' && refreshSaved());
$('grid').addEventListener('click', (e) => {
  const b = e.target.closest('.save');
  if (!b) return;
  const item = data?.items.find((i) => i.id === b.dataset.id);
  if (!item) return;
  const mine = mySize(item);
  toggleSaved(item, item.sizes.find((z) => mine && sameSize(z, mine, areaOf(item))) ?? '');
  refreshSaved();
});

// Phones: the menus fold away behind a "Filters" button, which shows how
// many are set (budget, brands, store, price, sort, on sale).
function updateFiltersButton() {
  const n = [state.tier, state.seller, state.max, state.sort, state.deals, state.brands.length].filter(Boolean).length;
  $('filters-n').hidden = !n;
  $('filters-n').textContent = n;
}

function render() {
  updateFiltersButton();
  const list = filtered();
  $('count').textContent = list.length === 1 ? t(lang, 'count1') : t(lang, 'count', { n: list.length });
  $('empty').hidden = list.length > 0;
  $('grid').innerHTML = list
    .slice(0, shown)
    .map((i) => cardHTML(i, lang, mySize(i), state.gender, savedIds.has(i.id)))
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

// Rows of tabs scroll sideways. Touch screens swipe; with a mouse, arrow
// buttons appear on the side that has more, and the wheel scrolls the row.
const scrollers = [];
function makeScrollable(row) {
  const outer = document.createElement('div');
  outer.className = row.className; // keeps "wrap" (page width) and the row's spacing
  outer.id = `${row.id}-row`;
  row.className = 'scroll-row';
  const inner = document.createElement('div');
  inner.className = 'scroller';
  row.replaceWith(outer);
  const arrow = (dir) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `scroll-btn ${dir}`;
    b.tabIndex = -1; // keyboard users tab through the tabs themselves
    b.setAttribute('aria-label', t(lang, dir === 'left' ? 'scrollLeft' : 'scrollRight'));
    b.innerHTML = dir === 'left' ? '&#8249;' : '&#8250;';
    b.onclick = () => row.scrollBy({ left: (dir === 'left' ? -0.8 : 0.8) * row.clientWidth, behavior: 'smooth' });
    return b;
  };
  inner.append(row, arrow('left'), arrow('right'));
  outer.append(inner);
  const refresh = () => {
    outer.hidden = row.hidden;
    inner.classList.toggle('can-left', row.scrollLeft > 2);
    inner.classList.toggle('can-right', row.scrollLeft + row.clientWidth < row.scrollWidth - 2);
  };
  row.addEventListener('scroll', refresh, { passive: true });
  row.addEventListener(
    'wheel',
    (e) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX) || row.scrollWidth <= row.clientWidth) return;
      const max = row.scrollWidth - row.clientWidth;
      // Only take over the wheel while the row can still move that way.
      if ((e.deltaY < 0 && row.scrollLeft <= 0) || (e.deltaY > 0 && row.scrollLeft >= max)) return;
      row.scrollLeft += e.deltaY;
      e.preventDefault();
    },
    { passive: false },
  );
  new ResizeObserver(refresh).observe(row);
  scrollers.push({ row, refresh });
}

// Keep the chosen tab in view after the row is redrawn.
function refreshScrollers() {
  for (const { row, refresh } of scrollers) {
    const on = row.querySelector('[aria-pressed="true"]');
    if (on) {
      const left = on.offsetLeft - row.offsetLeft;
      if (left < row.scrollLeft || left + on.offsetWidth > row.scrollLeft + row.clientWidth)
        row.scrollLeft = left - (row.clientWidth - on.offsetWidth) / 2;
    }
    refresh();
  }
}

function update() {
  renderSection();
  renderSports();
  renderPieces();
  save();
  renderGender();
  renderSizesButton();
  renderGroups();
  renderBrands();
  render();
  refreshScrollers();
}

// Puts the current filters into the search box, menus and checkboxes.
function syncControls() {
  $('q').value = state.q;
  for (const id of ['tier', 'seller', 'max', 'sort']) $(id).value = state[id];
  $('deals').checked = state.deals;
  $('only-mine').checked = state.onlyMine;
}

function bindControls() {
  const q = $('q');
  let timer;
  q.oninput = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      state.q = q.value.trim();
      shown = PAGE;
      update();
    }, 150);
  };
  for (const id of ['tier', 'seller', 'max', 'sort']) {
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
  $('filters-toggle').onclick = (e) => {
    const open = e.currentTarget.getAttribute('aria-expanded') !== 'true';
    e.currentTarget.setAttribute('aria-expanded', open);
    e.currentTarget.closest('.filters').classList.toggle('open', open);
  };
  $('reset-filters').onclick = () => {
    state = startState();
    shown = PAGE;
    syncControls();
    update();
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
  syncControls();
  for (const id of ['groups', 'sports', 'pieces']) makeScrollable($(id));
  try {
    const res = await fetch(new URL('data/items.json', import.meta.url), { cache: 'no-cache' });
    if (!res.ok) throw new Error(res.status);
    data = await res.json();
    setStores(data.stores);
  } catch {
    $('status').textContent = t(lang, 'loadError');
    // No tabs to show: take the loading placeholders away (the pre-built
    // products stay).
    for (const id of ['gender', 'section', 'groups', 'pieces']) $(id).replaceChildren();
    for (const id of ['groups', 'pieces']) $(id).removeAttribute('aria-busy');
    return;
  }
  for (const i of data.items) {
    i._text = [i.name, i.nameTh, i.brand, i.category, i.type, t(lang, `pieces.${i.type}`), data.stores?.[i.store]?.name ?? '', ...i.colors]
      .join(' ')
      .toLowerCase();
  }
  if (!['outfits', 'accessories'].includes(state.section)) state.section = 'outfits';
  if (!['all', ...sectionGroups()].includes(state.group)) {
    // A group from the other section (from a link): switch to its section.
    if (data.accessories?.includes(state.group)) state.section = 'accessories';
    else if (data.outfits?.includes(state.group)) state.section = 'outfits';
    else state.group = 'all';
  }
  if (!GENDERS.includes(state.gender)) state.gender = 'all';
  state.brands = state.brands.filter((b) => data.brands.some((x) => x.name === b));
  if (!['', ...(data.tiers ?? [])].includes(state.tier)) state.tier = '';
  if (!['', 'official', 'third-party'].includes(state.seller)) state.seller = '';
  if (!(data.sports ?? []).includes(state.sport)) state.sport = '';

  // Refreshed weekly: warn once a check is clearly overdue (over 9 days old).
  const old = Date.now() - new Date(data.updatedAt) > 9 * 24 * 3600 * 1000;
  // Kept short (the item count is above the grid); the brand names and the
  // full warning are on the schedule page the badge links to.
  const missing = data.missing?.length ?? 0;
  const warn = old ? t(lang, 'stale') : missing === 1 ? t(lang, 'missingShortOne') : missing ? t(lang, 'missingShort', { n: missing }) : '';
  $('status').innerHTML =
    esc(t(lang, 'status', { ago: ago(data.updatedAt) })) + (warn ? ` · <strong>${esc(warn)}</strong>` : '');
  if (warn) $('status').title = [old && t(lang, 'stale'), missing && t(lang, 'missingBrands', { brands: data.missing.join(', ') })].filter(Boolean).join(' · ');
  update();
}

main();

