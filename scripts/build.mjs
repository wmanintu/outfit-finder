// Builds the website into dist/: an English and a Thai version of the list
// and of the About page, with the first items pre-rendered so search engines
// (and slow phones) see products without running JavaScript.
//
//   SITE_URL         public address, for canonical links and the sitemap
//   CF_BEACON_TOKEN  Cloudflare Web Analytics token; no analytics without it
//   GOOGLE_SITE_VERIFICATION  the code Google Search Console gives for the
//                    "HTML tag" check (only the content="..." value)
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { STRINGS, t } from '../site/i18n.js';
import { cardHTML, esc } from '../site/render.js';
import { HEART_SVG } from '../site/list.js';
import { CHECKED, SOURCE_NOTES } from '../src/source-notes.mjs';

const SITE_URL = (process.env.SITE_URL || 'https://wmanintu.github.io/outfit-finder/').replace(/\/?$/, '/');
// Cloudflare Web Analytics site for wmanintu.github.io. The token is public
// (it is in every page). Only the published build (GitHub Actions) counts
// visits, so local testing does not.
const DEFAULT_BEACON = '97fcbd0458d5444b9854a86fdcc0a348';
const GOOGLE_VERIFY = (process.env.GOOGLE_SITE_VERIFICATION ?? '').trim();
const BEACON = (process.env.CF_BEACON_TOKEN ?? (process.env.GITHUB_ACTIONS ? DEFAULT_BEACON : '')).trim();
const PRERENDER = 60;
// Where feedback goes (shown in the footer). Set CONTACT_EMAIL to change it.
const CONTACT_EMAIL = process.env.CONTACT_EMAIL || 'manintu.wut@gmail.com';

const site = new URL('../site/', import.meta.url);
const dist = new URL('../dist/', import.meta.url);
const data = JSON.parse(await readFile(new URL('data/items.json', site), 'utf8'));

// page key -> path per language. Thai is the main language (the site is for
// people in Thailand); English is under en/.
const PAGES = {
  home: { th: '', en: 'en/' },
  about: { th: 'about/', en: 'en/about/' },
  sources: { th: 'sources/', en: 'en/sources/' },
  schedule: { th: 'schedule/', en: 'en/schedule/' },
  list: { th: 'list/', en: 'en/list/' },
  settings: { th: 'settings/', en: 'en/settings/' },
};
// Until December 2026 Thai pages were under th/. Those addresses now forward
// to the same page at its new address, so old links and bookmarks still work.
const OLD_TH = Object.fromEntries(Object.keys(PAGES).map((page) => [page, `th/${PAGES[page].th}`]));
const rootOf = (path) => '../'.repeat(path.split('/').filter(Boolean).length);

const FAVICON =
  "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' rx='7' fill='%231f2a24'/><path d='M9 11l4-3h6l4 3-2 4-2-1v10h-8V14l-2 1z' fill='%23f4efe6'/></svg>";

// Runs before the page is drawn, so it never flashes the wrong theme: the
// saved choice, else the system's light or dark setting.
const THEME_BOOT =
  "(function(){var t;try{t=localStorage.getItem('outfit-theme')}catch(e){}" +
  "if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';" +
  'document.documentElement.dataset.theme=t})()';

const THEME_ICONS =
  '<svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>' +
  '<svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';

