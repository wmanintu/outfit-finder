# Mee Mai (มีไหม)

"Mee mai?" (มีไหม, "do you have it?") is what Thai shoppers ask staff. This
site answers it before you go.

A read-only list of men's and women's clothes, shoes, bags and wallets that you can buy
**right now** in Thailand. No accounts, no cart, no payments: each item links
to the brand's own Thai store.

Pick **Men**, **Women** or **All** (unisex items show in both), then
**Clothes** or **Accessories**. Clothes are sorted by occasion: **Work**,
**Casual**, **Formal & events**, **Sport**, **Beach & resort**, **Rainy
season**, **Cold-weather trips**, **Funerals** (plain black) and **Sleep &
lounge**. Accessories are **Shoes**, **Bags**, **Wallets** and **Belts**. The
occasions on top of the everyday ones come from `occasionsOf()` in
`src/categorize.mjs`. Sport and Shoes split further by
sport: Running, Training & gym, Yoga, Football, Basketball, Tennis & badminton,
Golf, Swimming, Cycling, Hiking & outdoor. Then narrow down to a piece: Shirts,
Pants, Knitwear, Dresses and so on. You can also filter by budget, brand, price
and sale items.

**Budget:** each brand has a tier in `src/brands.mjs`: ฿ Budget (most clothes
under about ฿1,000), ฿฿ Mid-range (about ฿1,000–3,000) or ฿฿฿ Premium. This is a
hand-set rough guide, not data from the stores.

| Tier | Brands |
| ---- | ------ |
| ฿ Budget | UNIQLO, GIORDANO, MC JEANS, ARROW, BAOJI |
| ฿฿ Mid-range | MUJI, LEVI'S, G2000, SKECHERS, ANELLO, NIKE, ADIDAS, UNDER ARMOUR, ASICS |
| ฿฿฿ Premium | LACOSTE, POLO RALPH LAUREN, TOMMY HILFIGER, COACH, ECCO |

**My sizes:** every brand sizes differently, so you save a size per brand for
tops, bottoms, waist and shoes. The waist setting matches both inch sizes
(jeans) and cm sizes (smart pants). With *Only my sizes* on, the list shows only
items in stock in your size. Sizes and filters are saved in the browser
(localStorage), with no account; another browser or device starts fresh.

**Thai and English:** Thai is the main language, at `/`, with Thai product
names from the stores; English is at `/en/`. The language link in the header
switches and is remembered (the browser's language is not guessed from, so
search engines see the Thai pages). Old `/th/...` addresses forward to the
same page at its new address. The footer credits the data sources and tools
and links to the About page (`/about/`, `/en/about/`) with the mission
statement.

**Light and dark:** the site follows the system setting; the sun/moon button
in the header switches theme and remembers the choice in the browser.

## How "available" is decided

`npm run update` asks each store for its men's and women's ranges and keeps only items
that can be bought now:

| Brand  | Source | Stock check |
| ------ | ------ | ----------- |
| UNIQLO | uniqlo.com/th: the JSON API the Uniqlo website itself uses (not a published API) | Per size, online. "Coming soon" items are skipped. Items Uniqlo sells only in its stores are shown with an *In stores only* badge (their store stock is not checked). |
| Levi's, Skechers, BENLAI, GREYHOUND, JASPAL | levi.co.th, skechers.co.th, benlai.co.th, greyhound.co.th, jaspal.com, the brands' own Shopify stores: their public product list (`/products.json`, allowed by robots.txt), read one page of 250 products every 10 seconds under an honest user agent. Their own type labels (or, for JASPAL, the product name) decide the category (`src/sources/words.mjs`); kids' items, underwear, socks, home goods and other brands a store resells are left out. | Per size, online. |
| Beverly Hills Polo Club | bhpcthailand.com, the brand's own Thai store (no robots.txt): the Men, Women and Accessories listings, then each product page's search-engine data (schema.org JSON-LD: price, in stock) and breadcrumb for its category, one page every 3 seconds. Names are Thai only. | Per product (sizes are only shown through a form on the page). |
| COS | th.cos.com, the brand's own Thai store (Magento): the category pages (Women/Men, Clothing/Accessories), then each product's page for its stock per size, 5 seconds apart under an honest user agent, as robots.txt allows. ~500 pages take ~45 min, so it runs in the weekly slow-stores workflow and other runs reuse its last result. | Per size, online. |
| Charles & Keith | charleskeith.co.th, the brand's own store: product pages listed in its sitemap, reading the product data each page publishes for search engines (schema.org JSON-LD). Its robots.txt asks for 10 seconds between pages and disallows the category grids, so a full read (~1,500 pages) takes ~4.5 h and runs in the weekly slow-stores workflow (`.github/workflows/slow-stores.yml`); other runs reuse its last result from the Actions cache. | Per product (in stock in at least one size or colour). Stock per size is not read. |
| All other brands | central.co.th (Central Online, where these brands sell officially): product data read out of the category pages (scraping) | Per size, online. A category page shows only its first 20 products, so every category of the brand is read (Men → Clothing → Polos…); large categories are only partly covered. |

