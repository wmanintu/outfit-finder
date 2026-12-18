// Runs on every page: the light/dark toggle, and the language choice. Thai is
// the main language; a visitor who picked English (the header link or the
// Preferences page) is taken to the English page from then on. The browser's
// language is not guessed from: search engines read in English and would
// otherwise never see the Thai pages.
const KEY = 'outfit-lang';
const pageLang = document.documentElement.lang;
const link = document.getElementById('lang-switch');

let saved = null;
try {
  saved = localStorage.getItem(KEY);
} catch {}

const wanted = saved;
if (link && wanted && wanted !== pageLang && link.dataset.lang === wanted) {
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

// Light / dark theme. The page head already applied the saved or system theme.
const root = document.documentElement;
const toggle = document.getElementById('theme-toggle');
const themeMeta = document.querySelector('meta[name="theme-color"]');

function showTheme(theme) {
  root.dataset.theme = theme;
  if (themeMeta) themeMeta.content = theme === 'dark' ? '#121814' : '#1f2a24';
  if (toggle) {
    const label = theme === 'dark' ? toggle.dataset.labelLight : toggle.dataset.labelDark;
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
  }
}
showTheme(root.dataset.theme === 'dark' ? 'dark' : 'light');

toggle?.addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try {
    localStorage.setItem('outfit-theme', next);
  } catch {}
  showTheme(next);
});

// With no saved choice, follow the system setting when it changes.
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
  let saved = null;
  try {
    saved = localStorage.getItem('outfit-theme');
  } catch {}
  if (!saved) showTheme(e.matches ? 'dark' : 'light');
});

// Shopping list count on the heart in the header.
const countEl = document.getElementById('list-count');
function showListCount() {
  if (!countEl) return;
  let n = 0;
  try {
    n = (JSON.parse(localStorage.getItem('outfit-list')) ?? []).length;
  } catch {}
  countEl.hidden = n === 0;
  countEl.textContent = n > 99 ? '99+' : String(n);
}
showListCount();
window.addEventListener('outfit-list', showListCount);
window.addEventListener('storage', (e) => e.key === 'outfit-list' && showListCount());
