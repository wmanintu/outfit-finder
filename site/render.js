// Markup shared by the build (pre-rendered HTML for search engines and a fast
// first view) and by app.js in the browser.
import { t } from './i18n.js';
import { HEART_SVG } from './list.js';

// Photos at the size they are shown. Shopify's and UNIQLO's image servers
// resize on request (?width=), which cuts a card photo from ~330 KB to
// ~30-50 KB. Other stores' photos are used as they are.
const RESIZES = /^https:\/\/(cdn\.shopify\.com|image\.uniqlo\.com)\//;
export function sized(url, width) {
  if (!RESIZES.test(url)) return url;
  const u = new URL(url);
  u.searchParams.set('width', width);
  return u.href;
}
// src and srcset for an <img>: a phone card is about half the screen wide, a
// desktop card about 230 px; the browser picks the size for the screen.
export function imgAttrs(url, sizes) {
  if (!RESIZES.test(url)) return `src="${esc(url)}"`;
  return `src="${esc(sized(url, 480))}" srcset="${esc(sized(url, 320))} 320w, ${esc(sized(url, 480))} 480w, ${esc(sized(url, 800))} 800w" sizes="${sizes}"`;
}

export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export const baht = (n) => '฿' + Math.round(n).toLocaleString('en-US');

export const LETTER_SIZES = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '2XL', '3XL', '4XL', 'F', 'FREE'];

// Which size a piece is bought in. Pieces not listed (bags, belts...) have no size filter.
export const AREAS = {
  tops: ['Shirts', 'T-shirts', 'Polos', 'Knitwear', 'Hoodies & sweats', 'Jackets & coats', 'Blouses', 'Tops', 'Dresses', 'Pyjamas'],
  bottoms: ['Pants', 'Jeans', 'Shorts', 'Skirts'],
  // Bottoms sold by waist (Uniqlo jeans in inches, smart pants in cm).
  waist: [],
  shoes: ['Sneakers', 'Shoes'],
};

// Waist sizes in inches: "32inch" -> 32, "82cm" -> 32.3.
export const waistIn = (s) => {
  const m = /^(\d+(?:\.\d+)?)\s*(inch|in|cm)$/i.exec(s);
  return m ? (m[2].toLowerCase() === 'cm' ? m[1] / 2.54 : Number(m[1])) : null;
};

export const areaOf = (item) => {
  const area = Object.keys(AREAS).find((a) => AREAS[a].includes(item.type));
  return area === 'bottoms' && item.sizes.some((s) => waistIn(s) !== null) ? 'waist' : area;
};

// Does an item size match a saved size? Waists match across inch and cm.
export const sameSize = (s, mine, area) =>
  area === 'waist' ? waistIn(s) !== null && Math.abs(waistIn(s) - Number(mine)) < 0.6 : s === mine;

export const nameOf = (item, lang) => (lang === 'th' && item.nameTh) || item.name;
export const urlOf = (item, lang) => (lang === 'th' && item.urlTh) || item.url;