function head(lang, page, { title, description, jsonLd }) {
  const path = PAGES[page][lang];
  const root = rootOf(path);
  const alt = Object.entries(PAGES[page])
    .map(([l, p]) => `<link rel="alternate" hreflang="${l}" href="${SITE_URL}${p}" />`)
    .join('\n    ');
  return `<!doctype html>
<html lang="${lang}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}" />
    <link rel="canonical" href="${SITE_URL}${path}" />
    ${page === 'settings' || page === 'list' ? '<meta name="robots" content="noindex" />' : ''}
    ${alt}
    <link rel="alternate" hreflang="x-default" href="${SITE_URL}${PAGES[page].th}" />
    ${GOOGLE_VERIFY && page === 'home' ? `<meta name="google-site-verification" content="${esc(GOOGLE_VERIFY)}" />` : ''}
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Mee Mai" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(description)}" />
    <meta property="og:url" content="${SITE_URL}${path}" />
    <meta property="og:locale" content="${lang === 'th' ? 'th_TH' : 'en_US'}" />
    <meta property="og:locale:alternate" content="${lang === 'th' ? 'en_US' : 'th_TH'}" />
    <meta name="twitter:card" content="summary" />
    <meta name="theme-color" content="#1f2a24" />
    <link rel="icon" href="${FAVICON}" />
    <script>${THEME_BOOT}</script>
    <link rel="stylesheet" href="${root}style.css" />
    <script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>
    <script type="module" src="${root}common.js"></script>
    ${BEACON ? `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='${JSON.stringify({ token: BEACON })}'></script>` : ''}
  </head>`;
}

function header(lang, page, { withGender = false } = {}) {
  const root = rootOf(PAGES[page][lang]);
  const other = lang === 'en' ? 'th' : 'en';
  const home = `${root}${PAGES.home[lang]}`;
  return `
    <header class="top">
      <div class="wrap">
        <div class="brandline">
          <${withGender ? 'h1' : 'p'} class="site-title"><a href="${home || './'}">${esc(t(lang, 'siteName'))}</a></${withGender ? 'h1' : 'p'}>
          <p class="tagline">${esc(t(lang, 'tagline'))}</p>
        </div>
        <div class="side">
          <div class="top-actions">
            <a class="lang" id="lang-switch" data-lang="${other}" hreflang="${other}" lang="${other}"
               href="${root}${PAGES[page][other]}">${esc(t(lang, 'otherLang'))}</a>
            <a class="icon-btn list-btn" href="${root}${PAGES.list[lang]}" aria-label="${esc(t(lang, 'listTitle'))}" title="${esc(t(lang, 'listTitle'))}"${page === 'list' ? ' aria-current="page"' : ''}>${HEART_SVG}<span class="list-count" id="list-count" hidden></span></a>
            <a class="icon-btn" href="${root}${PAGES.settings[lang]}" aria-label="${esc(t(lang, 'prefsTitle'))}" title="${esc(t(lang, 'prefsTitle'))}"${page === 'settings' ? ' aria-current="page"' : ''}>${GEAR}</a>
            <button type="button" class="theme-toggle" id="theme-toggle"
                    data-label-dark="${esc(t(lang, 'themeDark'))}" data-label-light="${esc(t(lang, 'themeLight'))}"
                    aria-label="${esc(t(lang, 'themeDark'))}">${THEME_ICONS}</button>
          </div>
          ${withGender ? `<div class="seg" id="gender" role="group" aria-label="${esc(t(lang, 'shoppingFor'))}">${skButtons(SK_TEXT.seg)}</div>
          <a class="status" id="status" href="${root}${PAGES.schedule[lang]}">${esc(t(lang, 'loading'))}</a>` : ''}
        </div>
      </div>
    </header>`;
}

// Grey placeholder shapes shown while the product list loads, at the size of
// what replaces them (app.js swaps them out), so nothing jumps when the tabs
// appear. The hidden text only gives each shape a natural width.
const SK_TEXT = { seg: ['Men', 'Women', 'All'], section: ['Clothes 0000', 'Accessories 0000'],
  tabs: ['All clothes 0000', 'Work 0000', 'Casual 0000', 'Formal & events 000', 'Sport 000', 'Beach & resort 00', 'Rainy season 00', 'Cold weather 000'],
  pieces: ['All types 0000', 'Shirts 000', 'Polos 000', 'T-shirts 0000', 'Blouses 00', 'Tops 000', 'Knitwear 000', 'Hoodies 000', 'Jackets 000', 'Pants 000'] };
const skButtons = (texts) => texts.map((x) => `<button type="button" class="sk" tabindex="-1" aria-hidden="true" disabled>${x}</button>`).join('');
const skRow = (cls, texts) => `<div class="scroll-row">${texts.map((x) => `<span class="${cls} sk" aria-hidden="true">${esc(x)}</span>`).join('')}</div>`;

