/* Sinkronkan blok JSON-LD di SEMUA halaman HTML publik ke schema terbaru
 * dari company.js (mengikuti LANDING_PAGE_V3_SPEC §9: services hanya Live/Beta).
 * Blok JSON-LD index.html sudah benar (disuntik build-seo). Halaman lain
 * masih memuat schema lama dengan klaim terlarang ("grosir", 3 Service, PPOB). */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC = path.join(__dirname, '..', 'public');
const indexPath = path.join(PUBLIC, 'index.html');

const indexHtml = fs.readFileSync(indexPath, 'utf8');
const match = indexHtml.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
if (!match) {
  console.error('Blok JSON-LD tidak ditemukan di index.html');
  process.exit(1);
}
const block = match[0];

const pages = fs.readdirSync(PUBLIC).filter((f) => f.endsWith('.html') && f !== 'index.html');
let diubah = 0;
for (const f of pages) {
  const p = path.join(PUBLIC, f);
  let html = fs.readFileSync(p, 'utf8');
  if (/<script type="application\/ld\+json">[\s\S]*?<\/script>/.test(html)) {
    html = html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, block);
    fs.writeFileSync(p, html, 'utf8');
    diubah++;
    console.log('disinkron', f);
  }
}
console.log(`Selesai: ${diubah} halaman disinkronkan.`);