// Who sells the item: the brand's own store, or a third-party retailer.
let stores = {};
export const setStores = (s) => (stores = s ?? {});
// Verified check by the brand name: read from the brand's own website.
// Anything else gets a short "via Central Online" line instead.
// Verified only when the build checked the item came from the brand's own website.
const isVerified = (item) => item.seller?.verified === true && stores[item.store]?.official === true;
const sellerVars = (item) => ({
  store: stores[item.store]?.name ?? '',
  brand: item.brand,
  seller: item.seller?.name || '',
});
export const CHECK_SVG =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22.25 12c0-1.43-.88-2.67-2.19-3.34.46-1.39.2-2.9-.81-3.91s-2.52-1.27-3.91-.81c-.66-1.31-1.91-2.19-3.34-2.19s-2.67.88-3.33 2.19c-1.4-.46-2.91-.2-3.92.81s-1.26 2.52-.8 3.91C2.63 9.33 1.75 10.57 1.75 12s.88 2.67 2.19 3.34c-.46 1.39-.2 2.9.81 3.91s2.52 1.26 3.91.81c.67 1.31 1.91 2.19 3.34 2.19s2.68-.88 3.34-2.19c1.39.46 2.9.2 3.91-.81s1.27-2.52.81-3.91c1.31-.67 2.19-1.91 2.19-3.34z"/><path class="tick" d="M10.5 16.2 6.8 12.5l1.4-1.4 2.3 2.3 5.3-5.3 1.4 1.4z"/></svg>';
export function verifiedBadge(item, lang) {
  if (!isVerified(item)) return '';
  const hint = t(lang, 'sold.siteHint', sellerVars(item));
  return `<span class="verified" title="${esc(hint)}" role="img" aria-label="${esc(hint)}">${CHECK_SVG}</span>`;
}
export function sourceLine(item, lang) {
  if (isVerified(item) || !stores[item.store]) return '';
  const vars = sellerVars(item);
  const hint = t(lang, vars.seller ? 'sold.viaHint' : 'sold.viaHintNoSeller', vars);
  return `<p class="src" title="${esc(hint)}">${esc(t(lang, 'sold.via', vars))}</p>`;
}

// The heart button sits outside the link (a button inside a link is invalid).
export const saveButton = (item, lang, saved) =>
  `<button type="button" class="save" data-id="${esc(item.id)}" aria-pressed="${saved ? 'true' : 'false'}" aria-label="${esc(t(lang, saved ? 'listSaved' : 'listSave'))}" title="${esc(t(lang, saved ? 'listSaved' : 'listSave'))}">${HEART_SVG}</button>`;

// "3 colours", with the store's colour names on hover (and read out by
// screen readers). Only stores that list all colours on one product (UNIQLO,
// BENLAI, JASPAL, GREYHOUND) have more than one; elsewhere each colour is its
// own card.
const colourName = (c) => (c === c.toUpperCase() ? c.toLowerCase().replace(/(^|[\s/-])\p{L}/gu, (m) => m.toUpperCase()) : c);
function coloursLine(item, lang) {
  if (item.colors.length < 2) return '';
  const names = item.colors.map(colourName).join(', ');
  return `<p class="colors" title="${esc(names)}">${esc(t(lang, 'colours', { n: item.colors.length }))}<span class="sr-only">: ${esc(names)}</span></p>`;
}

export function cardHTML(item, lang, mine = '', gender = 'all', saved = false) {
  const image = (gender === 'women' && item.imageWomen) || item.image;
  const sale = item.price < item.fullPrice;
  const pct = Math.round((1 - item.price / item.fullPrice) * 100);
  const area = areaOf(item);
  const sizes = item.sizes.length
    ? `<p class="sizes" aria-label="${esc(t(lang, 'sizesInStock'))}">${item.sizes
        .map((s) => `<span${mine && sameSize(s, mine, area) ? ' class="mine"' : ''}>${esc(s)}</span>`)
        .join('')}</p>`
    : '';
  return `<li class="card"><a href="${esc(urlOf(item, lang))}" target="_blank" rel="noopener">
      <div class="img">
        ${image ? `<img ${imgAttrs(image, '(max-width: 560px) 48vw, 240px')} alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : ''}
        ${sale ? `<span class="badge sale">−${pct}%</span>` : ''}
        ${item.storeOnly ? `<span class="badge store">${esc(t(lang, 'storeOnly'))}</span>` : ''}
      </div>
      <div class="info">
        <p class="by">${esc(item.brand)}${verifiedBadge(item, lang)}${item.gender === 'unisex' ? ` · <span class="unisex">${esc(t(lang, 'unisex'))}</span>` : ''}</p>
        <h2>${esc(nameOf(item, lang))}</h2>
        <p class="price">${baht(item.price)}${sale ? ` <s>${baht(item.fullPrice)}</s>` : ''}</p>
        ${sizes}
        ${coloursLine(item, lang)}
        ${sourceLine(item, lang)}
      </div>
    </a>${saveButton(item, lang, saved)}</li>`;
}
