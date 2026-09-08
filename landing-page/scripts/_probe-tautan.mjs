/* Probe tautan keluar: ke mana SEBENARNYA tombol mengarah setelah app.js
   menulis ulang semua [data-link], dan apakah URL itu hidup?

   Alasan probe ini ada: /api/services menandai layanan 'online' berdasarkan
   endpoint API (mis. :3000/api/products). Tapi tombol mengirim pengunjung ke
   AKAR situs (:3000/). API hidup tidak berarti ada halaman yang bisa dibuka.

   Jalankan: node scripts/_probe-tautan.mjs */
import { chromium } from 'playwright';

const URL = process.env.URL || 'http://127.0.0.1:3001/';

const br = await chromium.launch();
const page = await br.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(URL, { waitUntil: 'networkidle' });
// app.js menulis ulang href setelah /api/services selesai.
await page.waitForTimeout(1500);

const tautan = await page.evaluate(`[...document.querySelectorAll('[data-link]')].map(a => ({
  kunci: a.dataset.link,
  href: a.getAttribute('href'),
  teks: (a.textContent || '').trim().replace(/\\s+/g, ' ').slice(0, 40),
  pending: a.dataset.pending === '1',
  disabled: a.getAttribute('aria-disabled') === 'true',
}))`);
await br.close();

console.log('| tombol | kunci | href final | status HTTP | keterangan |');
console.log('|---|---|---|---|---|');
for (const t of tautan) {
  let status = '-';
  let ket = '';
  if (t.pending || t.disabled) {
    ket = 'dinonaktifkan (belum siap)';
  } else if (t.href && /^https?:/.test(t.href)) {
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 5000);
      const r = await fetch(t.href, { redirect: 'follow', signal: ctrl.signal });
      clearTimeout(timer);
      status = String(r.status);
      const ct = r.headers.get('content-type') || '';
      if (r.status >= 400) ket = '**RUSAK — pengunjung dapat error**';
      else if (!ct.includes('text/html')) ket = `**BUKAN HALAMAN** (${ct.split(';')[0]})`;
      else ket = 'halaman HTML OK';
    } catch (e) {
      status = 'gagal';
      ket = `**TIDAK MENJAWAB** (${e.name})`;
    }
  } else {
    ket = t.href === '#' ? 'masih "#"' : `internal: ${t.href}`;
  }
  console.log(`| ${t.teks} | ${t.kunci} | ${t.href} | ${status} | ${ket} |`);
}