function footer(lang, page) {
  const root = rootOf(PAGES[page][lang]);
  const link = (key, label) =>
    `<a href="${root}${PAGES[key][lang]}"${key === page ? ' aria-current="page"' : ''}>${esc(label)}</a>`;
  const sources = `${root}${PAGES.sources[lang]}`;
  return `
    <footer class="foot">
      <div class="wrap">
        <nav class="foot-links" aria-label="${esc(t(lang, 'footNav'))}">
          ${link('list', t(lang, 'listLink'))}
          ${link('about', t(lang, 'aboutLink'))}
          ${link('sources', t(lang, 'sourcesLink'))}
          ${link('schedule', t(lang, 'schedLink'))}
          ${link('settings', t(lang, 'prefsTitle'))}
        </nav>
        <div class="foot-cols">
          <section>
            <h2>${esc(t(lang, 'feedbackTitle'))}</h2>
            <p>${esc(t(lang, 'feedback'))} <a href="mailto:${esc(CONTACT_EMAIL)}?subject=Mee%20Mai">${esc(CONTACT_EMAIL)}</a></p>
          </section>
          <section>
            <h2>${esc(t(lang, 'creditsTitle'))}</h2>
            ${t(lang, 'credits').map((c) => `<p>${c.replace('{sources}', sources)}</p>`).join('')}
          </section>
        </div>
        <p class="foot-note">${esc(t(lang, 'footNote'))}${BEACON ? ` ${esc(t(lang, 'analyticsNote'))}` : ''}</p>
      </div>
    </footer>`;
}

// The filter menus, shared by the list and the Preferences page (where the
// ids get a "pref-" prefix).
const opt = (v, label) => `<option value="${v}">${esc(label)}</option>`;
function menu(S, key, prefix = '') {
  const field = (label, id, options) =>
    `<label class="field"><span>${esc(label)}</span><select id="${prefix}${id}">${options}</select></label>`;
  switch (key) {
    case 'tier':
      return field(S.budget, 'tier', opt('', S.tiers.all) + opt('budget', S.tiers.budget) + opt('mid', S.tiers.mid) + opt('premium', S.tiers.premium));
    case 'seller':
      return field(S.seller, 'seller', opt('', S.sellers.all) + opt('official', S.sellers.official) + opt('third-party', S.sellers.thirdParty));
    case 'max':
      return field(S.upTo, 'max', opt('', S.anyPrice) + [500, 1000, 1500, 2000, 3000, 5000].map((n) => opt(n, `฿${n.toLocaleString('en-US')}`)).join(''));
    case 'sort':
      return field(S.sort, 'sort', opt('', S.sortStore) + opt('price-asc', S.sortAsc) + opt('price-desc', S.sortDesc) + opt('deal', S.sortDeal));
  }
}

const GEAR =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';

