/* Memeriksa kelengkapan tiap halaman publik: skrip app.js, canonical, OG,
   kelas .reveal, dan tautan CSS. Semua halaman diperlakukan sama supaya
   halaman sekunder tidak ketinggalan fitur halaman utama. */
import { readdirSync, readFileSync } from 'node:fs';

const halaman = readdirSync('public')
  .filter((f) => f.endsWith('.html'))
  .sort();

const baris = [];
for (const f of halaman) {
  const t = readFileSync(`public/${f}`, 'utf8');
  const ada = (pola) => (t.match(pola) || []).length;
  baris.push({
    halaman: f,
    css: ada(/css\/app\.css/),
    app: ada(/js\/app\.js/),
    canon: ada(/rel="canonical"/),
    og: ada(/property="og:/),
    twitter: ada(/name="twitter:/),
    jsonld: ada(/application\/ld\+json/),
    reveal: ada(/class="[^"]*\breveal\b/g),
    skip: ada(/skip|lewati/i),
  });
}

const kolom = Object.keys(baris[0]);
const lebar = kolom.map((k) => Math.max(k.length, ...baris.map((b) => String(b[k]).length)));
const cetak = (v) => v.map((s, i) => String(s).padEnd(lebar[i])).join('  ');
console.log(cetak(kolom));
console.log(lebar.map((w) => '-'.repeat(w)).join('  '));
for (const b of baris) console.log(cetak(kolom.map((k) => b[k])));

const kurang = baris.filter((b) => !b.css || !b.canon || !b.og);
console.log(
  '\n' +
    (kurang.length
      ? 'KURANG dasar (css/canonical/og): ' + kurang.map((b) => b.halaman).join(', ')
      : 'Semua halaman punya css + canonical + og.')
);
const tanpaApp = baris.filter((b) => !b.app).map((b) => b.halaman);
console.log('tanpa app.js  :', tanpaApp.join(', ') || '-');
const tanpaReveal = baris.filter((b) => !b.reveal).map((b) => b.halaman);
console.log('tanpa .reveal :', tanpaReveal.join(', ') || '-');
