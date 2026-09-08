/* Verifikasi teks status yang benar-benar tampil di halaman, setelah app.js
   menulis ulang dari hasil probe. Tujuannya memastikan tidak ada klaim
   "Tersedia sekarang" yang bertahan padahal layanannya belum bisa dibuka.

   Jalankan: node scripts/_probe-status.mjs */
import { chromium } from 'playwright';

const URL = process.env.URL || 'http://127.0.0.1:3001/';
const br = await chromium.launch();
const page = await br.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(URL, { waitUntil: 'networkidle' });
await page.waitForTimeout(1800);

const r = await page.evaluate(`(() => {
  const t = el => (el.textContent || '').trim().replace(/\\s+/g, ' ');
  return {
    chip: [...document.querySelectorAll('[data-status-chip]')].map(e => ({ k: e.dataset.statusChip, teks: t(e), kelas: e.className })),
    badge: [...document.querySelectorAll('[data-status-badge]')].map(e => ({ k: e.dataset.statusBadge, teks: t(e), kelas: e.className })),
    // Klaim ketersediaan yang masih hardcoded di mana pun di halaman.
    // Chip & badge DIKECUALIKAN: keduanya memang ditulis renderServices dari
    // hasil probe, jadi menghitungnya sebagai "hardcoded" adalah false positive —
    // detektornya yang salah ukur, bukan halamannya yang bohong.
    klaim: [...document.querySelectorAll('body *')]
      .filter(e => !e.children.length && !e.closest('[data-status-chip],[data-status-badge]') && /tersedia sekarang|sudah berjalan|bisa digunakan hari ini/i.test(t(e)))
      .map(e => ({ tag: e.tagName.toLowerCase(), teks: t(e).slice(0, 70) })),
    submit: (() => {
      const s = document.getElementById('cell-submit');
      return s ? { disabled: s.disabled, aria: s.getAttribute('aria-disabled') } : null;
    })(),
    banner: (() => { const b = document.getElementById('stage-note-text'); return b ? t(b) : null; })(),
    labelCta: (() => {
      const els = [...document.querySelectorAll('a[data-link="ppob"]')];
      return els.map((a) => ({ teks: t(a), href: a.getAttribute('href'), pending: a.dataset.pending || null }));
    })(),
    msg: (() => { const m = document.getElementById('cell-msg'); return m ? t(m) : null; })(),
  };
})()`);
await br.close();

console.log('CHIP:');
for (const c of r.chip) console.log(`  [${c.k}] "${c.teks}"  (${c.kelas})`);
console.log('BADGE:');
for (const b of r.badge) console.log(`  [${b.k}] "${b.teks}"  (${b.kelas})`);
console.log(`\nKlaim ketersediaan sisa (hardcoded): ${r.klaim.length}`);
for (const k of r.klaim) console.log(`  <${k.tag}> ${k.teks}`);
console.log(`\ncell-submit: ${JSON.stringify(r.submit)}`);
console.log(`banner: "${r.banner}"`);
console.log('CTA ppob:');
for (const c of r.labelCta) console.log(`  "${c.teks}" -> ${c.href} (pending=${c.pending})`);
console.log(`cell-msg: "${r.msg}"`);