The list is rebuilt from scratch every run, so anything sold out or no
longer sold disappears at the next refresh. If one brand fails to load (site
change, block), the list is published without it and the page names the
missing brand. The same happens to a brand whose last read is more than 10
days old (`MAX_AGE_DAYS` in `scripts/classify.mjs`): the slow stores' weekly
read is reused from the Actions cache, so a failed week would otherwise leave
old stock up. If most brands fail, nothing is published and the last good
list stays up; the page says *may be out of date* when the list is over 9 days
old.

H&M: its Thai web store (hm.com/th_th) is offline and H&M is not on Central
Online, so it has no source yet.

## How products are sorted

Products are sorted by their **store category**, not one by one.
`src/category-map.mjs` maps each store category (for example Central's
"Men Clothing / Men Shirts / Men Formal Shirts") to an outfit or accessory, a
piece and, for sport shoes, a sport. About 120 categories cover all 4,000+
products, and each is decided once. The product name only adjusts the result:
pyjamas go to Sleep & lounge, graphic or denim pieces leave Work, named sports
(running, golf...) go to Sport, a clear name decides the piece ("Track Pants"
filed under chinos are still pants), and the brand's own name is ignored
("POLO RALPH LAUREN" is not a polo).

`npm run classify` writes two reports to `data/`:

- `unmapped.md`: store categories not in the map yet, with example
  products. They are sorted by the name rules meanwhile. Add each to the map
  once. The GitHub Actions run shows the same list in its summary.
- `changes.md`: what moved since the last run, grouped as
  "from → to" with examples, so a rule change is checked as a few groups
  instead of thousands of products.

Single products the rules get wrong go in `PRODUCT_FIXES` in the same file.

## Run it on your computer

Needs [Node.js](https://nodejs.org) 20 or newer. No packages to install.

```bash
npm run update   # fetch + classify (about 4 minutes)
npm run fetch    # download stock into data/raw/ (all brands, or: npm run fetch -- muji nike)
npm run classify # sort data/raw/ into site/data/items.json (under a second, no network)
npm run dev      # build into dist/ and open http://localhost:5180
```

`npm run build` alone writes the finished site to `dist/`.

## Search engines (SEO)

Each page has its own title and description per language, canonical and
`hreflang` links between the Thai and English versions (Thai is `x-default`), Open Graph tags,
structured data (schema.org `WebSite`, `ItemList`, `AboutPage`), and the
first 60 products pre-rendered in the HTML so search engines see real
products. `sitemap.xml` and `robots.txt` are generated too, and
`npm run check` (run before every publish) fails the build if a sitemap
address is missing, not canonical, marked noindex or not linked to its other
language.

Set the repository variable `SITE_URL` if the site lives anywhere other than
`https://wmanintu.github.io/outfit-finder/`.

**Google Search Console:** add a *URL prefix* property for the site's address,
choose the *HTML tag* check, and put the code from its `content="..."` into the
repository variable `GOOGLE_SITE_VERIFICATION`. The next publish adds the tag to
the home page; then press *Verify* and submit `sitemap.xml` under *Sitemaps*. (A `robots.txt` under `/outfit-finder/` is ignored by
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
   once a week (Monday 01:00 Bangkok time), and can be run by hand from the **Actions** tab. It fetches
   the products, builds `dist/` and publishes it.
