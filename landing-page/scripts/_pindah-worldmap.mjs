/* Pindahkan D:/VsCode/world-economy-map ke dalam repo Unifras-Project sebagai
   worldmap-service, supaya semua layanan hidup di satu repo.

   Yang TIDAK dibawa:
     node_modules/  .next/   -> hasil build, bisa dipasang ulang
     ref/           164 MB + .git sendiri (kloning proyek pihak ketiga)
     .env.local     berisi kredensial nyata
   Sisanya dibawa apa adanya. */
import fs from 'node:fs';
import path from 'node:path';

const ASAL = 'D:/VsCode/world-economy-map';
const TUJUAN = 'D:/VsCode/Unifras-Project/worldmap-service';

const LEWATI = new Set(['node_modules', '.next', 'ref', '.git', '.env.local']);

let berkas = 0;
let bytes = 0;
const dilewati = [];

function salin(dariDir, keDir, dalam = '') {
  fs.mkdirSync(keDir, { recursive: true });
  for (const entri of fs.readdirSync(dariDir, { withFileTypes: true })) {
    if (LEWATI.has(entri.name)) {
      dilewati.push(path.posix.join(dalam, entri.name));
      continue;
    }
    const dari = path.join(dariDir, entri.name);
    const ke = path.join(keDir, entri.name);
    if (entri.isDirectory()) {
      salin(dari, ke, path.posix.join(dalam, entri.name));
    } else if (entri.isFile()) {
      fs.copyFileSync(dari, ke);
      berkas += 1;
      bytes += fs.statSync(ke).size;
    }
  }
}

if (fs.existsSync(TUJUAN)) {
  console.error(`${TUJUAN} sudah ada — hapus dulu kalau mau menyalin ulang.`);
  process.exit(1);
}

salin(ASAL, TUJUAN);

console.log(`disalin: ${berkas} berkas, ${(bytes / 1024 / 1024).toFixed(1)} MB`);
console.log(`dilewati: ${dilewati.join(', ')}`);
