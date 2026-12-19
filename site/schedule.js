// Schedule page: shows when the list was last updated and when the next
// weekly update is due. Times are shown in Bangkok time.
const lang = document.body.dataset.lang;
const locale = lang === 'th' ? 'th-TH' : 'en-GB';
const fmt = (d) =>
  d.toLocaleString(locale, { timeZone: 'Asia/Bangkok', weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });

// The weekly update publishes at about Sunday 18:00 UTC (Monday 01:00 in
// Bangkok), once the Charles & Keith read that starts at 13:30 UTC is done.
function nextUpdate(now = new Date()) {
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 18, 0));
  d.setUTCDate(d.getUTCDate() + ((7 - d.getUTCDay()) % 7));
  if (d <= now) d.setUTCDate(d.getUTCDate() + 7);
  return d;
}

const last = document.getElementById('sched-last');
const next = document.getElementById('sched-next');
next.textContent = fmt(nextUpdate());
fetch(new URL('data/items.json', import.meta.url), { cache: 'no-cache' })
  .then((r) => r.json())
  .then((data) => {
    last.textContent = fmt(new Date(data.updatedAt));
    // Brands that could not be read this time (the main page's badge links here).
    if (data.missing?.length) {
      const warn = document.getElementById('sched-warn');
      warn.textContent = warn.dataset.text.replace('{brands}', data.missing.join(', '));
      warn.hidden = false;
    }
  })
  .catch(() => {
    last.textContent = '–';
  });
