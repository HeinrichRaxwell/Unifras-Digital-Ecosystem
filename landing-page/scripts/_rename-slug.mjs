/* Sekali pakai: mengubah alamat halaman fungsional ke bahasa Inggris.
   Hanya menyentuh token beralamat (dengan garis miring) supaya kata
   "masuk"/"daftar" dalam kalimat biasa tidak ikut berubah. */
import { readFileSync, writeFileSync, readdirSync, existsSync, renameSync } from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');

const GANTI = [
  [/\/masuk\b/g, '/login'],
  [/\/daftar\b/g, '/register'],
  [/\/tentang\b/g, '/about'],
  [/\/kontak\b/g, '/contact'],
  [/\bkontak\.html\b/g, 'contact.html'],
];

const target = [];
for (const dir of ['public', 'src', 'scripts']) {
  const abs = path.join(ROOT, dir);
  for (const f of readdirSync(abs)) {
    if (/\.(html|js|mjs)$/.test(f) && f !== '_rename-slug.mjs') target.push(path.join(abs, f));
  }
}

let ubah = 0;
for (const f of target) {
  const asli = readFileSync(f, 'utf8');
  let baru = asli;
  for (const [re, to] of GANTI) baru = baru.replace(re, to);
  if (baru !== asli) {
    writeFileSync(f, baru);
    ubah++;
    console.log(`ubah  ${path.relative(ROOT, f)}`);
  }
}

/* Berkas hasil build ikut diganti namanya supaya tidak ada dua versi. */
const lama = path.join(ROOT, 'public', 'kontak.html');
const baruNama = path.join(ROOT, 'public', 'contact.html');
if (existsSync(lama)) {
  renameSync(lama, baruNama);
  console.log('ganti nama  public/kontak.html -> public/contact.html');
}

console.log(`\n${ubah} berkas diubah`);
