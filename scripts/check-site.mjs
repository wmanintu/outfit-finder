// Checks the built site (dist/) the way a search engine reads it, so a
// mistake fails the build instead of quietly dropping pages from Google:
// - every sitemap address is a built page, in the language it claims, whose
//   canonical link is that same address, and which is not marked noindex
// - each page's language versions point at each other (hreflang), both in
//   the sitemap and in the page, with an x-default
// - no indexable page is left out of the sitemap
// - robots.txt names the sitemap
// Run after the build: npm run check
import { readFile, readdir } from 'node:fs/promises';

const dist = new URL('../dist/', import.meta.url);
const errors = [];
const fail = (msg) => errors.push(msg);

const xml = await readFile(new URL('sitemap.xml', dist), 'utf8');
if (!xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')) fail('sitemap.xml: missing XML declaration');
if (/&(?!amp;|lt;|gt;|quot;|apos;)/.test(xml)) fail('sitemap.xml: unescaped "&"');
const entries = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, body]) => ({
  loc: /<loc>([^<]+)<\/loc>/.exec(body)?.[1],
  alts: Object.fromEntries([...body.matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => [m[1], m[2]])),
}));
if (!entries.length) fail('sitemap.xml: no addresses');
const base = entries[0]?.loc?.replace(/\/$/, '') + '/';
const site = new URL(base).pathname === '/' ? base : base; // the home page's address is the site's root
const locs = new Set(entries.map((e) => e.loc));

const pathOf = (url) => {
  if (!url.startsWith(site)) return null;
  return url.slice(site.length);
};
async function page(url) {
  const p = pathOf(url);
  if (p === null) return null;
  try {
    return await readFile(new URL(`${p}index.html`, dist), 'utf8');
  } catch {
    return null;
  }
}
const attr = (html, re) => re.exec(html)?.[1];

for (const { loc, alts } of entries) {
  const html = await page(loc);
  if (!html) {
    fail(`${loc}: in the sitemap but not built`);
    continue;
  }
  if (/<meta name="robots" content="noindex"/.test(html)) fail(`${loc}: in the sitemap but marked noindex`);
  const canonical = attr(html, /<link rel="canonical" href="([^"]+)"/);
  if (canonical !== loc) fail(`${loc}: canonical link is ${canonical}`);
  const lang = attr(html, /<html lang="([^"]+)"/);
  if (alts[lang] !== loc) fail(`${loc}: page language "${lang}" but the sitemap lists ${alts[lang]} for it`);
  if (!alts['x-default']) fail(`${loc}: no x-default in the sitemap`);
  for (const [l, href] of Object.entries(alts)) {
    if (!locs.has(href)) fail(`${loc}: hreflang ${l} points at ${href}, which is not in the sitemap`);
    const back = entries.find((e) => e.loc === href);
    if (back && l !== 'x-default' && back.alts[lang] !== loc) fail(`${href} does not point back at ${loc} (hreflang ${lang})`);
    if (!new RegExp(`<link rel="alternate" hreflang="${l}" href="${href.replace(/[.?]/g, '\\$&')}"`).test(html))
      fail(`${loc}: the page itself lacks hreflang ${l} → ${href}`);
  }
}

// Every page search engines may index is in the sitemap.
async function* pages(dir = dist, prefix = '') {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    if (e.isDirectory()) yield* pages(new URL(`${e.name}/`, dir), `${prefix}${e.name}/`);
    else if (e.name === 'index.html') yield prefix;
  }
}
for await (const p of pages()) {
  const html = await readFile(new URL(`${p}index.html`, dist), 'utf8');
  if (/<meta name="robots" content="noindex"/.test(html)) continue;
  if (!locs.has(site + p)) fail(`${site + p}: indexable but not in the sitemap`);
}

const robots = await readFile(new URL('robots.txt', dist), 'utf8');
if (!robots.includes(`Sitemap: ${site}sitemap.xml`)) fail('robots.txt: does not name the sitemap');

if (errors.length) {
  console.error(`Site check failed:\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log(`Site check: ${entries.length} sitemap addresses, all built, canonical, indexable and linked in both languages.`);
