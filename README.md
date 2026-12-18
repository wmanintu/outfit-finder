# Outfit Finder

A read-only list of men's and women's clothes, shoes, bags and wallets that you can buy
**right now** in Thailand. No accounts, no cart, no payments: each item links
to the brand's own Thai store.

Pick **Men**, **Women** or **All** (unisex items show in both), then an outfit:
**Work**, **Weekend**, **Sleep & lounge**, **Shoes**, **Bags** or **Wallets**.
Then narrow down to a piece: Shirts, Pants, Knitwear, Dresses and so on. You
can also filter by brand, price and sale items.

**My sizes:** every brand sizes differently, so you save a size per brand for
tops, bottoms, waist and shoes. The waist setting matches both inch sizes
(jeans) and cm sizes (smart pants). With *Only my sizes* on, the list shows only
items in stock in your size. Sizes and filters are saved in the browser
(localStorage), with no account; another browser or device starts fresh.

**English and Thai:** the English site is at `/` and the Thai site at `/th/`,
with Thai product names from the stores. A Thai browser opens the Thai site on
the first visit; the language link in the header switches and is remembered.
The footer credits the data sources and tools and links to the About page
(`/about/`, `/th/about/`) with the mission statement.

**Light and dark:** the site follows the system setting; the sun/moon button
in the header switches theme and remembers the choice in the browser.

## How "available" is decided

`npm run update` asks each store for its men's and women's ranges and keeps only items
that can be bought now:

| Brand  | Source | Stock check |
| ------ | ------ | ----------- |
| UNIQLO | uniqlo.com/th: the JSON API the Uniqlo website itself uses (not a published API) | Per size, online. "Coming soon" items are skipped. Items Uniqlo sells only in its stores are shown with an *In stores only* badge (their store stock is not checked). |
| MUJI   | central.co.th, MUJI Thailand's official online store: product data read out of the listing pages (scraping) | Per size, online. |

The list is rebuilt from scratch every run, so anything sold out or no
longer sold disappears at the next refresh. If a brand fails to load (site
change, block), nothing is published and the last good list stays up; the
page says *may be out of date* when the list is over 36 hours old.

H&M: its Thai web store (hm.com/th_th) is offline and H&M is not on Central
Online, so it has no source yet.

## Run it on your computer

Needs [Node.js](https://nodejs.org) 20 or newer. No packages to install.

```bash
npm run update   # fetch products into site/data/items.json (about 2 minutes)
npm run dev      # build into dist/ and open http://localhost:5180
```

`npm run build` alone writes the finished site to `dist/`.

## Search engines (SEO)

Each page has its own title and description per language, canonical and
`hreflang` links between the English and Thai versions, Open Graph tags,
structured data (schema.org `WebSite`, `ItemList`, `AboutPage`), and the
first 60 products pre-rendered in the HTML so search engines see real
products. `sitemap.xml` and `robots.txt` are generated too.

Set the repository variable `SITE_URL` if the site lives anywhere other than
`https://wmanintu.github.io/outfit-finder/`. Then add the site in
[Google Search Console](https://search.google.com/search-console) and submit
`sitemap.xml`. (A `robots.txt` under `/outfit-finder/` is ignored by
crawlers; it only takes effect on a custom domain.)

## Visitors (analytics)

The published pages load [Cloudflare Web Analytics](https://www.cloudflare.com/web-analytics/)
(site `wmanintu.github.io` in the Cloudflare account; its token is set in
`scripts/build.mjs` and the workflow). It is free, uses no cookies and
stores no personal data, so no cookie banner is needed. It shows visits, page
views, countries, devices, browsers and where visitors came from. It cannot
tell you who a visitor is. Local builds don't count visits.

See the numbers in the Cloudflare dashboard: **Analytics & Logs → Web
Analytics → wmanintu.github.io**. Filter by path `/outfit-finder/` if other
sites on the same host get counted too. To use another site, set the
repository variable `CF_BEACON_TOKEN`.

## Put it online (free, GitHub Pages)

1. Create a GitHub repository and push this folder to its `main` branch.
2. **Settings → Pages → Build and deployment → Source:** choose **GitHub Actions**.
3. The workflow in `.github/workflows/update.yml` runs on every push and
   every 6 hours, and can be run by hand from the **Actions** tab. It fetches
   the products, builds `dist/` and publishes it.
