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
//   unchecked not checked yet
// listed: whether the brand is in Outfit Finder (otherwise it is a brand
// people asked about that has no usable source).

export const CHECKED = '2026-12-18';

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
    brand: "Levi's", site: 'levi.co.th', status: 'possible', listed: true,
    en: 'Its robots.txt allows reading products. An earlier, faster reader of ours was turned away with "too many requests" (HTTP 429), so Levi\'s is read from Central Online for now. A slower reader that follows the site\'s pace is planned.',
    th: 'robots.txt ของเว็บไซต์อนุญาตให้อ่านข้อมูลสินค้า แต่ตัวอ่านเวอร์ชันก่อนของเราที่อ่านเร็วเกินไปถูกปฏิเสธด้วย "คำขอมากเกินไป" (HTTP 429) ตอนนี้จึงอ่าน Levi\'s จาก Central Online ไปก่อน และมีแผนทำตัวอ่านที่ช้าลงตามจังหวะของเว็บไซต์',
  },
  {
    brand: 'Skechers', site: 'skechers.co.th', status: 'possible', listed: true,
    en: 'Same as Levi\'s: its robots.txt allows reading products, but an earlier, faster reader was turned away (HTTP 429). Read from Central Online for now; a slower reader is planned.',
    th: 'เหมือนกับ Levi\'s: robots.txt อนุญาตให้อ่านข้อมูลสินค้า แต่ตัวอ่านเวอร์ชันก่อนที่เร็วเกินไปถูกปฏิเสธ (HTTP 429) ตอนนี้จึงอ่านจาก Central Online ไปก่อน และมีแผนทำตัวอ่านที่ช้าลง',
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
    brand: 'GIORDANO, MC JEANS, ARROW, BAOJI, MUJI, G2000, ANELLO, POLO RALPH LAUREN, TOMMY HILFIGER, COACH, ECCO', site: '', status: 'unchecked', listed: true,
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
    brand: 'Pomelo', site: 'pomelofashion.com', status: 'robots', listed: false,
    en: 'Its robots.txt allows only named search engines and asks every other reader to stay out (Disallow: /), so it is not listed.',
    th: 'robots.txt อนุญาตเฉพาะเครื่องมือค้นหาที่ระบุชื่อ และขอให้โปรแกรมอื่นทั้งหมดไม่อ่าน (Disallow: /) จึงไม่มีในรายการ',
  },
];
