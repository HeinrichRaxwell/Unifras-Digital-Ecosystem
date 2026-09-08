// Inventaris warna: kumpulkan SEMUA nilai hex + rgb() yang benar-benar dipakai,
// per file, supaya migrasi ke #3B4574 tidak meninggalkan sisa warna lama.
import { readFileSync } from 'node:fs';
import { globSync } from 'node:fs';

const files = [
  'src/styles.css',
  'tailwind.config.js',
  'public/index.html',
  'public/js/app.js',
  'public/produk-berita.html',
  'public/produk-market.html',
  'scripts/build-brief.mjs',
  'scripts/build-legal.mjs',
  'scripts/build-head.mjs',
  'scripts/build-globe.mjs',
  'scripts/build-penanda.mjs',
];

const tally = new Map();
for (const f of files) {
  let src;
  try { src = readFileSync(f, 'utf8'); } catch { continue; }
  const hexes = src.match(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g) || [];
  const rgbs = src.match(/rgba?\([^)]*\)/g) || [];
  for (const h of hexes) {
    const key = h.toLowerCase();
    if (!tally.has(key)) tally.set(key, new Map());
    const per = tally.get(key);
    per.set(f, (per.get(f) || 0) + 1);
  }
  // rgb() dilaporkan terpisah, hanya yang mengandung komponen biru dominan
  for (const r of rgbs) {
    const nums = (r.match(/[\d.]+/g) || []).map(Number);
    if (nums.length >= 3 && nums[2] > nums[0] && nums[2] > 40) {
      const key = 'rgb:' + nums.slice(0, 3).join(',');
      if (!tally.has(key)) tally.set(key, new Map());
      const per = tally.get(key);
      per.set(f, (per.get(f) || 0) + 1);
    }
  }
}

const rows = [...tally.entries()]
  .map(([color, per]) => ({ color, total: [...per.values()].reduce((a, b) => a + b, 0), per }))
  .sort((a, b) => b.total - a.total);

console.log('warna'.padEnd(22), 'total  sebaran');
for (const r of rows) {
  const spread = [...r.per.entries()].map(([f, n]) => `${f.replace(/^(src|public|scripts)\//, '')}:${n}`).join(' ');
  console.log(r.color.padEnd(22), String(r.total).padStart(4), '  ', spread);
}
console.log('\nTOTAL warna unik:', rows.length);
