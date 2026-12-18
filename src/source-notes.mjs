// What each brand's own Thai website allows, as checked by hand. Shown on the
// Sources page (/sources/). Update `CHECKED` and the entries when re-checking.
//
// status:
//   official  read from the brand's own website (items get the check mark)
//   possible  the site's rules allow reading, but it is not read from there yet
//   robots    the site's robots.txt (its published rules for automated
//             readers) asks readers not to read product pages
//   blocked   the site refuses automated readers outright (an error page
//             instead of content)
//   key       pages carry no product data; it comes only from the store's
//             own data server, which needs a store key copied out of the
//             site's code. Using such a key is not reading what is offered,
//             so it is not done.
//   unchecked not checked yet
// listed: whether the brand is in Mee Mai (otherwise it is a brand
// people asked about that has no usable source).

export const CHECKED = '2026-12-20';

export const SOURCE_NOTES = [
  {
    brand: 'UNIQLO', site: 'uniqlo.com/th', status: 'official', listed: true,
    en: 'Read from the brand\'s own store, with stock per size.',
    th: 'อ่านจากร้านออนไลน์ของแบรนด์เอง พร้อมสต็อกแยกตามไซซ์',
  },
  {
    brand: 'Charles & Keith', site: 'charleskeith.co.th', status: 'official', listed: true,
    en: 'Its robots.txt allows reading product pages if readers wait 10 seconds between pages. We do, so a full read takes about 4.5 hours once a week, and stock is checked per product, not per size.',
    th: 'robots.txt ของเว็บไซต์อนุญาตให้อ่านหน้าสินค้าได้ หากรอ 10 วินาทีระหว่างแต่ละหน้า เราทำตามนั้น การอ่านทั้งหมดจึงใช้เวลาประมาณ 4.5 ชั่วโมงสัปดาห์ละครั้ง และตรวจสต็อกรายสินค้า ไม่ใช่รายไซซ์',
  },
  {
    brand: "Levi's", site: 'levi.co.th', status: 'official', listed: true,
    en: 'Its robots.txt allows reading the store\'s public product list, with stock per size. We read it one page every 10 seconds. (An earlier, faster reader of ours that posed as a browser was turned away with "too many requests"; this one names itself and is allowed.)',
    th: 'robots.txt ของเว็บไซต์อนุญาตให้อ่านรายการสินค้าสาธารณะของร้าน พร้อมสต็อกแยกตามไซซ์ เราอ่านหน้าละ 10 วินาที (ตัวอ่านเวอร์ชันก่อนของเราที่อ่านเร็วและแสร้งเป็นเบราว์เซอร์เคยถูกปฏิเสธด้วย "คำขอมากเกินไป" ส่วนตัวอ่านปัจจุบันระบุชื่อตัวเองและได้รับอนุญาต)',
  },
  {
    brand: 'Skechers', site: 'skechers.co.th', status: 'official', listed: true,
    en: 'Same as Levi\'s: its robots.txt allows reading the public product list, with stock per size, read one page every 10 seconds.',
    th: 'เหมือนกับ Levi\'s: robots.txt อนุญาตให้อ่านรายการสินค้าสาธารณะ พร้อมสต็อกแยกตามไซซ์ เราอ่านหน้าละ 10 วินาที',
  },
  {
    brand: 'BENLAI', site: 'benlai.co.th', status: 'official', listed: true,
    en: 'A Shopify store like Levi\'s: its robots.txt allows reading the public product list, with stock per size, read one page every 10 seconds. Kids\' items, socks and underwear are left out.',
    th: 'ร้าน Shopify เช่นเดียวกับ Levi\'s: robots.txt อนุญาตให้อ่านรายการสินค้าสาธารณะ พร้อมสต็อกแยกตามไซซ์ เราอ่านหน้าละ 10 วินาที ไม่รวมสินค้าเด็ก ถุงเท้า และชุดชั้นใน',
  },
  {
    brand: 'GREYHOUND', site: 'greyhound.co.th', status: 'official', listed: true,
    en: 'A Shopify store: its robots.txt allows reading the public product list, with stock per size, read one page every 10 seconds.',
    th: 'ร้าน Shopify: robots.txt อนุญาตให้อ่านรายการสินค้าสาธารณะ พร้อมสต็อกแยกตามไซซ์ เราอ่านหน้าละ 10 วินาที',
  },
  {
    brand: 'JASPAL', site: 'jaspal.com', status: 'official', listed: true,
    en: 'A Shopify store: its robots.txt allows reading the public product list, with stock per size, read one page every 10 seconds. Home goods and other brands the store resells (such as ASICS shoes) are left out.',
    th: 'ร้าน Shopify: robots.txt อนุญาตให้อ่านรายการสินค้าสาธารณะ พร้อมสต็อกแยกตามไซซ์ เราอ่านหน้าละ 10 วินาที ไม่รวมของใช้ในบ้านและแบรนด์อื่นที่ร้านขาย (เช่น รองเท้า ASICS)',
  },
  {
    brand: 'Beverly Hills Polo Club', site: 'bhpcthailand.com', status: 'official', listed: true,
    en: 'The brand\'s own Thai store. It has no robots.txt, so nothing is off limits; we still read one page every 3 seconds. Each product page publishes its price and whether it is in stock for search engines, which is what we use. Sizes are only shown through a form on the page, so stock is checked per product, not per size. Product names are in Thai only.',
    th: 'ร้านออนไลน์ในไทยของแบรนด์เอง ไม่มี robots.txt จึงไม่มีส่วนที่ห้ามอ่าน แต่เรายังอ่านทีละหน้า ห่างกัน 3 วินาที หน้าสินค้าแต่ละหน้าเผยแพร่ราคาและสถานะมีสินค้าสำหรับเครื่องมือค้นหา ซึ่งเป็นข้อมูลที่เราใช้ ไซซ์แสดงผ่านแบบฟอร์มในหน้าเท่านั้น จึงตรวจสต็อกรายสินค้า ไม่ใช่รายไซซ์ ชื่อสินค้ามีเฉพาะภาษาไทย',
  },
  {
    brand: 'COS', site: 'th.cos.com', status: 'official', listed: true,
    en: 'The brand\'s Thai store (cos.com sends Thailand there). Its robots.txt allows reading category and product pages. There is no stock list, so each product page is read for its sizes in stock, 5 seconds apart: about 45 minutes once a week.',
    th: 'ร้านออนไลน์ประเทศไทยของแบรนด์ (cos.com ส่งผู้ใช้ในไทยมาที่นี่) robots.txt อนุญาตให้อ่านหน้าหมวดหมู่และหน้าสินค้า ไม่มีรายการสต็อกรวม จึงอ่านแต่ละหน้าสินค้าเพื่อดูไซซ์ที่มี ห่างกัน 5 วินาที ใช้เวลาประมาณ 45 นาทีสัปดาห์ละครั้ง',
  },
  {
    brand: 'Nike', site: 'nike.com/th', status: 'robots', listed: true,
    en: 'Its robots.txt asks all automated readers not to read product pages (Disallow: */p/), and its terms of use forbid automated collection. Read from Central Online instead.',
    th: 'robots.txt ของเว็บไซต์ขอให้โปรแกรมอัตโนมัติทุกตัวไม่อ่านหน้าสินค้า (Disallow: */p/) และข้อกำหนดการใช้งานห้ามเก็บข้อมูลแบบอัตโนมัติ จึงอ่านจาก Central Online แทน',
  },
  {
    brand: 'adidas', site: 'adidas.co.th', status: 'blocked', listed: true,
    en: 'Refuses automated readers: every page, even robots.txt, answers "forbidden" (HTTP 403). Read from Central Online instead.',
    th: 'ปฏิเสธโปรแกรมอัตโนมัติ: ทุกหน้า แม้แต่ robots.txt ตอบกลับว่า "ไม่อนุญาต" (HTTP 403) จึงอ่านจาก Central Online แทน',
  },
  {
    brand: 'ASICS', site: 'asics.com/th', status: 'blocked', listed: true,
    en: 'Refuses automated readers ("forbidden", HTTP 403). Read from Central Online instead.',
    th: 'ปฏิเสธโปรแกรมอัตโนมัติ ("ไม่อนุญาต" HTTP 403) จึงอ่านจาก Central Online แทน',
  },
  {
    brand: 'Under Armour', site: 'underarmour.co.th', status: 'blocked', listed: true,
    en: 'Its robots.txt allows product pages, but the site answers automated readers with an almost empty page (earlier with HTTP 418, "I\'m a teapot", a refusal). Read from Central Online instead.',
    th: 'robots.txt อนุญาตให้อ่านหน้าสินค้า แต่เว็บไซต์ตอบโปรแกรมอัตโนมัติด้วยหน้าที่แทบว่างเปล่า (ก่อนหน้านี้ตอบด้วย HTTP 418 ซึ่งเป็นการปฏิเสธ) จึงอ่านจาก Central Online แทน',
  },
  {
    brand: 'Lacoste', site: 'lacoste.com/th', status: 'blocked', listed: true,
    en: 'Refuses automated readers ("forbidden", HTTP 403). Read from Central Online instead.',
    th: 'ปฏิเสธโปรแกรมอัตโนมัติ ("ไม่อนุญาต" HTTP 403) จึงอ่านจาก Central Online แทน',
  },
  {
    brand: 'Polo Ralph Lauren', site: 'ralphlauren.com.sg', status: 'blocked', listed: true,
    en: 'Has no Thai online store: its Asia site sends Thailand to the Singapore store, which prices in Singapore dollars, and that site refuses automated readers ("Access Denied", HTTP 403), even for its robots.txt. Read from Central Online instead.',
    th: 'ไม่มีร้านออนไลน์ในไทย เว็บไซต์เอเชียของแบรนด์ส่งผู้ใช้ในไทยไปที่ร้านสิงคโปร์ ซึ่งตั้งราคาเป็นดอลลาร์สิงคโปร์ และเว็บไซต์นั้นปฏิเสธโปรแกรมอัตโนมัติ ("Access Denied" HTTP 403) แม้แต่ robots.txt จึงอ่านจาก Central Online แทน',
  },
  {
    brand: 'GIORDANO, MC JEANS, ARROW, BAOJI, MUJI, G2000, ANELLO, TOMMY HILFIGER, COACH, ECCO', site: '', status: 'unchecked', listed: true,
    en: 'Not checked yet: some of these have no Thai online store of their own. Read from Central Online.',
    th: 'ยังไม่ได้ตรวจสอบ บางแบรนด์ไม่มีร้านออนไลน์ในไทยของตัวเอง อ่านจาก Central Online',
  },
  {
    brand: 'Zara', site: 'zara.com/th', status: 'blocked', listed: false,
    en: 'Refuses automated readers ("forbidden", HTTP 403), and is not sold on Central Online, so it is not listed.',
    th: 'ปฏิเสธโปรแกรมอัตโนมัติ ("ไม่อนุญาต" HTTP 403) และไม่ได้ขายบน Central Online จึงไม่มีในรายการ',
  },
  {
    brand: 'H&M', site: 'hm.com', status: 'blocked', listed: false,
    en: 'Its Thai online store is offline, the main site refuses automated readers (HTTP 403), and it is not on Central Online, so it is not listed.',
    th: 'ร้านออนไลน์ในไทยปิดอยู่ เว็บไซต์หลักปฏิเสธโปรแกรมอัตโนมัติ (HTTP 403) และไม่มีบน Central Online จึงไม่มีในรายการ',
  },
  {
    brand: 'Mango', site: 'shop.mango.com/th', status: 'blocked', listed: false,
    en: 'Turns automated readers away from the first page ("too many requests", HTTP 429), so it is not listed.',
    th: 'ปฏิเสธโปรแกรมอัตโนมัติตั้งแต่หน้าแรก ("คำขอมากเกินไป" HTTP 429) จึงไม่มีในรายการ',
  },
  {
    brand: 'Gentlewoman', site: 'gentlewomanonline.com', status: 'key', listed: false,
    en: 'Its robots.txt allows reading, but its product pages arrive empty: name, price, sizes and stock are loaded afterwards from the store\'s own data server, which needs a store key taken from the site\'s code. Using that key would be going around what the site offers, so we don\'t. It is not sold on Central Online either, so it is not listed. If Gentlewoman agrees to let us read its product list, it can be added.',
    th: 'robots.txt อนุญาตให้อ่านได้ แต่หน้าสินค้าไม่มีข้อมูลสินค้า ชื่อ ราคา ไซซ์ และสต็อกจะโหลดภายหลังจากเซิร์ฟเวอร์ข้อมูลของร้าน ซึ่งต้องใช้คีย์ของร้านที่อยู่ในโค้ดของเว็บไซต์ การใช้คีย์นั้นเท่ากับการเลี่ยงสิ่งที่เว็บไซต์เปิดให้ เราจึงไม่ทำ และไม่มีขายบน Central Online จึงไม่มีในรายการ หาก Gentlewoman อนุญาตให้อ่านรายการสินค้า ก็เพิ่มได้',
  },
  {
    brand: 'Pomelo', site: 'pomelofashion.com', status: 'robots', listed: false,
    en: 'Its robots.txt allows only named search engines and asks every other reader to stay out (Disallow: /), so it is not listed.',
    th: 'robots.txt อนุญาตเฉพาะเครื่องมือค้นหาที่ระบุชื่อ และขอให้โปรแกรมอื่นทั้งหมดไม่อ่าน (Disallow: /) จึงไม่มีในรายการ',
  },
];
