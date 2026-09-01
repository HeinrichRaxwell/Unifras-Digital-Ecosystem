/* Inventaris semua pemakaian SQL di auth-api + ppob-service, supaya port ke
   Postgres berdasar fakta, bukan tebakan. Mencari: jumlah query per berkas,
   placeholder gaya MySQL (?), dan sintaks yang tidak ada di Postgres. */
import { readdirSync, statSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const AKAR = 'D:/VsCode/Unifras-Project';
const TARGET = [
  'central-brain/auth-api/src',
  'ppob-service/src',
];

/* Pola yang WAJIB diubah saat pindah ke Postgres. */
const POLA = [
  ['placeholder ?',        /\?/g],
  ['ON DUPLICATE KEY',     /ON DUPLICATE KEY/gi],
  ['AUTO_INCREMENT',       /AUTO_INCREMENT/gi],
  ['insertId',             /\.insertId/g],
  ['affectedRows',         /\.affectedRows/g],
  ['backtick identifier',  /`[a-z_]+`/gi],
  ['NOW()',                /NOW\(\)/gi],
  ['LIMIT a,b',            /LIMIT\s+\d+\s*,\s*\d+/gi],
  ['destrukturisasi [rows]', /const\s*\[\s*rows/g],
  ['mysql2 import',        /require\(['"]mysql2/g],
];

function berkasJs(dir) {
  const out = [];
  for (const nama of readdirSync(dir)) {
    const p = join(dir, nama);
    if (statSync(p).isDirectory()) out.push(...berkasJs(p));
    else if (nama.endsWith('.js')) out.push(p);
  }
  return out;
}

let totalQuery = 0;
const ringkas = new Map();

for (const t of TARGET) {
  for (const berkas of berkasJs(join(AKAR, t))) {
    const isi = readFileSync(berkas, 'utf8');
    const q = (isi.match(/\b(?:pool|conn|connection|client|db)\.(?:execute|query)\s*\(/g) || []).length;
    const hit = [];
    for (const [nama, re] of POLA) {
      const n = (isi.match(re) || []).length;
      if (n) { hit.push(`${nama}:${n}`); ringkas.set(nama, (ringkas.get(nama) || 0) + n); }
    }
    if (q || hit.length) {
      totalQuery += q;
      console.log(`${String(q).padStart(3)} query  ${berkas.replace(AKAR + '/', '')}`);
      if (hit.length) console.log(`           ${hit.join('  ')}`);
    }
  }
}

console.log(`\n=== TOTAL ${totalQuery} pemanggilan query`);
console.log('=== pola yang harus diubah (akumulasi):');
for (const [k, v] of [...ringkas].sort((a, b) => b[1] - a[1])) {
  console.log(`   ${String(v).padStart(4)}  ${k}`);
}
