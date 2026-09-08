// Verifikasi warna TERKOMPUTASI di browser nyata (Playwright, bukan CDP manual).
// Kenapa perlu: repaint menyentuh 12 berkas; satu-satunya bukti yang sah bahwa
// halaman benar-benar biru brand adalah nilai getComputedStyle di runtime,
// bukan grep hex di sumber.
import { chromium } from 'playwright';
import { writeFileSync, mkdirSync } from 'node:fs';

const CEK = [
  ['body', 'backgroundColor'],
  ['#navbar', 'backgroundColor'],
  ['.btn-primary', 'backgroundColor'],
  ['.btn-primary', 'color'],
  ['.btn-ghost', 'borderColor'],
  ['.section-light', 'backgroundColor'],
  ['.section-light', 'borderTopColor'],
  ['.section-light-muted', 'backgroundColor'],
  ['.link-action', 'color'],
  ['.icon-action', 'color'],
  ['.icon-tile-light', 'color'],
  ['.eyebrow', 'color'],
  ['.head-on-light', 'color'],
  ['.body-on-light', 'color'],
  ['.badge-planned', 'color'],
  ['.bg-level-1', 'backgroundColor'],
  ['.bg-level-2', 'backgroundColor'],
  ['.chip-live', 'color'],
  ['.chip-ok', 'color'],
  ['.input-dark', 'backgroundColor'],
  ['#scroll-progress-bar', 'backgroundColor'],
  ['.dot', 'borderColor'],
  ['.wm-hl', 'fill'],
  ['.wm-base', 'fill'],
  ['.sweep', 'color'],
  ['footer', 'backgroundColor'],
];

const rgb2hex = s => {
  const m = String(s).match(/\d+(\.\d+)?/g);
  if (!m) return s;
  const [r, g, b] = m.map(Number);
  return '#' + [r, g, b].map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
};

const LAMA = ['#1e90ff', '#1873cc', '#7dc0ff', '#cfe6ff', '#64748b', '#cbd5e1', '#15203b', '#1e293b'];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const konsol = [];
page.on('console', m => { if (m.type() === 'error') konsol.push(m.text().slice(0, 200)); });
page.on('pageerror', e => konsol.push('PAGEERROR ' + String(e).slice(0, 200)));

await page.goto('http://127.0.0.1:3001/', { waitUntil: 'networkidle' });

const hasil = await page.evaluate(cek => cek.map(([sel, prop]) => {
  const el = document.querySelector(sel);
  if (!el) return [sel, prop, 'TIDAK-ADA'];
  return [sel, prop, getComputedStyle(el)[prop]];
}), CEK);

const baris = [];
let sisa = 0;
for (const [sel, prop, val] of hasil) {
  const hex = rgb2hex(val).toLowerCase();
  const bau = LAMA.includes(hex);
  if (bau) sisa++;
  baris.push(`${bau ? 'SISA-LAMA' : 'ok       '} ${sel} :: ${prop} = ${val} ${hex.startsWith('#') ? '(' + hex + ')' : ''}`);
}

// Cek inline style: harus tetap NOL (CSP style-src 'self').
const inline = await page.evaluate(() => document.querySelectorAll('[style]').length);

mkdirSync('.audit', { recursive: true });
const laporan = [
  '# Verifikasi warna terkomputasi (Playwright)',
  '',
  ...baris,
  '',
  `Sisa warna lama: ${sisa}`,
  `Elemen dengan style inline: ${inline}`,
  `Error konsol: ${konsol.length}`,
  ...konsol.map(c => '  - ' + c),
].join('\n');
writeFileSync('.audit/verif-runtime.md', laporan, 'utf8');
console.log(laporan);

await browser.close();
if (sisa) process.exit(1);
