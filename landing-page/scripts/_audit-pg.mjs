/* Inventaris SELURUH sintaks khas MySQL yang akan pecah di Postgres.
   Tujuan: port berdasar fakta, bukan tebakan. Output dipakai jadi daftar kerja. */
import { readdirSync, statSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const AKAR = 'D:/VsCode/Unifras-Project';
const TARGET = [
  'central-brain/auth-api/src',
  'central-brain/workers',
  'ppob-service/src',
  'landing-page/src',
  'landing-page/server.js',
];

function berkasJs(p) {
  const out = [];
  let st;
  try { st = statSync(p); } catch { return out; }
  if (st.isFile()) return p.endsWith('.js') ? [p] : [];
  for (const nama of readdirSync(p)) {
    if (nama === 'node_modules') continue;
    out.push(...berkasJs(join(p, nama)));
  }
  return out;
}

const POLA = {
  'placeholder ?':            /\?/g,
  'ON DUPLICATE KEY':         /ON\s+DUPLICATE\s+KEY/gi,
  'DATE_SUB / DATE_ADD':      /DATE_(SUB|ADD)\s*\(/gi,
  'INTERVAL n UNIT':          /INTERVAL\s+\d+\s+(HOUR|DAY|MINUTE|SECOND|MONTH|YEAR)/gi,
  'IF( )':                    /\bIF\s*\([^)]*,/gi,
  'IFNULL':                   /\bIFNULL\s*\(/gi,
  'string kutip-ganda':       /=\s*"[A-Za-z_]+"|,\s*"[A-Z_]+"\s*\)/g,
  'backtick identifier':      /`[a-z_]+`/g,
  'insertId':                 /\.insertId/g,
  'affectedRows':             /affectedRows/g,
  'ER_DUP_ENTRY':             /ER_DUP_ENTRY/g,
  'ER_ lain':                 /ER_(?!DUP_ENTRY)[A-Z_]+/g,
  'lintas-database db_x.':    /\bdb_(users|ppob|news|saas_app1)\./g,
  'AUTO_INCREMENT':           /AUTO_INCREMENT/gi,
  'LIMIT a,b':                /LIMIT\s+\d+\s*,\s*\d+/gi,
  'GROUP_CONCAT':             /GROUP_CONCAT/gi,
  'REPLACE INTO':             /REPLACE\s+INTO/gi,
  'JSON_ fungsi':             /JSON_[A-Z_]+\s*\(/gi,
  'UNIX_TIMESTAMP':           /UNIX_TIMESTAMP/gi,
  'mysql2 import':            /require\(['"]mysql2/g,
};

const total = {};
const rinci = {};
let jumlahBerkas = 0;

for (const t of TARGET) {
  for (const berkas of berkasJs(join(AKAR, t))) {
    jumlahBerkas++;
    const isi = readFileSync(berkas, 'utf8');
    const rel = relative(AKAR, berkas).replace(/\\/g, '/');
    for (const [nama, pola] of Object.entries(POLA)) {
      const cocok = isi.match(pola);
      if (!cocok) continue;
      total[nama] = (total[nama] || 0) + cocok.length;
      (rinci[nama] ||= []).push(`${rel} (${cocok.length})`);
    }
  }
}

console.log(`berkas .js dipindai: ${jumlahBerkas}\n`);
console.log('=== RINGKASAN POLA MySQL YANG HARUS DITANGANI ===');
for (const [nama, n] of Object.entries(total).sort((a, b) => b[1] - a[1])) {
  console.log(`${String(n).padStart(5)}  ${nama}`);
}
console.log('\n=== RINCI (selain placeholder ?) ===');
for (const [nama, daftar] of Object.entries(rinci)) {
  if (nama === 'placeholder ?') continue;
  console.log(`\n[${nama}]`);
  for (const d of daftar) console.log(`  ${d}`);
}
