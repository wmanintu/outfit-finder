// Shopping list page: the saved items, grouped by brand, with size and
// colour to pick, a "got it" tick for use in the shop, and a large, plain
// "show to staff" view.
import { t } from './i18n.js';
import { baht, esc, imgAttrs, nameOf, urlOf, verifiedBadge, setStores } from './render.js';
import { loadList, saveList } from './list.js';

const lang = document.documentElement.lang === 'th' ? 'th' : 'en';
const $ = (id) => document.getElementById(id);
let stores = {};
let current = null; // id -> item in today's list (null until loaded)
let wakeLock = null;

// Keep saved copies up to date with today's list (price, sizes, colours).
async function refresh() {
  try {
    const res = await fetch(new URL('data/items.json', import.meta.url), { cache: 'no-cache' });
    const data = await res.json();
    stores = data.stores ?? {};
    setStores(stores);
    current = new Map(data.items.map((i) => [i.id, i]));
    const list = loadList();
    for (const e of list) {
      const now = current.get(e.id);
      if (!now) continue;
      for (const k of ['price', 'fullPrice', 'sizes', 'colors', 'image', 'url', 'urlTh', 'seller', 'store']) if (now[k] !== undefined) e.item[k] = now[k];
    }
    saveList(list);
  } catch {
    current = null;
  }
  render();
}

const select = (field, label, options, value) =>
  options.length > 1
    ? `<label class="lfield"><span>${esc(label)}</span><select data-field="${field}">
        <option value="">${esc(t(lang, 'listChoose'))}</option>
        ${options.map((o) => `<option${o === value ? ' selected' : ''}>${esc(o)}</option>`).join('')}
      </select></label>`
    : options.length === 1
      ? `<p class="lfield"><span>${esc(label)}</span> <strong>${esc(options[0])}</strong></p>`
      : '';

function itemHTML(e) {
  const i = e.item;
  const gone = current && !current.has(e.id);
  const sale = i.price < i.fullPrice;
  const color = e.color || (i.colors?.length === 1 ? i.colors[0] : '');
  const size = e.size || (i.sizes?.length === 1 ? i.sizes[0] : '');
  const picked = [size && `${t(lang, 'listSize')}: ${size}`, color && `${t(lang, 'listColour')}: ${color}`].filter(Boolean).join(' · ');
  return `<li class="litem${e.got ? ' got' : ''}" data-id="${esc(e.id)}">
      <label class="tick"><input type="checkbox" data-field="got"${e.got ? ' checked' : ''}><span>${esc(t(lang, 'listGot'))}</span></label>
      <div class="limg">${i.image ? `<img ${imgAttrs(i.image, '96px')} alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}</div>
      <div class="lbody">
        <p class="by">${esc(i.brand)}${verifiedBadge(i, lang)}</p>
        <h3>${esc(nameOf(i, lang))}</h3>
        <p class="price">${baht(i.price)}${sale ? ` <s>${baht(i.fullPrice)}</s>` : ''}</p>
        <p class="picked">${esc(picked)}</p>
        <div class="lcontrols">
          ${select('size', t(lang, 'listSize'), i.sizes ?? [], e.size)}
          ${select('color', t(lang, 'listColour'), i.colors ?? [], e.color)}
        </div>
        ${gone ? `<p class="gone">${esc(t(lang, 'listGone'))}</p>` : ''}
        <p class="lactions"><a href="${esc(urlOf(i, lang))}" target="_blank" rel="noopener">${esc(t(lang, 'listView'))} ↗</a>
          <button type="button" class="link" data-action="remove">${esc(t(lang, 'listRemove'))}</button></p>
      </div>
    </li>`;
}

function render() {
  const list = loadList();
  const total = list.reduce((s, e) => s + (Number(e.item.price) || 0), 0);
  $('list-empty').hidden = list.length > 0;
  $('list-tools').hidden = list.length === 0;
  $('list-summary').textContent = list.length
    ? `${list.length === 1 ? t(lang, 'listCount1') : t(lang, 'listCount', { n: list.length })} · ${t(lang, 'listTotal')} ${baht(total)}`
    : '';
  $('list-clear-got').hidden = !list.some((e) => e.got);
  // Group by brand, in the order brands were first saved.
  const groups = new Map();
  for (const e of list) (groups.get(e.item.brand) ?? groups.set(e.item.brand, []).get(e.item.brand)).push(e);
  $('list').innerHTML = [...groups]
    .map(([brand, entries]) => {
      const sub = entries.reduce((s, e) => s + (Number(e.item.price) || 0), 0);
      const storeName = stores[entries[0].item.store]?.name;
      return `<section class="lgroup">
        <h2>${esc(brand)} <span>${esc(entries.length === 1 ? t(lang, 'listCount1') : t(lang, 'listCount', { n: entries.length }))} · ${baht(sub)}</span></h2>
        ${storeName ? `<p class="lstore">${esc(t(lang, 'listAt', { store: storeName }))}</p>` : ''}
        <ul>${entries.map(itemHTML).join('')}</ul>
      </section>`;
    })
    .join('');
}

function update(id, change) {
  const list = loadList();
  const e = list.find((x) => x.id === id);
  if (!e) return;
  change(e, list);
  saveList(list);
  render();
}

$('list').addEventListener('change', (ev) => {
  const el = ev.target.closest('[data-field]');
  const id = ev.target.closest('.litem')?.dataset.id;
  if (!el || !id) return;
  update(id, (e) => {
    if (el.dataset.field === 'got') e.got = el.checked;
    else e[el.dataset.field] = el.value;
  });
});
$('list').addEventListener('click', (ev) => {
  const b = ev.target.closest('[data-action="remove"]');
  const id = ev.target.closest('.litem')?.dataset.id;
  if (b && id) update(id, (e, list) => list.splice(list.indexOf(e), 1));
});
$('list-clear-got').onclick = () => {
  saveList(loadList().filter((e) => !e.got));
  render();
};
$('list-clear').onclick = () => {
  if (!confirm(t(lang, 'listClearConfirm'))) return;
  saveList([]);
  render();
};

// "Show to staff": big, plain view; keeps the screen on where supported.
async function setStaff(on) {
  document.body.classList.toggle('staff', on);
  $('list-staff').textContent = t(lang, on ? 'listStaffExit' : 'listStaff');
  $('list-staff').setAttribute('aria-pressed', on ? 'true' : 'false');
  scrollTo({ top: 0 });
  try {
    if (on && 'wakeLock' in navigator) wakeLock = await navigator.wakeLock.request('screen');
    else if (!on && wakeLock) {
      await wakeLock.release();
      wakeLock = null;
    }
  } catch {}
}
$('list-staff').onclick = () => setStaff(!document.body.classList.contains('staff'));
window.addEventListener('storage', (e) => e.key === 'outfit-list' && render());

render();
refresh();