function homePage(lang) {
  const items = data.items.slice(0, PRERENDER);
  const S = STRINGS[lang];
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Mee Mai',
      url: `${SITE_URL}${PAGES.home[lang]}`,
      inLanguage: lang,
      description: S.description,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: S.title,
      numberOfItems: data.items.length,
      itemListElement: items.map((i, n) => ({
        '@type': 'ListItem',
        position: n + 1,
        name: `${i.brand} ${lang === 'th' ? i.nameTh || i.name : i.name}`,
        url: lang === 'th' ? i.urlTh || i.url : i.url,
      })),
    },
  ];
  return `${head(lang, 'home', { title: S.title, description: S.description, jsonLd })}
  <body data-lang="${lang}">${header(lang, 'home', { withGender: true })}

    <div class="wrap section-row"><div class="seg section-seg" id="section" role="group" aria-label="${esc(S.sectionNav)}">${skButtons(SK_TEXT.section)}</div></div>
    <nav class="groups wrap" id="groups" aria-label="${esc(S.outfitNav)}" aria-busy="true">${skRow('tab', SK_TEXT.tabs)}</nav>
    <nav class="pieces wrap" id="sports" aria-label="${esc(S.sportNav)}" hidden></nav>
    <nav class="pieces wrap" id="pieces" aria-label="${esc(S.pieceNav)}" aria-busy="true">${skRow('piece', SK_TEXT.pieces)}</nav>

    <section class="filters wrap" aria-label="${esc(S.filters)}">
      <label class="search">
        <span class="sr">${esc(S.search)}</span>
        <input id="q" type="search" placeholder="${esc(S.searchPlaceholder)}" autocomplete="off" />
      </label>
      <button type="button" class="filters-btn" id="filters-toggle" aria-expanded="false" aria-controls="filter-menus filter-toggles">${esc(S.filters)}<span class="filters-n" id="filters-n" hidden></span></button>
      <div class="controls" id="filter-menus">
        ${menu(S, 'tier')}
        <div class="field">
          <span id="brands-caption">${esc(S.brands)}</span>
          <button type="button" class="select-btn" id="brands-open" aria-haspopup="dialog" aria-labelledby="brands-caption brands-open">${esc(S.allBrands)}</button>
        </div>
        ${menu(S, 'seller')}
        ${menu(S, 'max')}
        ${menu(S, 'sort')}
      </div>
      <div class="toggles" id="filter-toggles">
        <button type="button" class="sizes-btn" id="sizes-open">${esc(S.setSizes)}</button>
        <label class="check" id="only-mine-label" hidden><input type="checkbox" id="only-mine" /> ${esc(S.onlyMine)}</label>
        <label class="check"><input type="checkbox" id="deals" /> ${esc(S.onSale)}</label>
        <span class="toggles-end">
          <button type="button" class="link" id="reset-filters">${esc(S.resetFilters)}</button>
          <a class="link" href="${rootOf(PAGES.home[lang])}${PAGES.settings[lang]}">${esc(S.prefsEdit)}</a>
        </span>
      </div>
    </section>

    <main class="wrap">
      <p class="count" id="count" aria-live="polite">${esc(t(lang, 'count', { n: data.items.length }))}</p>
      <ul class="grid" id="grid">${items.map((i) => cardHTML(i, lang)).join('')}</ul>
      <p class="empty" id="empty" hidden>${esc(S.empty)}</p>
    </main>
${footer(lang, 'home')}

    <dialog id="brands-dialog" aria-labelledby="brands-title">
      <form method="dialog">
        <h2 id="brands-title">${esc(S.brands)}</h2>
        <p class="hint">${esc(S.brandsHint)}</p>
        <p class="hint">${esc(S.brandsSource)}</p>
        <div id="brands"></div>
        <div class="actions">
          <button type="button" id="brands-clear" class="link">${esc(S.showAllBrands)}</button>
          <button value="close" class="primary">${esc(S.done)}</button>
        </div>
      </form>
    </dialog>

    <dialog id="sizes-dialog" aria-labelledby="sizes-title">
      <form method="dialog">
        <h2 id="sizes-title">${esc(S.sizesTitle)}</h2>
        <p class="hint">${esc(S.sizesHint)}</p>
        <table id="sizes-table"></table>
        <div class="actions">
          <button type="button" id="sizes-clear" class="link">${esc(S.clearAll)}</button>
          <button value="close" class="primary">${esc(S.done)}</button>
        </div>
      </form>
    </dialog>

    <script type="module" src="${rootOf(PAGES.home[lang])}app.js"></script>
  </body>
</html>
`;
}

function aboutPage(lang) {
  const S = STRINGS[lang];
  const root = rootOf(PAGES.about[lang]);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: S.aboutTitle,
    url: `${SITE_URL}${PAGES.about[lang]}`,
    inLanguage: lang,
    description: S.aboutDescription,
  };
  return `${head(lang, 'about', { title: `${S.aboutTitle} · Mee Mai`, description: S.aboutDescription, jsonLd })}
  <body data-lang="${lang}">${header(lang, 'about')}
    <main class="wrap prose">
      ${S.about}
      <p><a href="${root}${PAGES.home[lang]}">${esc(S.back)}</a></p>
    </main>
${footer(lang, 'about')}
  </body>
</html>
`;
}

