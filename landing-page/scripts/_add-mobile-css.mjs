/* Tambahkan lapisan perbaikan tampilan ponsel di akhir styles.css.
   Ditempel di akhir supaya menang tanpa perlu !important berlebihan. */
import { readFileSync, writeFileSync } from 'node:fs';

const P = 'src/styles.css';
let css = readFileSync(P, 'utf8');

const TANDA = '/* ==== Perbaikan tampilan ponsel ==== */';
if (css.includes(TANDA)) {
  console.log('Lapisan ponsel sudah ada, tidak ditambah dua kali.');
  process.exit(0);
}

const tambahan = `

${TANDA}

/* Sumber luapan mendatar yang terukur di 360px: bentuk dekoratif berukuran
   500-800px dengan offset negatif. Wadahnya dipaksa memotong, dan halaman
   tidak pernah boleh digeser ke samping. */
html,
body {
  overflow-x: hidden;
  max-width: 100%;
}

section,
header,
footer,
main {
  overflow-x: clip;
}

/* Bentuk dekoratif tidak boleh ikut mengukur lebar halaman. */
[aria-hidden='true'].absolute,
[aria-hidden='true'] > .absolute {
  pointer-events: none;
}

@media (max-width: 767px) {
  /* Sasaran sentuh: hasil ukur menunjukkan tinggi 16-24px pada tautan teks
     dan tombol ikon. WCAG 2.5.8 meminta minimal 24px, panduan platform 44px.
     Yang dinaikkan hanya kontrol yang benar-benar disentuh. */
  a[href]:not(.dot):not(.sr-only),
  button:not(.dot),
  [role='button'] {
    min-height: 44px;
  }

  /* Tautan yang berada di dalam kalimat tidak perlu ikut membesar, cukup
     diberi ruang sentuh lewat padding vertikal. */
  p a[href],
  li a[href],
  span a[href],
  label a[href] {
    min-height: 0;
    display: inline;
    padding-block: 0.35rem;
  }

  /* Tombol lihat kata sandi: terukur 18x24 dan 64x24, terlalu tipis. */
  [data-toggle-pwd] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    min-width: 44px;
    height: 44px;
    right: 0.25rem;
  }

  /* Wordmark di bilah atas: terukur 199-215px lebar tapi hanya 28-32px
     tinggi, sehingga sulit disentuh dan mudah salah tekan. */
  a[data-link='home'],
  a[aria-label*='UNIFRAS'] {
    min-height: 44px;
    display: inline-flex;
    align-items: center;
  }

  /* Teks terkecil yang terukur 11px dinaikkan ke 12px agar tetap terbaca
     di layar kecil tanpa mengubah hierarki tipografi. */
  .text-label-sm,
  .text-\\[11px\\] {
    font-size: 0.75rem;
  }

  /* Judul tautan panjang di halaman kebijakan sering melebar melewati layar. */
  a[href] {
    overflow-wrap: anywhere;
  }

  /* Bilah atas pada 360px: dua tombol berdampingan mendorong keluar layar. */
  .nav-actions {
    gap: 0.5rem;
  }
}

/* Ruang aman perangkat berlekuk (notch) supaya konten tidak tertutup. */
@supports (padding: max(0px)) {
  @media (max-width: 767px) {
    body > nav:not(.scroll-dots),
    footer {
      padding-left: max(1rem, env(safe-area-inset-left));
      padding-right: max(1rem, env(safe-area-inset-right));
    }
  }
}
`;

writeFileSync(P, css + tambahan);
console.log('Lapisan perbaikan ponsel ditambahkan ke src/styles.css');
