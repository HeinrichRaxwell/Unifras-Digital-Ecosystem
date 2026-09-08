/* Cek luapan mendatar di 360px (viewport tersempit yang realistis) — lebar ini
   disebut di komentar styles.css tapi tidak masuk daftar viewport audit utama
   (390/768/1440), jadi diverifikasi terpisah.
   Jalankan: node scripts/_probe-360.mjs */
import { chromium } from 'playwright';

const URL = process.env.URL || 'http://127.0.0.1:3001/';
const br = await chromium.launch();
const page = await br.newPage({ viewport: { width: 360, height: 800 } });
await page.goto(URL, { waitUntil: 'networkidle' });

const r = await page.evaluate(`(() => {
  const de = document.documentElement;
  const vw = window.innerWidth;
  const keluar = [];
  for (const el of document.querySelectorAll('body *')) {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || cs.position === 'fixed') continue;
    const b = el.getBoundingClientRect();
    if (!b.width || !b.height) continue;
    if (b.right > vw + 1 || b.left < -1) {
      keluar.push({
        el: el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\\s+/).slice(0, 3).join('.') : ''),
        left: Math.round(b.left), right: Math.round(b.right), w: Math.round(b.width),
        hidden: el.getAttribute('aria-hidden') === 'true',
      });
    }
  }
  return { scrollW: de.scrollWidth, vw, keluar: keluar.slice(0, 25), total: keluar.length };
})()`);
await br.close();

console.log(`360px: scrollWidth ${r.scrollW} vs viewport ${r.vw} -> ${r.scrollW > r.vw + 1 ? 'OVERFLOW' : 'OK'}`);
console.log(`elemen keluar viewport: ${r.total}`);
for (const x of r.keluar) console.log(`  ${x.hidden ? '[dekoratif] ' : ''}${x.el} left=${x.left} right=${x.right} w=${x.w}`);