function sourcesPage(lang) {
  const S = STRINGS[lang];
  const root = rootOf(PAGES.sources[lang]);
  const jsonLd = { '@context': 'https://schema.org', '@type': 'WebPage', name: S.sourcesTitle, url: `${SITE_URL}${PAGES.sources[lang]}`, inLanguage: lang, description: S.sourcesDescription, dateModified: CHECKED };
  const date = new Date(CHECKED).toLocaleDateString(lang === 'th' ? 'th-TH' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const table = (listed) => `
      <div class="table-scroll"><table class="sources">
        <thead><tr><th scope="col">${esc(S.sourcesCols.brand)}</th><th scope="col">${esc(S.sourcesCols.status)}</th><th scope="col">${esc(S.sourcesCols.why)}</th></tr></thead>
        <tbody>${SOURCE_NOTES.filter((n) => n.listed === listed)
          .map((n) => `
          <tr><th scope="row">${esc(n.brand)}${n.site ? `<span class="site">${esc(n.site)}</span>` : ''}</th>
            <td><span class="src-status src-status-${n.status}">${esc(S.sourcesStatus[n.status])}</span></td>
            <td>${esc(n[lang])}</td></tr>`)
          .join('')}
        </tbody>
      </table></div>`;
  return `${head(lang, 'sources', { title: `${S.sourcesTitle} · Mee Mai`, description: S.sourcesDescription, jsonLd })}
  <body data-lang="${lang}">${header(lang, 'sources')}
    <main class="wrap prose prose-wide">
      <h1>${esc(S.sourcesTitle)}</h1>
      ${S.sourcesIntro}
      <h2>${esc(S.sourcesListed)}</h2>${table(true)}
      <h2>${esc(S.sourcesNotListed)}</h2>${table(false)}
      <p class="note">${esc(t(lang, 'sourcesChecked', { date }))}</p>
      <p><a href="${root}${PAGES.home[lang]}">${esc(S.back)}</a></p>
    </main>
${footer(lang, 'sources')}
  </body>
</html>
`;
}

function schedulePage(lang) {
  const S = STRINGS[lang];
  const root = rootOf(PAGES.schedule[lang]);
  const jsonLd = { '@context': 'https://schema.org', '@type': 'WebPage', name: S.schedTitle, url: `${SITE_URL}${PAGES.schedule[lang]}`, inLanguage: lang, description: S.schedDescription };
  return `${head(lang, 'schedule', { title: `${S.schedTitle} · Mee Mai`, description: S.schedDescription, jsonLd })}
  <body data-lang="${lang}">${header(lang, 'schedule')}
    <main class="wrap prose prose-wide">
      <h1>${esc(S.schedTitle)}</h1>
      <p class="lede">${esc(S.schedLede)}</p>
      <dl class="sched-now">
        <div><dt>${esc(S.schedLast)}</dt><dd id="sched-last">…</dd><dd class="note warn" id="sched-warn" data-text="${esc(S.schedMissing)}" hidden></dd></div>
        <div><dt>${esc(S.schedNext)}</dt><dd id="sched-next">…</dd><dd class="note">${esc(S.schedNextNote)}</dd></div>
      </dl>
      <h2>${esc(S.schedWeekTitle)}</h2>
      <div class="table-scroll"><table class="sources sched">
        <thead><tr><th scope="col">${esc(S.schedCols.when)}</th><th scope="col">${esc(S.schedCols.what)}</th><th scope="col">${esc(S.schedCols.takes)}</th></tr></thead>
        <tbody>${S.schedRows.map(([when, what, takes]) => `
          <tr><th scope="row">${esc(when)}</th><td>${what}</td><td class="takes">${esc(takes)}</td></tr>`).join('')}
        </tbody>
      </table></div>
      <h2>${esc(S.schedOtherTitle)}</h2>
      ${S.schedOther}
      <h2>${esc(S.schedWhyTitle)}</h2>
      ${S.schedWhy}
      <h2>${esc(S.schedFailTitle)}</h2>
      ${S.schedFail}
      <p><a href="${root}${PAGES.sources[lang]}">${esc(S.sourcesLink)} →</a></p>
      <p><a href="${root}${PAGES.home[lang]}">${esc(S.back)}</a></p>
    </main>
${footer(lang, 'schedule')}
    <script type="module" src="${root}schedule.js"></script>
  </body>
</html>
`;
}

function listPage(lang) {
  const S = STRINGS[lang];
  const root = rootOf(PAGES.list[lang]);
  const jsonLd = { '@context': 'https://schema.org', '@type': 'WebPage', name: S.listTitle, url: `${SITE_URL}${PAGES.list[lang]}`, inLanguage: lang };
  return `${head(lang, 'list', { title: `${S.listTitle} · Mee Mai`, description: S.listDescription, jsonLd })}
  <body data-lang="${lang}">${header(lang, 'list')}
    <main class="wrap shop-list">
      <h1>${esc(S.listTitle)}</h1>
      <p class="lede edit-only">${esc(S.listLede)}</p>
      <p class="staff-hint">${esc(S.listStaffHint)}</p>
      <div class="list-tools" id="list-tools" hidden>
        <p class="list-summary" id="list-summary"></p>
        <div class="list-buttons">
          <button type="button" class="primary-btn" id="list-staff" aria-pressed="false">${esc(S.listStaff)}</button>
          <button type="button" class="link edit-only" id="list-clear-got" hidden>${esc(S.listClearGot)}</button>
          <button type="button" class="link edit-only" id="list-clear">${esc(S.listClear)}</button>
        </div>
      </div>
      <div class="list-empty" id="list-empty">
        <p>${esc(S.listEmpty)}</p>
        <p><a class="primary-link" href="${root}${PAGES.home[lang]}">${esc(S.listBrowse)}</a></p>
      </div>
      <div id="list"></div>
      <p class="note edit-only">${esc(S.listNote)}</p>
    </main>
${footer(lang, 'list')}
    <script type="module" src="${root}shopping.js"></script>
  </body>
</html>
`;
}

function settingsPage(lang) {
  const S = STRINGS[lang];
  const root = rootOf(PAGES.settings[lang]);
  const jsonLd = { '@context': 'https://schema.org', '@type': 'WebPage', name: S.prefsTitle, url: `${SITE_URL}${PAGES.settings[lang]}`, inLanguage: lang };
  const radios = (name, options) =>
    `<div class="seg" role="radiogroup">${options
      .map(([v, label]) => `<label class="seg-opt"><input type="radio" name="${name}" value="${v}" /><span>${esc(label)}</span></label>`)
      .join('')}</div>`;
  return `${head(lang, 'settings', { title: `${S.prefsTitle} · Mee Mai`, description: S.prefsLede, jsonLd })}
  <body data-lang="${lang}">${header(lang, 'settings')}
    <main class="wrap prefs">
      <h1>${esc(S.prefsTitle)}</h1>
      <p class="lede">${esc(S.prefsLede)}</p>

      <section aria-labelledby="defaults-title">
        <h2 id="defaults-title">${esc(S.prefsDefaultsTitle)}</h2>
        <p class="hint">${esc(S.prefsDefaultsHint)}</p>
        <div class="pref-row"><span class="pref-label">${esc(S.shoppingFor)}</span>
          ${radios('gender', [['men', S.gender.men], ['women', S.gender.women], ['all', S.gender.all]])}</div>
        <div class="controls">
          ${menu(S, 'seller', 'pref-')}
          ${menu(S, 'tier', 'pref-')}
          ${menu(S, 'max', 'pref-')}
          ${menu(S, 'sort', 'pref-')}
        </div>
        <div class="toggles">
          <label class="check"><input type="checkbox" id="pref-onlyMine" /> ${esc(S.onlyMine)}</label>
          <label class="check"><input type="checkbox" id="pref-deals" /> ${esc(S.onSale)}</label>
        </div>
      </section>

      <section aria-labelledby="sizes-title">
        <h2 id="sizes-title">${esc(S.sizesTitle)}</h2>
        <p class="hint">${esc(S.sizesHint)}</p>
        <table id="sizes-table" class="sizes-table"><tbody><tr><td>${esc(S.loading)}</td></tr></tbody></table>
      </section>

      <section aria-labelledby="look-title">
        <h2 id="look-title">${esc(S.appearance)}</h2>
        <div class="pref-row"><span class="pref-label">${esc(S.theme)}</span>
          ${radios('theme', [['system', S.themes.system], ['light', S.themes.light], ['dark', S.themes.dark]])}</div>
        <div class="pref-row"><span class="pref-label">${esc(S.language)}</span>
          ${radios('lang', [['en', 'English'], ['th', 'ไทย']])}</div>
      </section>

      <p class="pref-actions">
        <a class="primary-link" href="${root}${PAGES.home[lang]}">${esc(S.prefsDone)}</a>
        <button type="button" class="link danger" id="prefs-reset">${esc(S.prefsReset)}</button>
        <span class="saved" id="saved" role="status" aria-live="polite"></span>
      </p>
    </main>
${footer(lang, 'settings')}
    <script type="module" src="${root}settings.js"></script>
  </body>
</html>
`;
}

function sitemap() {
  // When each page last changed: the product list and the schedule change
  // with every update, the Sources page when its notes were last checked.
  // About has no date (it changes only with the site's code).
  const LASTMOD = { home: data.updatedAt.slice(0, 10), schedule: data.updatedAt.slice(0, 10), sources: CHECKED };
  // The shopping list and Preferences pages have nothing for search engines.
  const urls = Object.entries(PAGES).filter(([page]) => page !== 'settings' && page !== 'list').flatMap(([page, paths]) =>
    Object.values(paths).map(
      (p) => `  <url>
    <loc>${SITE_URL}${p}</loc>${LASTMOD[page] ? `
    <lastmod>${LASTMOD[page]}</lastmod>` : ''}
${Object.entries(paths)
  .map(([l, q]) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${SITE_URL}${q}"/>`)
  .join('\n')}
    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE_URL}${paths.th}"/>
  </url>`,
    ),
  );
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`;
}

