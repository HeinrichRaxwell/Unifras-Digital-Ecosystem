// Dump setiap baris yang memuat hex warna lama, LENGKAP dengan selector
// terdekat di atasnya. Tujuannya: memutuskan pengganti per-kasus, karena
// warna yang sama bisa berdiri di latar terang atau latar gelap dan
// penggantinya beda (brand-600 vs brand-300).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const LAMA = [
  '#1E90FF', '#1873CC', '#7DC0FF', '#CFE6FF', '#64748B',
  '#15203B', '#070D1F', '#16203A', '#22304D', '#111A30',
  '#1E293B', '#CBD5E1', '#22C55E', '#EF4444'
];

const BERKAS = [
  'src/styles.css',
  'public/index.html',
  'public/about.html',
  'public/produk-berita.html',
  'public/produk-market.html',
  'public/kebijakan-privasi.html',
  'public/syarat-ketentuan.html',
  'public/kebijakan-refund.html',
  'public/js/globe.js',
  'public/js/app.js',
  'scripts/build-brief.mjs'
];

const re = new RegExp(LAMA.join('|'), 'i');
const out = ['# Baris yang memuat hex lama', ''];

for (const f of BERKAS) {
  let teks;
  try { teks = readFileSync(f, 'utf8'); } catch { continue; }
  const baris = teks.split('\n');
  const hit = [];
  let selector = '';
  for (let i = 0; i < baris.length; i++) {
    const b = baris[i];
    // lacak selector CSS terakhir (baris yang berakhir '{')
    if (/\{\s*$/.test(b) && !/^\s*\/\//.test(b)) selector = b.trim().replace(/\s*\{$/, '');
    if (re.test(b)) hit.push(`${String(i + 1).padStart(5)} | ${selector ? '[' + selector + '] ' : ''}${b.trim()}`);
  }
  if (!hit.length) continue;
  out.push(`## ${f} (${hit.length} baris)`, '```', ...hit, '```', '');
}

mkdirSync('.audit', { recursive: true });
writeFileSync('.audit/hex-lines.md', out.join('\n'), 'utf8');
console.log(`OK -> ${out.length} baris`);
