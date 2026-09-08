/**
 * Hapus tiga fungsi render yang sudah tak dipanggil lagi setelah panel
 * "Status sumber data", "Kalender ekonomi", dan "Berita pasar" dibuang dari
 * index.html. Rentangnya baris 605..765 (1-indexed):
 *   605  /* ---------- Status sumber data WorldMap ---------- *\/
 *   ...  renderWorldMap, renderCalendar, renderNews
 *   765  };   <- penutup renderNews
 *
 * Dikerjakan lewat skrip supaya batas rentang diverifikasi dulu, bukan
 * tebak-tebakan patch teks 160 baris.
 */
import fs from 'node:fs';

const BERKAS = 'public/js/app.js';
const MULAI = 605; // 1-indexed
const AKHIR = 765;

const asli = fs.readFileSync(BERKAS, 'utf8');
const eol = asli.includes('\r\n') ? '\r\n' : '\n';
const baris = asli.split(/\r?\n/);

// --- verifikasi batas sebelum memotong ---
const pertama = baris[MULAI - 1];
const terakhir = baris[AKHIR - 1];
const sesudah = baris[AKHIR]; // harus baris kosong

const cek = [
  ['baris 605 = komentar WorldMap', /Status sumber data WorldMap/.test(pertama)],
  ['baris 765 = penutup fungsi', terakhir.trim() === '};'],
  ['baris 766 kosong', sesudah.trim() === ''],
  ['renderNews ada di rentang', /const renderNews/.test(baris.slice(MULAI - 1, AKHIR).join('\n'))],
  ['renderCalendar ada di rentang', /const renderCalendar/.test(baris.slice(MULAI - 1, AKHIR).join('\n'))],
];

let gagal = 0;
for (const [nama, ok] of cek) {
  console.log(`  ${ok ? 'ok  ' : 'GAGAL'} ${nama}`);
  if (!ok) gagal++;
}
if (gagal) {
  console.error(`\n${gagal} verifikasi gagal — tidak ada yang dipotong.`);
  process.exit(1);
}

// --- potong ---
const baru = [...baris.slice(0, MULAI - 1), ...baris.slice(AKHIR)];
const hasil = baru.join(eol);

// --- pastikan tak ada rujukan tersisa ---
const sisa = ['renderWorldMap', 'renderCalendar', 'renderNews', "wm-badge", "cal-badge", "news-badge"]
  .filter((n) => hasil.includes(n));
if (sisa.length) {
  console.error(`\nMasih ada rujukan tersisa: ${sisa.join(', ')} — dibatalkan.`);
  process.exit(1);
}

fs.writeFileSync(BERKAS, hasil, 'utf8');
console.log(`\n${baris.length} baris → ${baru.length} baris (${baris.length - baru.length} dihapus)`);
