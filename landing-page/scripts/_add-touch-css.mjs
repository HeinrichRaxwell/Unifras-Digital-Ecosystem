/* Perluas jangkauan perbaikan sentuh ke semua perangkat layar sentuh
   (termasuk tablet 768-1024px), bukan hanya lebar <=767px. */
import { readFileSync, writeFileSync } from 'node:fs';

const P = 'src/styles.css';
let css = readFileSync(P, 'utf8');

const TANDA = '/* ==== Sasaran sentuh untuk semua perangkat sentuh ==== */';
if (css.includes(TANDA)) {
  console.log('Lapisan sentuh tablet sudah ada.');
  process.exit(0);
}

const tambahan = `

${TANDA}

/* Tablet (768-1024px) tetap perangkat sentuh, tapi tidak tercakup oleh
   media query max-width:767px. pointer:coarse menangkap semua layar sentuh
   apa pun lebarnya, tanpa mengubah tampilan pengguna tetikus. */
@media (pointer: coarse) {
  a[href]:not(.dot):not(.sr-only),
  button:not(.dot),
  [role='button'] {
    min-height: 44px;
  }

  p a[href],
  li a[href],
  span a[href],
  label a[href],
  a[href]:has(> .material-symbols-outlined) {
    min-height: 0;
  }

  /* Tautan dalam kalimat cukup diberi ruang sentuh vertikal. */
  p a[href],
  li a[href],
  span a[href],
  label a[href] {
    display: inline;
    padding-block: 0.4rem;
  }

  a[href]:has(> .material-symbols-outlined) {
    display: inline-flex;
    flex-direction: row;
    align-items: center;
    gap: 0.375rem;
    min-height: 32px;
    white-space: nowrap;
  }

  [data-toggle-pwd] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    min-width: 44px;
    height: 44px;
  }

  input[type='checkbox'],
  input[type='radio'] {
    width: 20px;
    height: 20px;
    min-width: 20px;
  }

  a[data-link='home'] {
    min-height: 44px;
    display: inline-flex;
    align-items: center;
  }

  /* Judul panjang di halaman kebijakan: dibiarkan mengalir, bukan dipaksa
     satu baris, supaya tidak melebar melewati layar. */
  a[href] {
    overflow-wrap: anywhere;
  }
}
`;

writeFileSync(P, css + tambahan);
console.log('Lapisan sasaran sentuh (pointer:coarse) ditambahkan.');
