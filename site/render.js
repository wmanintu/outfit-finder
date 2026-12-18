// Markup shared by the build (pre-rendered HTML for search engines and a fast
// first view) and by app.js in the browser.
import { t } from './i18n.js';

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

export function cardHTML(item, lang, mine = '', gender = 'all') {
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
        ${image ? `<img src="${esc(image)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : ''}
        ${sale ? `<span class="badge sale">−${pct}%</span>` : ''}
        ${item.storeOnly ? `<span class="badge store">${esc(t(lang, 'storeOnly'))}</span>` : ''}
      </div>
      <div class="info">
        <p class="by">${esc(item.brand)}${item.gender === 'unisex' ? ` · <span class="unisex">${esc(t(lang, 'unisex'))}</span>` : ''}</p>
        <h2>${esc(nameOf(item, lang))}</h2>
        <p class="price">${baht(item.price)}${sale ? ` <s>${baht(item.fullPrice)}</s>` : ''}</p>
        ${sizes}
        ${item.colors.length > 1 ? `<p class="colors">${esc(t(lang, 'colours', { n: item.colors.length }))}</p>` : ''}
      </div>
    </a></li>`;
}
