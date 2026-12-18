// Runs on every page: remembers the chosen language and, on a first visit
// from a Thai browser, opens the Thai version.
const KEY = 'outfit-lang';
const pageLang = document.documentElement.lang;
const link = document.getElementById('lang-switch');

let saved = null;
try {
  saved = localStorage.getItem(KEY);
} catch {}

const wanted = saved || ((navigator.languages?.[0] || navigator.language || '').toLowerCase().startsWith('th') ? 'th' : 'en');
if (link && wanted !== pageLang && link.dataset.lang === wanted) {
  location.replace(link.href + location.hash);
}

link?.addEventListener('click', (e) => {
  try {
    localStorage.setItem(KEY, link.dataset.lang);
  } catch {}
  // Keep the chosen outfit and piece when switching language.
  e.preventDefault();
  location.href = link.href + location.hash;
});
