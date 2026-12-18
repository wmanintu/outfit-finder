// The Preferences page: default filters, sizes per brand, theme and language.
// Every change is saved at once, in this browser only.
import { t } from './i18n.js';
import { PREF_DEFAULTS, load, loadPrefs, renderSizesTable, savePrefs, store } from './prefs.js';

const lang = document.documentElement.lang === 'th' ? 'th' : 'en';
const $ = (id) => document.getElementById(id);
let prefs = loadPrefs();
let sizes = load('outfit-sizes', {});
let data = null;
let savedTimer;

function saved() {
  $('saved').textContent = t(lang, 'prefsSaved');
  clearTimeout(savedTimer);
  savedTimer = setTimeout(() => ($('saved').textContent = ''), 2000);
}

function setPref(key, value) {
  prefs = { ...prefs, [key]: value };
  savePrefs(prefs);
  // The list shows what you set here the next time it opens.
  try {
    sessionStorage.removeItem('outfit-filters');
  } catch {}
  saved();
}

function radios(name) {
  return [...document.querySelectorAll(`input[name="${name}"]`)];
}

function showPrefs() {
  for (const r of radios('gender')) r.checked = r.value === prefs.gender;
  for (const k of ['seller', 'tier', 'max', 'sort']) $(`pref-${k}`).value = prefs[k];
  $('pref-onlyMine').checked = prefs.onlyMine;
  $('pref-deals').checked = prefs.deals;
}

function showSizes() {
  if (!data) return;
  renderSizesTable($('sizes-table'), {
    lang,
    items: data.items,
    brands: data.brands,
    sizes,
    gender: prefs.gender,
    onChange: saved,
  });
}

function bind() {
  for (const r of radios('gender'))
    r.onchange = () => {
      setPref('gender', r.value);
      showSizes(); // size menus follow men / women
    };
  for (const k of ['seller', 'tier', 'max', 'sort']) $(`pref-${k}`).onchange = (e) => setPref(k, e.target.value);
  for (const k of ['onlyMine', 'deals']) $(`pref-${k}`).onchange = (e) => setPref(k, e.target.checked);

  // Theme: "system" follows the device's light / dark setting.
  let theme = null;
  try {
    theme = localStorage.getItem('outfit-theme');
  } catch {}
  for (const r of radios('theme')) {
    r.checked = r.value === (theme === 'light' || theme === 'dark' ? theme : 'system');
    r.onchange = () => {
      try {
        if (r.value === 'system') localStorage.removeItem('outfit-theme');
        else localStorage.setItem('outfit-theme', r.value);
      } catch {}
      const dark = r.value === 'dark' || (r.value === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
      document.documentElement.dataset.theme = dark ? 'dark' : 'light';
      saved();
    };
  }

  for (const r of radios('lang')) {
    r.checked = r.value === lang;
    r.onchange = () => {
      try {
        localStorage.setItem('outfit-lang', r.value);
      } catch {}
      const link = $('lang-switch');
      if (r.value !== lang && link) location.href = link.href;
    };
  }

  $('prefs-reset').onclick = () => {
    if (!confirm(t(lang, 'prefsResetConfirm'))) return;
    prefs = { ...PREF_DEFAULTS };
    savePrefs(prefs);
    sizes = {};
    store('outfit-sizes', sizes);
    try {
      sessionStorage.removeItem('outfit-filters');
    } catch {}
    showPrefs();
    showSizes();
    saved();
  };
}

showPrefs();
bind();
try {
  const res = await fetch(new URL('data/items.json', import.meta.url), { cache: 'no-cache' });
  if (!res.ok) throw new Error(res.status);
  data = await res.json();
  showSizes();
} catch {
  $('sizes-table').innerHTML = `<tbody><tr><td>${t(lang, 'loadError')}</td></tr></tbody>`;
}
