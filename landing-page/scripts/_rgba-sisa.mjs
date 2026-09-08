// Sweep sisa: warna lama yang bersembunyi dalam bentuk rgb()/rgba() sehingga
// lolos dari inventaris berbasis hex. Ini yang membuat .icon-tile masih biru
// elektrik walau semua hex sudah diganti.
import { readFileSync } from 'node:fs';
import { writeFileSync, mkdirSync } from 'node:fs';

const BERKAS = [
  'src/styles.css',
  'tailwind.config.js',
  'public/index.html',
  'public/about.html',
  'public/produk-berita.html',
  'public/produk-market.html',
  'public/kebijakan-privasi.html',
  'public/syarat-ketentuan.html',
  'public/kebijakan-refund.html',
  'public/login.html',
  'public/register.html',
  'public/contact.html',
  'public/404.html',
  'public/js/app.js',
  'public/js/globe.js',
  'src/globe/globe.js',
  'scripts/build-brief.mjs',
  'scripts/build-legal.mjs',
  'scripts/build-aset.mjs',
];

// Keluarga warna lama yang harus hilang, dalam bentuk komponen rgb.
const LAMA = {
  '24,115,204': '#1873CC biru aksi lama',
  '30,144,255': '#1E90FF biru elektrik lama',
  '125,192,255': '#7DC0FF biru muda lama',
  '207,230,255': '#CFE6FF biru pucat lama',
  '100,116,139': '#64748B slate-500 (gagal AA di #EEF3F8)',
  '203,213,225': '#CBD5E1 slate-300',
};

const baris = [];
let total = 0;

for (const f of BERKAS) {
  let isi;
  try { isi = readFileSync(f, 'utf8'); } catch { continue; }
  const rows = isi.split(/\r?\n/);
  let selector = '';
  rows.forEach((row, i) => {
    if (/^\s*[.#&:@\[a-zA-Z][^{}]*\{\s*$/.test(row)) selector = row.trim().replace(/\s*\{$/, '');
    const cocok = row.match(/rgba?\([^)]*\)/g);
    if (!cocok) return;
    for (const c of cocok) {
      const key = c.replace(/rgba?\(/, '').replace(/\)/, '')
        .split(/[,\/]/).slice(0, 3).map(s => s.trim()).join(',');
      if (LAMA[key]) {
        total++;
        baris.push(`${f}:${i + 1}  [${selector}]  ${c}   <= ${LAMA[key]}`);
      }
    }
  });
}

mkdirSync('.audit', { recursive: true });
const out = ['# Sisa warna lama dalam bentuk rgb()/rgba()', '', ...baris, '', `Total: ${total}`].join('\n');
writeFileSync('.audit/rgba-sisa.md', out, 'utf8');
console.log(out);
