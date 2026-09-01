/* Cari literal SQL yang pakai kutip ganda ("aktif") — di MySQL itu string,
   di Postgres itu NAMA KOLOM, jadi wajib jadi kutip tunggal. */
import { readdirSync, statSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const AKAR = 'D:/VsCode/Unifras-Project';
const TARGET = ['central-brain/auth-api/src', 'ppob-service/src'];

function berkasJs(dir) {
  const out = [];
  for (const nama of readdirSync(dir)) {
    const p = join(dir, nama);
    if (statSync(p).isDirectory()) out.push(...berkasJs(p));
    else if (nama.endsWith('.js')) out.push(p);
  }
  return out;
}

/* Baris yang mengandung SQL dan kutip ganda di dalamnya. */
const KATA_SQL = /\b(SELECT|INSERT|UPDATE|DELETE|WHERE|SET|VALUES|FROM|AND|OR)\b/i;

for (const t of TARGET) {
  for (const berkas of berkasJs(join(AKAR, t))) {
    const baris = readFileSync(berkas, 'utf8').split(/\r?\n/);
    baris.forEach((b, i) => {
      if (!KATA_SQL.test(b)) return;
      /* cari "..." yang berada di dalam string SQL (bukan pembungkus JS) */
      if (/=\s*"[^"]*"|IN\s*\(\s*"|,\s*"[A-Z_]+"/.test(b)) {
        console.log(`${berkas.replace(AKAR + '/', '')}:${i + 1}`);
        console.log(`    ${b.trim()}`);
      }
    });
  }
}
console.log('--- selesai');
