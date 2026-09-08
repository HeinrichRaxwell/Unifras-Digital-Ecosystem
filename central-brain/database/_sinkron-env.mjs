/**
 * Sinkronkan kunci .env yang harus sama antar layanan, TANPA mencetak nilainya.
 *
 * Yang disalin dari central-brain/.env:
 *   INTERNAL_SERVICE_SECRET  (harus identik, dipakai untuk auth antar-layanan)
 *
 * Yang ditambahkan sebagai placeholder kalau belum ada:
 *   BANK_TOPUP_KODE / BANK_TOPUP_NOMOR / BANK_TOPUP_NAMA
 *   -> nilai nyata hanya founder yang punya; script ini TIDAK menebak.
 */

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const AKAR = 'D:/VsCode/Unifras-Project';

function baca(p) {
  return existsSync(p) ? readFileSync(p, 'utf8') : '';
}

function kunciDari(isi, nama) {
  const m = isi.match(new RegExp(`^${nama}=(.*)$`, 'm'));
  return m ? m[1] : null;
}

const brain = baca(join(AKAR, 'central-brain', '.env'));
const rahasia = kunciDari(brain, 'INTERNAL_SERVICE_SECRET');

if (!rahasia) {
  console.error('INTERNAL_SERVICE_SECRET tidak ada di central-brain/.env');
  process.exit(1);
}

const target = [
  join(AKAR, 'ppob-service', '.env'),
  join(AKAR, 'central-brain', 'auth-api', '.env'),
];

for (const p of target) {
  if (!existsSync(p)) {
    console.log(`  lewat  ${p} (tidak ada)`);
    continue;
  }

  let isi = readFileSync(p, 'utf8');
  const perubahan = [];

  const adaSekarang = kunciDari(isi, 'INTERNAL_SERVICE_SECRET');
  if (adaSekarang === null) {
    if (!isi.endsWith('\n')) isi += '\n';
    isi += `\n# Rahasia auth antar-layanan. WAJIB identik dengan central-brain/.env\nINTERNAL_SERVICE_SECRET=${rahasia}\n`;
    perubahan.push('INTERNAL_SERVICE_SECRET ditambahkan');
  } else if (adaSekarang !== rahasia) {
    isi = isi.replace(
      /^INTERNAL_SERVICE_SECRET=.*$/m,
      `INTERNAL_SERVICE_SECRET=${rahasia}`
    );
    perubahan.push('INTERNAL_SERVICE_SECRET diselaraskan');
  } else {
    perubahan.push('INTERNAL_SERVICE_SECRET sudah cocok');
  }

  /* Rekening tujuan top-up: hanya untuk ppob-service. */
  if (p.includes('ppob-service')) {
    const bank = [
      ['BANK_TOPUP_KODE', ''],
      ['BANK_TOPUP_NOMOR', ''],
      ['BANK_TOPUP_NAMA', ''],
      ['BANK_TOPUP_JAM_KEDALUWARSA', '24'],
    ];
    let blok = '';
    for (const [k, bawaan] of bank) {
      if (kunciDari(isi, k) === null) {
        blok += `${k}=${bawaan}\n`;
      }
    }
    if (blok) {
      if (!isi.endsWith('\n')) isi += '\n';
      isi +=
        '\n# Rekening tujuan top-up seller (mutasi bank + kode unik).\n' +
        '# KOSONG = jalur manual_bank otomatis nonaktif. Isi tiga baris pertama\n' +
        '# dengan data rekening perusahaan yang sebenarnya.\n' +
        blok;
      perubahan.push('placeholder BANK_TOPUP_* ditambahkan');
    }
  }

  writeFileSync(p, isi, 'utf8');
  console.log(`  ok     ${p.replace(AKAR, '.')}: ${perubahan.join(', ')}`);
}
