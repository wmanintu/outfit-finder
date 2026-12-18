// All page text in English and Thai. Used by the build (static HTML) and by
// app.js in the browser. Product names come from the stores in both languages.

export const LANGS = ['en', 'th'];

export const STRINGS = {
  en: {
    htmlLang: 'en',
    siteName: 'Outfit Finder',
    title: 'Outfit Finder · Clothes in stock in Thailand',
    description:
      "Men's and women's clothes in stock in Thailand for work, casual days, formal events, sport, the beach, the rainy season, cold-weather trips, funerals and sleep, plus shoes, bags and wallets, from budget to premium brands (UNIQLO, MUJI, Levi's, Nike, Lacoste and more) that you can buy in Thailand right now, with sizes in stock. Updated every week.",
    tagline: 'Clothes you can buy in Thailand right now.',
    otherLang: 'ภาษาไทย',
    themeDark: 'Switch to dark mode',
    themeLight: 'Switch to light mode',
    gender: { men: 'Men', women: 'Women', all: 'All' },
    shoppingFor: 'Shopping for',
    groups: {
      all: 'Everything',
      allOutfits: 'All clothes',
      allAccessories: 'All accessories',
      work: 'Work',
      weekend: 'Casual',
      formal: 'Formal & events',
      sport: 'Sport',
      beach: 'Beach & resort',
      rainy: 'Rainy season',
      travel: 'Cold-weather trips',
      funeral: 'Funerals',
      sleepwear: 'Sleep & lounge',
      shoes: 'Shoes',
      bags: 'Bags',
      wallets: 'Wallets',
      belts: 'Belts',
    },
    sections: { outfits: 'Clothes', accessories: 'Accessories' },
    sectionNav: 'Clothes or accessories',
    scrollLeft: 'Scroll left',
    scrollRight: 'Scroll right',
    sportNav: 'Sport',
    sports: {
      '': 'All sports',
      running: 'Running',
      training: 'Training & gym',
      yoga: 'Yoga & pilates',
      football: 'Football',
      basketball: 'Basketball',
      racket: 'Tennis & badminton',
      golf: 'Golf',
      swimming: 'Swimming',
      cycling: 'Cycling',
      outdoor: 'Hiking & outdoor',
    },
    budget: 'Budget',
    seller: 'Store',
    sellers: { all: 'Any store', official: 'Official websites', thirdParty: 'Third-party (Central)' },
    tiers: { all: 'Any budget', budget: '฿ Budget', mid: '฿฿ Mid-range', premium: '฿฿฿ Premium' },
    pieces: {
      '': 'All types',
      Wallets: 'Wallets',
      Sneakers: 'Sneakers',
      Shoes: 'Shoes',
      Backpacks: 'Backpacks',
      'Shoulder bags': 'Shoulder bags',
      Totes: 'Totes',
      'Other bags': 'Other bags',
      Swimwear: 'Swimwear',
      Pyjamas: 'Sleepwear',
      Belts: 'Belts',
      'Jackets & coats': 'Jackets & coats',
      Dresses: 'Dresses',
      Skirts: 'Skirts',
      Knitwear: 'Knitwear',
      'T-shirts': 'T-shirts',
      'Hoodies & sweats': 'Hoodies & sweats',
      Polos: 'Polos',
      Blouses: 'Blouses',
      Shirts: 'Shirts',
      Shorts: 'Shorts',
      Jeans: 'Jeans',
      Pants: 'Pants',
      Tops: 'Tops',
      Other: 'Other',
    },
    outfitNav: 'Occasion',
    pieceNav: 'Type',
    filters: 'Filters',
    search: 'Search',
    searchPlaceholder: 'Search: oxford, linen, black…',
    brands: 'Brands',
    allBrands: 'All brands',
    nBrands: '{n} brands',
    brandsHint: 'Pick one or more. With none picked, every brand is shown.',
    showAllBrands: 'Show all brands',
    setSizes: 'Set my sizes',
    mySizesN: 'My sizes ({n})',
    onlyMine: 'Only my sizes',
    upTo: 'Up to',
    anyPrice: 'Any price',
    sort: 'Sort',
    sortStore: "Store's order",
    sortAsc: 'Price: low to high',
    sortDesc: 'Price: high to low',
    sortDeal: 'Biggest discount',
    onSale: 'On sale only',
    count: '{n} items available',
    count1: '1 item available',
    showMore: 'Show more ({n} left)',
    empty: 'Nothing matches. Try another occasion, size, price or brand.',
    loading: 'Loading…',
    loadError: 'Could not load the product list. Try again later.',
    status: '{n} items in stock · checked {ago}',
    stale: 'may be out of date',
    missingBrands: 'not updated this time: {brands}',
    minsAgo: '{n} min ago',
    hoursAgo: '{n} hours ago',
    hourAgo: '1 hour ago',
    daysAgo: '{n} days ago',
    storeOnly: 'In stores only',
    unisex: 'Unisex',
    colours: '{n} colours',
    sold: {
      siteHint: "Verified: from {brand}'s official Thai website ({store}).",
      via: 'via {store}',
      viaHint: "From {store}, a third-party marketplace. Seller shown there: {seller}. Not {brand}'s official website.",
      viaHintNoSeller: "From {store}, a third-party marketplace. Not {brand}'s official website.",
    },
    brandsSource: "The check marks brands read from their own official website. The others come from Central Online, a third-party marketplace.",
    sizesInStock: 'Sizes in stock',
    sizesTitle: 'My sizes',
    sizesHint:
      'Every brand sizes differently, so set your size per brand. The list then shows only items in stock in your size. Saved in this browser only.',
    clearAll: 'Clear all',
    done: 'Done',
    notSet: 'Not set',
    areas: { tops: 'Tops', bottoms: 'Bottoms', waist: 'Waist', shoes: 'Shoes' },
    waistOption: '{in} in ({cm} cm)',
    footNote:
      "A read-only list: no accounts, cart or payments. Prices and stock come from each brand's Thai online store and are checked once a week, so an item may sell out before the next check: the store's page always has the latest stock. Not affiliated with any brand.",
    aboutLink: 'About & mission',
    prefsTitle: 'Preferences',
    prefsEdit: 'Edit defaults',
    prefsLede: 'Set the filters the list opens with, your sizes and how the site looks. Saved in this browser only.',
    prefsDefaultsTitle: 'Default filters',
    prefsDefaultsHint:
      'The list opens with these on every visit. Filters you change on the list last until you close the tab; "Reset filters" brings these back.',
    appearance: 'Appearance',
    theme: 'Theme',
    themes: { system: 'Same as device', light: 'Light', dark: 'Dark' },
    language: 'Language',
    prefsDone: '← Back to the list',
    prefsReset: 'Reset all preferences',
    prefsResetConfirm: 'Reset your default filters and sizes?',
    prefsSaved: 'Saved',
    resetFilters: 'Reset filters',
    feedback: 'Wrong category, a missing brand or an idea? Tell me:',
    feedbackTitle: 'Feedback',
    creditsTitle: 'Credits',
    credits: [
      'Product data: <a href="https://www.uniqlo.com/th/en/">UNIQLO Thailand</a> (the brand\'s own website), and every other brand from <a href="https://www.central.co.th/en/">Central Online</a>, a third-party marketplace. Items from a brand\'s official website carry a check mark.',
      'Built with <a href="https://nodejs.org">Node.js</a>, hosted on <a href="https://pages.github.com">GitHub Pages</a> and refreshed by <a href="https://github.com/features/actions">GitHub Actions</a>.',
      'Made with <a href="https://claude.com/claude-code">Claude Code</a>.',
    ],
    analyticsNote: 'Visits are counted anonymously with Cloudflare Web Analytics: no cookies, no personal data.',
    back: '← Back to the list',
    aboutTitle: 'About Outfit Finder',
    aboutDescription: 'Why Outfit Finder exists: show only clothes that are real, in stock and buyable in Thailand today.',
    about: `
      <h1>Why Outfit Finder exists</h1>
      <p class="lede">Clothes wear out. When a favourite shirt, your work trousers or your pyjamas need replacing,
      the hard part isn't paying. It's finding something that actually exists, is in stock in your size, and can be
      bought in Thailand today.</p>

      <h2>Our mission</h2>
      <p>Show only real, available clothes. Every item here is on sale in Thailand right now, in the sizes listed.
      When it sells out or is discontinued, it disappears from the list.</p>

      <h2>What it is, and isn't</h2>
      <ul>
        <li><strong>Read-only.</strong> No accounts, cart or payments. You buy on the brand's own website or in its stores.</li>
        <li><strong>Independent.</strong> Not affiliated with, or paid by, any brand. No affiliate links.</li>
        <li><strong>Private.</strong> Your sizes and filters stay in your own browser.</li>
      </ul>

      <h2>How it works</h2>
      <p>Once a week (Monday night, Bangkok time) the list is rebuilt from scratch from each brand's Thai online store: UNIQLO's own store,
      and Central Online for all other brands (MUJI, Levi's, Nike, Lacoste and more). Central Online is Central Group's
      marketplace. It shows a seller's name for each product, but does not confirm whether that seller is the brand
      itself, so we don't either. Only items read from a brand's own official website get the check mark next to the brand
      name (today: UNIQLO); everything else says <em>via Central Online</em> (hover to see the seller named there). Levi's and Skechers also have their own Thai
      websites, but those refuse automated readers, so they are read from Central Online. Only items that can be bought,
      in at least one size, are kept. Items that UNIQLO sells only in its shops are marked <em>In stores only</em>.</p>
      <p>Central Online shows 20 products per category page, so for those brands we read every category
      (polos, chinos, running shoes…) and take the first 20 of each. Large categories are only partly covered.</p>

      <h2>Occasions</h2>
      <p>Each item is sorted by the store's own category and its name. A piece can fit more than one occasion:
      a linen shirt works at the beach and as everyday casual wear.</p>
      <ul>
        <li><strong>Formal & events</strong>: suits, blazers, dress shirts and dressy pieces for weddings, ceremonies and dinners.</li>
        <li><strong>Beach & resort</strong>: linen, resort shirts, swimwear.</li>
        <li><strong>Rainy season</strong>: water-repellent jackets, light parkas and quick-dry trousers.</li>
        <li><strong>Cold-weather trips</strong>: down jackets, coats, fleece, wool and HEATTECH for trips abroad.</li>
        <li><strong>Funerals</strong>: plain black shirts, trousers, skirts, dresses and blazers.</li>
      </ul>
      <p>The sorting is automatic and sometimes wrong. If you spot a mistake, please tell us (see Feedback below).</p>

      <h2>Budget</h2>
      <p>Brands are grouped by their usual price in Thailand: <strong>฿ Budget</strong> (most clothes under about ฿1,000),
      <strong>฿฿ Mid-range</strong> (about ฿1,000–3,000) and <strong>฿฿฿ Premium</strong> (above about ฿3,000).
      This is our own rough guide, not something the brands say; use the price filter for an exact limit.</p>
      <p>Brand websites change without notice, so now and then a brand may be missing until the next weekly check. If a refresh
      fails, the previous list stays up and the page tells you when it was last checked.</p>`,
  },

  th: {
    htmlLang: 'th',
    siteName: 'Outfit Finder',
    title: 'Outfit Finder · เสื้อผ้าที่มีของจริงในไทย',
    description:
      'เสื้อผ้าผู้ชายและผู้หญิงที่มีของในไทย สำหรับใส่ทำงาน ใส่ลำลอง ออกงาน เล่นกีฬา ไปทะเล หน้าฝน เที่ยวเมืองหนาว ไปงานศพ และชุดนอน พร้อมรองเท้า กระเป๋า และกระเป๋าสตางค์ จากแบรนด์ราคาประหยัดถึงพรีเมียม (UNIQLO, MUJI, Levi\'s, Nike, Lacoste และอื่น ๆ) ที่ซื้อได้จริงในไทยตอนนี้ พร้อมไซซ์ที่มีสต็อก อัปเดตทุกสัปดาห์',
    tagline: 'เสื้อผ้าที่ซื้อได้จริงในไทย ตอนนี้',
    otherLang: 'English',
    themeDark: 'เปลี่ยนเป็นโหมดมืด',
    themeLight: 'เปลี่ยนเป็นโหมดสว่าง',
    gender: { men: 'ผู้ชาย', women: 'ผู้หญิง', all: 'ทั้งหมด' },
    shoppingFor: 'เลือกซื้อสำหรับ',
    groups: {
      all: 'ทั้งหมด',
      allOutfits: 'เสื้อผ้าทั้งหมด',
      allAccessories: 'แอคเซสซอรี่ทั้งหมด',
      work: 'ใส่ทำงาน',
      weekend: 'ลำลอง',
      formal: 'ออกงานและพิธีการ',
      sport: 'กีฬา',
      beach: 'ทะเลและรีสอร์ต',
      rainy: 'หน้าฝน',
      travel: 'เที่ยวเมืองหนาว',
      funeral: 'ไปงานศพ',
      sleepwear: 'ชุดนอนและอยู่บ้าน',
      shoes: 'รองเท้า',
      bags: 'กระเป๋า',
      wallets: 'กระเป๋าสตางค์',
      belts: 'เข็มขัด',
    },
    sections: { outfits: 'เสื้อผ้า', accessories: 'แอคเซสซอรี่' },
    sectionNav: 'เสื้อผ้าหรือแอคเซสซอรี่',
    scrollLeft: 'เลื่อนไปทางซ้าย',
    scrollRight: 'เลื่อนไปทางขวา',
    sportNav: 'กีฬา',
    sports: {
      '': 'ทุกกีฬา',
      running: 'วิ่ง',
      training: 'ออกกำลังกายและฟิตเนส',
      yoga: 'โยคะและพิลาทิส',
      football: 'ฟุตบอล',
      basketball: 'บาสเกตบอล',
      racket: 'เทนนิสและแบดมินตัน',
      golf: 'กอล์ฟ',
      swimming: 'ว่ายน้ำ',
      cycling: 'ปั่นจักรยาน',
      outdoor: 'เดินป่าและกลางแจ้ง',
    },
    budget: 'งบประมาณ',
    seller: 'ร้าน',
    sellers: { all: 'ทุกร้าน', official: 'เว็บไซต์ทางการ', thirdParty: 'บุคคลที่สาม (Central)' },
    tiers: { all: 'ทุกงบ', budget: '฿ ประหยัด', mid: '฿฿ ระดับกลาง', premium: '฿฿฿ พรีเมียม' },
    pieces: {
      '': 'ทุกประเภท',
      Wallets: 'กระเป๋าสตางค์',
      Sneakers: 'รองเท้าผ้าใบ',
      Shoes: 'รองเท้า',
      Backpacks: 'กระเป๋าเป้',
      'Shoulder bags': 'กระเป๋าสะพาย',
      Totes: 'กระเป๋าโท้ท',
      'Other bags': 'กระเป๋าอื่น ๆ',
      Swimwear: 'ชุดว่ายน้ำ',
      Pyjamas: 'ชุดนอน',
      Belts: 'เข็มขัด',
      'Jackets & coats': 'แจ็กเก็ตและโค้ต',
      Dresses: 'เดรส',
      Skirts: 'กระโปรง',
      Knitwear: 'เสื้อไหมพรม',
      'T-shirts': 'เสื้อยืด',
      'Hoodies & sweats': 'ฮู้ดและสเวต',
      Polos: 'เสื้อโปโล',
      Blouses: 'เสื้อเบลาส์',
      Shirts: 'เสื้อเชิ้ต',
      Shorts: 'กางเกงขาสั้น',
      Jeans: 'ยีนส์',
      Pants: 'กางเกงขายาว',
      Tops: 'เสื้อ',
      Other: 'อื่น ๆ',
    },
    outfitNav: 'โอกาส',
    pieceNav: 'ประเภท',
    filters: 'ตัวกรอง',
    search: 'ค้นหา',
    searchPlaceholder: 'ค้นหา: เชิ้ต, ลินิน, สีดำ…',
    brands: 'แบรนด์',
    allBrands: 'ทุกแบรนด์',
    nBrands: '{n} แบรนด์',
    brandsHint: 'เลือกได้หลายแบรนด์ ถ้าไม่เลือกจะแสดงทุกแบรนด์',
    showAllBrands: 'แสดงทุกแบรนด์',
    setSizes: 'ตั้งไซซ์ของฉัน',
    mySizesN: 'ไซซ์ของฉัน ({n})',
    onlyMine: 'เฉพาะไซซ์ของฉัน',
    upTo: 'ราคาไม่เกิน',
    anyPrice: 'ทุกราคา',
    sort: 'เรียงตาม',
    sortStore: 'ลำดับของร้าน',
    sortAsc: 'ราคาต่ำไปสูง',
    sortDesc: 'ราคาสูงไปต่ำ',
    sortDeal: 'ลดมากที่สุด',
    onSale: 'เฉพาะสินค้าลดราคา',
    count: 'มีสินค้า {n} รายการ',
    count1: 'มีสินค้า 1 รายการ',
    showMore: 'ดูเพิ่ม (เหลืออีก {n})',
    empty: 'ไม่พบสินค้า ลองเปลี่ยนโอกาส ไซซ์ ราคา หรือแบรนด์',
    loading: 'กำลังโหลด…',
    loadError: 'โหลดรายการสินค้าไม่ได้ ลองใหม่อีกครั้งภายหลัง',
    status: 'มีสต็อก {n} รายการ · ตรวจล่าสุด {ago}',
    stale: 'ข้อมูลอาจไม่เป็นปัจจุบัน',
    missingBrands: 'รอบนี้อัปเดตไม่ได้: {brands}',
    minsAgo: '{n} นาทีที่แล้ว',
    hoursAgo: '{n} ชั่วโมงที่แล้ว',
    hourAgo: '1 ชั่วโมงที่แล้ว',
    daysAgo: '{n} วันที่แล้ว',
    storeOnly: 'เฉพาะหน้าร้าน',
    unisex: 'ยูนิเซ็กซ์',
    colours: '{n} สี',
    sold: {
      siteHint: 'ยืนยันแล้ว: จากเว็บไซต์ทางการในไทยของ {brand} ({store})',
      via: 'ผ่าน {store}',
      viaHint: 'จาก {store} มาร์เก็ตเพลสของบุคคลที่สาม ผู้ขายที่ระบุไว้: {seller} ไม่ใช่เว็บไซต์ทางการของ {brand}',
      viaHintNoSeller: 'จาก {store} มาร์เก็ตเพลสของบุคคลที่สาม ไม่ใช่เว็บไซต์ทางการของ {brand}',
    },
    brandsSource: 'เครื่องหมายถูกคือแบรนด์ที่อ่านข้อมูลจากเว็บไซต์ทางการของแบรนด์เอง แบรนด์อื่นมาจาก Central Online ซึ่งเป็นมาร์เก็ตเพลสของบุคคลที่สาม',
    sizesInStock: 'ไซซ์ที่มีสต็อก',
    sizesTitle: 'ไซซ์ของฉัน',
    sizesHint:
      'แต่ละแบรนด์มีไซซ์ไม่เหมือนกัน จึงตั้งไซซ์แยกตามแบรนด์ได้ แล้วรายการจะแสดงเฉพาะสินค้าที่มีไซซ์ของคุณ บันทึกไว้ในเบราว์เซอร์นี้เท่านั้น',
    clearAll: 'ล้างทั้งหมด',
    done: 'เสร็จ',
    notSet: 'ไม่ระบุ',
    areas: { tops: 'เสื้อ', bottoms: 'กางเกง/กระโปรง', waist: 'รอบเอว', shoes: 'รองเท้า' },
    waistOption: '{in} นิ้ว ({cm} ซม.)',
    footNote:
      'รายการนี้ใช้ดูอย่างเดียว ไม่มีบัญชี ตะกร้า หรือการชำระเงิน ราคาและสต็อกมาจากร้านออนไลน์ในไทยของแต่ละแบรนด์ ตรวจสัปดาห์ละครั้ง สินค้าอาจหมดก่อนการตรวจครั้งถัดไป สต็อกล่าสุดดูได้ที่หน้าร้านของแบรนด์ ไม่มีส่วนเกี่ยวข้องกับแบรนด์ใด',
    aboutLink: 'เกี่ยวกับเราและพันธกิจ',
    prefsTitle: 'การตั้งค่า',
    prefsEdit: 'แก้ค่าเริ่มต้น',
    prefsLede: 'ตั้งตัวกรองที่ใช้ทุกครั้งที่เปิดรายการ ไซซ์ของคุณ และหน้าตาของเว็บไซต์ บันทึกไว้ในเบราว์เซอร์นี้เท่านั้น',
    prefsDefaultsTitle: 'ตัวกรองเริ่มต้น',
    prefsDefaultsHint:
      'รายการจะเปิดด้วยค่าเหล่านี้ทุกครั้ง ตัวกรองที่เปลี่ยนในหน้ารายการจะใช้จนกว่าจะปิดแท็บ กด "ล้างตัวกรอง" เพื่อกลับไปใช้ค่าเหล่านี้',
    appearance: 'การแสดงผล',
    theme: 'ธีม',
    themes: { system: 'ตามอุปกรณ์', light: 'สว่าง', dark: 'มืด' },
    language: 'ภาษา',
    prefsDone: '← กลับไปที่รายการ',
    prefsReset: 'ล้างการตั้งค่าทั้งหมด',
    prefsResetConfirm: 'ล้างตัวกรองเริ่มต้นและไซซ์ของคุณใช่ไหม?',
    prefsSaved: 'บันทึกแล้ว',
    resetFilters: 'ล้างตัวกรอง',
    feedback: 'หมวดหมู่ผิด อยากได้แบรนด์เพิ่ม หรือมีไอเดีย? บอกเราได้ที่',
    feedbackTitle: 'ติชม',
    creditsTitle: 'เครดิต',
    credits: [
      'ข้อมูลสินค้า: <a href="https://www.uniqlo.com/th/th/">UNIQLO ประเทศไทย</a> (เว็บไซต์ของแบรนด์เอง) และแบรนด์อื่นทั้งหมดจาก <a href="https://www.central.co.th/th/">Central Online</a> มาร์เก็ตเพลสของบุคคลที่สาม สินค้าจากเว็บไซต์ทางการของแบรนด์มีเครื่องหมายถูก',
      'สร้างด้วย <a href="https://nodejs.org">Node.js</a> โฮสต์บน <a href="https://pages.github.com">GitHub Pages</a> และอัปเดตด้วย <a href="https://github.com/features/actions">GitHub Actions</a>',
      'สร้างโดยใช้ <a href="https://claude.com/claude-code">Claude Code</a>',
    ],
    analyticsNote: 'นับจำนวนผู้เข้าชมแบบไม่ระบุตัวตนด้วย Cloudflare Web Analytics ไม่ใช้คุกกี้ ไม่เก็บข้อมูลส่วนบุคคล',
    back: '← กลับไปที่รายการ',
    aboutTitle: 'เกี่ยวกับ Outfit Finder',
    aboutDescription: 'ทำไมต้องมี Outfit Finder: แสดงเฉพาะเสื้อผ้าที่มีอยู่จริง มีสต็อก และซื้อได้ในไทยวันนี้',
    about: `
      <h1>ทำไมต้องมี Outfit Finder</h1>
      <p class="lede">เสื้อผ้าย่อมเก่าลงตามเวลา เมื่อเสื้อตัวโปรด กางเกงใส่ทำงาน หรือชุดนอนถึงเวลาต้องเปลี่ยน
      สิ่งที่ยากไม่ใช่การจ่ายเงิน แต่คือการหาของที่มีอยู่จริง มีไซซ์ของเรา และซื้อได้ในไทยวันนี้</p>

      <h2>พันธกิจของเรา</h2>
      <p>แสดงเฉพาะเสื้อผ้าที่มีอยู่จริงและซื้อได้ ทุกชิ้นในรายการนี้วางขายในไทยตอนนี้ ในไซซ์ที่ระบุ
      เมื่อสินค้าหมดหรือเลิกขาย สินค้านั้นจะหายไปจากรายการ</p>

      <h2>สิ่งที่เราเป็น และไม่ได้เป็น</h2>
      <ul>
        <li><strong>ดูอย่างเดียว</strong> ไม่มีบัญชี ตะกร้า หรือการชำระเงิน คุณซื้อผ่านเว็บไซต์หรือหน้าร้านของแบรนด์เอง</li>
        <li><strong>อิสระ</strong> ไม่มีส่วนเกี่ยวข้องและไม่ได้รับเงินจากแบรนด์ใด ไม่มีลิงก์ affiliate</li>
        <li><strong>เป็นส่วนตัว</strong> ไซซ์และตัวกรองของคุณเก็บอยู่ในเบราว์เซอร์ของคุณเท่านั้น</li>
      </ul>

      <h2>ทำงานอย่างไร</h2>
      <p>สัปดาห์ละครั้ง (คืนวันจันทร์ เวลาไทย) รายการจะสร้างใหม่ทั้งหมดจากร้านออนไลน์ในไทยของแต่ละแบรนด์ ได้แก่ร้านออนไลน์ของ UNIQLO
      และ Central Online สำหรับแบรนด์อื่นทั้งหมด (MUJI, Levi's, Nike, Lacoste และอื่น ๆ) Central Online เป็นมาร์เก็ตเพลสของ Central Group
      ซึ่งแสดงชื่อผู้ขายของสินค้าแต่ละชิ้น แต่ไม่ได้ยืนยันว่าผู้ขายนั้นคือแบรนด์เอง เราจึงไม่ยืนยันเช่นกัน
      เฉพาะสินค้าที่อ่านจากเว็บไซต์ทางการของแบรนด์เท่านั้นที่มีเครื่องหมายถูกหลังชื่อแบรนด์ (ตอนนี้คือ UNIQLO) สินค้าอื่นจะมีข้อความ <em>ผ่าน Central Online</em> (ชี้เพื่อดูชื่อผู้ขาย)
      Levi's และ Skechers มีเว็บไซต์ในไทยของตัวเองด้วย แต่ไม่อนุญาตให้โปรแกรมอัตโนมัติอ่านข้อมูล จึงอ่านจาก Central Online แทน โดยเก็บเฉพาะสินค้าที่ซื้อได้อย่างน้อยหนึ่งไซซ์
      สินค้าที่ UNIQLO ขายเฉพาะที่หน้าร้านจะมีป้าย <em>เฉพาะหน้าร้าน</em></p>
      <p>Central Online แสดงสินค้าหน้าละ 20 ชิ้นต่อหมวด เราจึงอ่านทุกหมวดย่อยของแบรนด์ (โปโล ชิโน่ รองเท้าวิ่ง…)
      และเก็บ 20 ชิ้นแรกของแต่ละหมวด หมวดที่มีสินค้ามากจึงอาจแสดงไม่ครบ</p>

      <h2>โอกาสการใส่</h2>
      <p>สินค้าแต่ละชิ้นจัดกลุ่มตามหมวดหมู่ของร้านและชื่อสินค้า ชิ้นเดียวอาจเหมาะกับหลายโอกาส
      เช่น เสื้อเชิ้ตลินินใส่ได้ทั้งไปทะเลและใส่ลำลอง</p>
      <ul>
        <li><strong>ออกงานและพิธีการ</strong> สูท เบลเซอร์ เชิ้ตทางการ และชุดสุภาพ สำหรับงานแต่ง งานพิธี และงานเลี้ยง</li>
        <li><strong>ทะเลและรีสอร์ต</strong> ผ้าลินิน เสื้อเชิ้ตรีสอร์ต ชุดว่ายน้ำ</li>
        <li><strong>หน้าฝน</strong> แจ็กเก็ตกันน้ำ พาร์กาบาง และกางเกงแห้งเร็ว</li>
        <li><strong>เที่ยวเมืองหนาว</strong> แจ็กเก็ตขนเป็ด โค้ต ฟลีซ ผ้าวูล และ HEATTECH สำหรับเที่ยวต่างประเทศ</li>
        <li><strong>ไปงานศพ</strong> เสื้อเชิ้ต กางเกง กระโปรง เดรส และเบลเซอร์สีดำล้วน</li>
      </ul>
      <p>การจัดกลุ่มทำโดยอัตโนมัติและอาจผิดพลาดได้ หากพบข้อผิดพลาด บอกเราได้ (ดูหัวข้อติชมด้านล่าง)</p>

      <h2>งบประมาณ</h2>
      <p>แบรนด์ถูกจัดกลุ่มตามราคาปกติในไทย: <strong>฿ ประหยัด</strong> (เสื้อผ้าส่วนใหญ่ต่ำกว่าประมาณ ฿1,000)
      <strong>฿฿ ระดับกลาง</strong> (ประมาณ ฿1,000–3,000) และ <strong>฿฿฿ พรีเมียม</strong> (สูงกว่าประมาณ ฿3,000)
      เป็นการประมาณของเราเอง ไม่ใช่ข้อมูลจากแบรนด์ หากต้องการจำกัดราคาแน่นอนให้ใช้ตัวกรองราคา</p>
      <p>เว็บไซต์ของแบรนด์อาจเปลี่ยนแปลงโดยไม่แจ้งล่วงหน้า บางครั้งบางแบรนด์จึงอาจหายไปจนถึงการตรวจรอบสัปดาห์ถัดไป
      หากการอัปเดตล้มเหลว รายการเดิมจะยังแสดงอยู่ และหน้าเว็บจะบอกว่าตรวจล่าสุดเมื่อไร</p>`,
  },
};

export function t(lang, key, vars = {}) {
  const value = key.split('.').reduce((o, k) => o?.[k], STRINGS[lang]) ?? key.split('.').reduce((o, k) => o?.[k], STRINGS.en);
  return typeof value === 'string' ? value.replace(/\{(\w+)\}/g, (_, v) => vars[v] ?? '') : value;
}
