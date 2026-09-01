/* Audit kelengkapan halaman sekunder: fitur apa saja yang cuma ada di
   beranda dan tidak dipakai halaman lain. Bukan daftar bug, daftar kekurangan. */
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

const PUBLIC = path.resolve(import.meta.dirname, '..', 'public');

const CEK = [
  ['tahun-otomatis', /id="year"/],
  ['wordmark-svg', /data-wordmark|id="lg"/],
  ['animasi-reveal', /class="[^"]*\breveal\b/],
  ['tautan-dinamis', /data-link=/],
  ['app.js', /src="\/js\/app\.js"/],
  ['skip-link', /class="[^"]*skip|href="#main"/],
  ['nav-mobile', /id="nav-toggle"/],
  ['footer', /<footer/],
  ['og-image', /property="og:image"/],
  ['canonical', /rel="canonical"/],
];

const berkas = readdirSync(PUBLIC).filter((f) => f.endsWith('.html')).sort();
const lebar = Math.max(...CEK.map((c) => c[0].length));

const head = 'halaman'.padEnd(24) + CEK.map((c) => c[0].padEnd(16)).join('');
console.log(head);

for (const f of berkas) {
  const html = readFileSync(path.join(PUBLIC, f), 'utf8');
  const baris = CEK.map(([, re]) => (re.test(html) ? 'ada' : '-').padEnd(16));
  console.log(f.padEnd(24) + baris.join(''));
}
void lebar;