await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });
for (const f of ['app.js', 'common.js', 'i18n.js', 'prefs.js', 'list.js', 'render.js', 'schedule.js', 'shopping.js', 'settings.js', 'style.css']) await cp(new URL(f, site), new URL(f, dist));
await cp(new URL('data/', site), new URL('data/', dist), { recursive: true });
// Files served as they are at the site's root, such as Google Search
// Console's ownership check (google<code>.html).
await cp(new URL('static/', site), dist, { recursive: true });

for (const lang of Object.keys(STRINGS)) {
  for (const [page, render] of Object.entries({ home: homePage, about: aboutPage, sources: sourcesPage, schedule: schedulePage, list: listPage, settings: settingsPage })) {
    const dir = new URL(PAGES[page][lang], dist);
    await mkdir(dir, { recursive: true });
    await writeFile(new URL('index.html', dir), render(lang));
  }
}
// Forwarding pages for the old Thai addresses (see OLD_TH).
for (const [page, old] of Object.entries(OLD_TH)) {
  const to = `${SITE_URL}${PAGES[page].th}`;
  const rel = `${rootOf(old)}${PAGES[page].th}`; // works on any address the site is served from
  const dir = new URL(old, dist);
  await mkdir(dir, { recursive: true });
  await writeFile(
    new URL('index.html', dir),
    `<!doctype html>
<html lang="th">
  <head>
    <meta charset="utf-8" />
    <title>Mee Mai</title>
    <meta name="robots" content="noindex" />
    <link rel="canonical" href="${to}" />
    <meta http-equiv="refresh" content="0; url=${rel}" />
    <script>location.replace(${JSON.stringify(rel)} + location.search + location.hash)</script>
  </head>
  <body><p>ย้ายไปที่ <a href="${rel}">${to}</a></p></body>
</html>
`,
  );
}
await writeFile(new URL('sitemap.xml', dist), sitemap());
await writeFile(new URL('robots.txt', dist), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}sitemap.xml\n`);

console.log(`Built dist/ for ${SITE_URL}${BEACON ? ' with analytics' : ' (no analytics token)'}`);
