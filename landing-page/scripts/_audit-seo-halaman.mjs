/* Kelengkapan SEO + skrip per halaman. Kekurangan di satu halaman
   biasanya tak terlihat karena halaman lain benar. */
import { readdirSync, readFileSync } from 'node:fs';

const berkas = readdirSync('public').filter((f) => f.endsWith('.html'));
const kolom = [
  ['title', /<title>[^<]+<\/title>/],
  ['desc', /<meta\s+name="description"/],
  ['canon', /rel="canonical"/],
  ['og:title', /property="og:title"/],
  ['og:desc', /property="og:description"/],
  ['og:image', /property="og:image"/],
  ['twitter', /name="twitter:card"/],
  ['app.js', /js\/app\.js/],
  ['lang=id', /<html[^>]+lang="id"/],
  ['viewport', /name="viewport"/],
];

const lebar = Math.max(...berkas.map((f) => f.length));
console.log('halaman'.padEnd(lebar) + '  ' + kolom.map(([n]) => n).join(' '));

const kurang = {};
for (const f of berkas) {
  const html = readFileSync(`public/${f}`, 'utf8');
  const tanda = kolom.map(([nama, pola]) => {
    const ada = pola.test(html);
    if (!ada) (kurang[f] ||= []).push(nama);
    return (ada ? '✓' : '✗').padEnd(nama.length);
  });
  console.log(f.padEnd(lebar) + '  ' + tanda.join(' '));
}

console.log('\n--- kekurangan ---');
const daftar = Object.entries(kurang);
if (!daftar.length) console.log('  tidak ada');
for (const [f, k] of daftar) console.log(`  ${f}: ${k.join(', ')}`);
