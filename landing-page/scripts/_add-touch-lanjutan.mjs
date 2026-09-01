/* Sisa temuan audit sentuh yang benar-benar di bawah ambang WCAG 2.5.8 (24px):
   tautan di dalam kalimat pada halaman auth (tinggi 17px) dan label footer 11px.
   Ditambahkan sebagai lapisan terakhir supaya tidak tertimpa aturan sebelumnya. */
import { readFileSync, writeFileSync } from 'node:fs';

const BERKAS = 'src/styles.css';
const PENANDA = '/* lapisan-sentuh-lanjutan */';

let css = readFileSync(BERKAS, 'utf8');
if (css.includes(PENANDA)) {
  console.log('Lapisan sudah ada, tidak ditambah dua kali.');
  process.exit(0);
}

const tambahan = `
${PENANDA}
@media (pointer: coarse) {
  /* Tautan dalam kalimat harus tetap segaris dengan teks, jadi tingginya
     dinaikkan lewat padding, bukan display:block. */
  p a:not(.btn-primary):not(.btn-ghost),
  li a:not(.btn-primary):not(.btn-ghost),
  label a,
  div a:not([class*='btn']):not(.nav-link):not([aria-label]) {
    min-height: 24px;
    padding-block: 0.25rem;
    display: inline-block;
  }
}

/* Ukuran teks terkecil di antarmuka: 12px. Di bawah itu sulit dibaca pada
   layar kecil dan gagal audit keterbacaan. */
.text-label-sm,
footer .text-label-sm {
  font-size: max(0.75rem, 12px);
}
`;

writeFileSync(BERKAS, css + tambahan);
console.log(`Lapisan ditambahkan (${tambahan.trim().split('\n').length} baris).`);
