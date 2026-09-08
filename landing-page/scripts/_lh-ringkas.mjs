/* Ringkasan satu baris per halaman: skor + daftar audit binary yang gagal.
   Dipakai _lh-halaman.sh untuk 7 halaman sekaligus — output harus pendek,
   kalau tidak hasilnya tenggelam dan tidak ada yang benar-benar dibaca. */
import { readFileSync } from 'node:fs';

const berkas = process.argv[2];
const label = process.argv[3] || berkas;

let r;
try {
  r = JSON.parse(readFileSync(berkas, 'utf8'));
} catch {
  console.log(`${label.padEnd(22)} GAGAL BACA (lighthouse tidak menghasilkan JSON)`);
  process.exit(0);
}

if (r.runtimeError) {
  console.log(`${label.padEnd(22)} RUNTIME ERROR ${r.runtimeError.code}`);
  process.exit(0);
}

const nilai = (k) => {
  const c = r.categories[k];
  return c && c.score !== null ? Math.round(c.score * 100) : '--';
};

// Audit yang gagal dan BERBOBOT. valid-source-maps berbobot 0 di
// best-practices, jadi menampilkannya cuma bikin panik tanpa sebab.
const rusak = [];
for (const k of ['accessibility', 'best-practices', 'seo']) {
  const c = r.categories[k];
  if (!c) continue;
  for (const ref of c.auditRefs) {
    const a = r.audits[ref.id];
    if (a && a.score !== null && a.score < 1 && (ref.weight || 0) > 0) {
      rusak.push(`${ref.id}(${ref.weight})`);
    }
  }
}

const ringkas = `a11y ${String(nilai('accessibility')).padStart(3)} bp ${String(
  nilai('best-practices')
).padStart(3)} seo ${String(nilai('seo')).padStart(3)}`;

console.log(
  `${label.padEnd(22)} ${ringkas}  ${rusak.length ? 'GAGAL: ' + rusak.join(' ') : 'bersih'}`
);
