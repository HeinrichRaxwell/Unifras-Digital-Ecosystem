/* Setiap URL aset yang dirujuk halaman diuji ke server nyata.
   Rujukan yang 404 = ikon/gambar hilang di browser pengguna. */
const L = 'http://127.0.0.1:3001';
import { readdirSync, readFileSync } from 'node:fs';

const halaman = readdirSync('public').filter((f) => f.endsWith('.html'));
const rujukan = new Map(); // url -> halaman yang merujuk

for (const f of halaman) {
  const html = readFileSync(`public/${f}`, 'utf8');
  const pola = /(?:href|src|content)="(\/[^"]+\.(?:png|ico|svg|webp|jpg|jpeg|css|js|json|webmanifest|txt|xml))"/g;
  const absolut = /(?:content)="(https:\/\/unifras\.com\/[^"]+\.(?:png|jpg|webp|svg))"/g;
  for (const m of html.matchAll(pola)) {
    if (!rujukan.has(m[1])) rujukan.set(m[1], []);
    rujukan.get(m[1]).push(f);
  }
  for (const m of html.matchAll(absolut)) {
    const jalur = m[1].replace('https://unifras.com', '');
    if (!rujukan.has(jalur)) rujukan.set(jalur, []);
    rujukan.get(jalur).push(`${f} (og/absolut)`);
  }
}

console.log(`${rujukan.size} aset unik dirujuk oleh ${halaman.length} halaman\n`);

const hilang = [];
for (const [url, pemakai] of [...rujukan].sort()) {
  let status = 0;
  try {
    const r = await fetch(L + url, { signal: AbortSignal.timeout(5000) });
    status = r.status;
  } catch (e) {
    status = 0;
  }
  const ok = status === 200;
  if (!ok) hilang.push({ url, status, pemakai });
  console.log(`  ${ok ? 'OK  ' : 'HILANG'} ${status || 'ERR'} ${url}${ok ? '' : `  <- ${[...new Set(pemakai)].join(', ')}`}`);
}

console.log(`\nTotal hilang: ${hilang.length}`);
if (hilang.length) {
  console.log('\nHarus dibuat:');
  for (const h of hilang) console.log(`  public${h.url}`);
}
