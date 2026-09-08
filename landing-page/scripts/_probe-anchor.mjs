/* Probe anchor scroll: apakah heading target ketutup navbar sticky?
   Untuk tiap link #anchor di navbar, klik lalu ukur posisi heading section
   terhadap tepi bawah navbar. Nilai negatif = heading tertutup.

   Jalankan: node scripts/_probe-anchor.mjs   (server :3001 harus hidup) */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';

const URL = process.env.URL || 'http://127.0.0.1:3001/';

const br = await chromium.launch();
// CSP halaman ini melarang inline style, jadi addStyleTag ditolak (itu benar —
// CSP-nya bekerja). Untuk mematikan smooth scroll dipakai dua jalur sah:
// emulateMedia reduced-motion (memicu aturan @media di stylesheet situs, yang
// men-set scroll-behavior: auto) dan scrollIntoView({behavior:'instant'}).
const page = await br.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
await page.goto(URL, { waitUntil: 'networkidle' });

const anchors = await page.evaluate(`[...document.querySelectorAll('#navbar a[href^="#"]')].map(a => a.getAttribute('href'))`);
const navH = await page.evaluate(`(() => { const n = document.getElementById('navbar'); return n ? Math.round(n.getBoundingClientRect().height) : 0; })()`);
const scrollPad = await page.evaluate(`getComputedStyle(document.documentElement).scrollPaddingTop`);

const hasil = [];
for (const href of anchors) {
  if (!href || href === '#') continue;
  await page.evaluate(`location.hash = ''`);
  await page.evaluate(`(h => { const el = document.querySelector(h); if (el) el.scrollIntoView({ behavior: 'instant', block: 'start' }); })(${JSON.stringify(href)})`);
  await page.waitForTimeout(120);
  const r = await page.evaluate(
    `(h => {
       const sec = document.querySelector(h);
       if (!sec) return null;
       const nav = document.getElementById('navbar');
       const navBawah = nav ? nav.getBoundingClientRect().bottom : 0;
       const judul = sec.querySelector('h1,h2,h3');
       const box = (judul || sec).getBoundingClientRect();
       return { atasJudul: Math.round(box.top), navBawah: Math.round(navBawah), teks: ((judul || sec).textContent || '').trim().slice(0, 34) };
     })(${JSON.stringify(href)})`
  );
  if (!r) { hasil.push({ href, err: 'target tidak ada' }); continue; }
  hasil.push({ href, ...r, jarak: r.atasJudul - r.navBawah });
}
await br.close();

const L = ['# Probe anchor scroll (heading vs navbar sticky)', '', `Waktu: ${new Date().toISOString()}`,
  `URL: ${URL}`, `Tinggi navbar: ${navH}px · scroll-padding-top: ${scrollPad}`, ''];
L.push('| anchor | heading | atas heading | bawah navbar | jarak | status |');
L.push('|---|---|---|---|---|---|');
let tertutup = 0;
for (const x of hasil) {
  if (x.err) { L.push(`| ${x.href} | - | - | - | - | ${x.err} |`); continue; }
  const buruk = x.jarak < 0;
  if (buruk) tertutup++;
  L.push(`| ${x.href} | ${x.teks} | ${x.atasJudul} | ${x.navBawah} | ${x.jarak} | ${buruk ? '**TERTUTUP**' : 'OK'} |`);
}
mkdirSync('.audit', { recursive: true });
writeFileSync('.audit/anchor.md', L.join('\n'), 'utf8');
console.log(`OK -> .audit/anchor.md | anchor:${hasil.length} tertutup:${tertutup}`);
