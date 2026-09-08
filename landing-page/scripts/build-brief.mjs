/**
 * Product Brief pages — untuk produk berstatus "Dalam perencanaan".
 *
 * Alasan berkas ini ada: kartu produk perencanaan di beranda TETAP bisa diklik,
 * tapi tidak boleh mendarat di halaman kosong atau tulisan "coming soon". Yang
 * dikirim adalah pernyataan arah: apa yang sedang dirancang, dan pengakuan jujur
 * bahwa layanannya belum dibuka. Tidak ada chart kosong, angka pasar
 * placeholder, kartu harga palsu, jumlah pengguna palsu, atau tombol "coba
 * sekarang" yang berujung nihil.
 *
 * Nav + footer disalin dari about.html supaya kerangka halaman tidak bercabang.
 * Jalankan lewat: npm run brief
 */
import fs from 'node:fs';
import path from 'node:path';

const AKAR = path.resolve(import.meta.dirname, '..');
const PUBLIC_DIR = path.join(AKAR, 'public');

const sumber = fs.readFileSync(path.join(PUBLIC_DIR, 'about.html'), 'utf8');

const potong = (mulai, akhir) => {
  const i = sumber.indexOf(mulai);
  const j = sumber.indexOf(akhir, i);
  if (i < 0 || j < 0) throw new Error(`penanda tidak ketemu: ${mulai}`);
  return sumber.slice(i, j + akhir.length);
};

// id gradient di nav bertabrakan kalau dipakai apa adanya di halaman lain.
const NAV = potong('<!-- Top Navbar -->', '</nav>').replaceAll('lg-about', 'lg-brief');
const FOOTER = potong('<footer', '</footer>');

const HALAMAN = [
  {
    berkas: 'produk-saas.html',
    slug: 'saas',
    judul: 'UNIFRAS Bisnis',
    ringkas:
      'Sistem pengelolaan usaha terpusat untuk pelaku UMKM dan merchant: kasir digital, pembukuan otomatis, dan manajemen inventaris.',
    deskripsiMeta:
      'Arah pengembangan UNIFRAS Bisnis: sistem manajemen operasional usaha terintegrasi. Sedang dalam tahap pengembangan aktif.',
    rancangan: [
      'Aplikasi kasir digital (Point of Sale) yang ringan dan dapat diakses dari smartphone, tablet, maupun komputer',
      'Pencatatan pembukuan otomatis yang langsung tersinkronisasi dengan penerimaan pembayaran QRIS dan transfer',
      'Manajemen stok barang dan persediaan multi-outlet dengan laporan berkala',
      'Laporan keuangan terstandar untuk memantau arus kas dan margin laba usaha secara transparan',
    ],
  },

  {
    berkas: 'produk-berita.html',
    slug: 'berita',
    judul: 'UNIFRAS News',
    ringkas:
      'Kanal informasi yang menempatkan bacaan dan kebutuhan transaksi harian dalam satu alur.',
    deskripsiMeta:
      'Arah pengembangan UNIFRAS News: kanal informasi yang terhubung dengan layanan transaksi UNIFRAS. Belum dibuka untuk publik.',
    rancangan: [
      'Kanal artikel dengan struktur editorial yang jelas dan sumber yang dapat ditelusuri',
      'Keterhubungan dengan UnifrasCell, sehingga kebutuhan transaksi bisa diselesaikan tanpa berpindah tempat',
      'Penataan topik yang mengikuti kebutuhan pembaca Indonesia, bukan sekadar agregasi',
    ],
  },
  {
    berkas: 'produk-market.html',
    slug: 'market',
    judul: 'UNIFRAS Market',
    ringkas:
      'Market intelligence untuk membaca perubahan ekonomi dan pasar dengan lebih terarah.',
    deskripsiMeta:
      'Arah pengembangan UNIFRAS Market dan World Intelligence Map: market intelligence berbasis sumber data yang jelas. Belum dibuka untuk publik.',
    rancangan: [
      'Ringkasan kondisi pasar yang bisa dibaca cepat',
      'Data ekonomi dan indikator utama dengan sumber yang disebutkan',
      'Analisis saham IDX untuk pengguna yang membutuhkan konteks lebih dalam',
      'World Intelligence Map sebagai lapisan data global',
    ],
  },
];

const KEPALA = ({ judul, deskripsiMeta, slug }) => `<!DOCTYPE html>
<html class="dark" lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${judul} — Arah Pengembangan | UNIFRAS</title>
<meta name="description" content="${deskripsiMeta}">
<meta name="theme-color" content="#0A1128">
<meta name="robots" content="index,follow">
<meta property="og:type" content="website">
<meta property="og:site_name" content="UNIFRAS">
<meta property="og:locale" content="id_ID">
<meta property="og:title" content="${judul} — Arah Pengembangan | UNIFRAS">
<meta property="og:description" content="${deskripsiMeta}">
<meta property="og:url" content="https://unifras.com/produk/${slug}">
<meta property="og:image" content="https://unifras.com/assets/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="https://unifras.com/produk/${slug}">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;900&display=swap" rel="stylesheet">
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,300,0,0&display=swap" rel="stylesheet">
<link href="/css/app.css" rel="stylesheet">
<noscript><style>.material-symbols-outlined{visibility:visible}</style></noscript>
</head>
<body class="bg-brand-navy min-h-screen text-on-surface font-sans antialiased">
<div class="bg-noise" aria-hidden="true"></div>
`;

const ISI = (h) => `
<main>
  <!-- Hero brief: navy (otoritas), satu status, tanpa CTA transaksi. -->
  <section class="section relative overflow-hidden">
    <div class="container-max relative z-10 max-w-3xl">
      <span class="badge-status badge-planned mb-5 inline-flex">Dalam perencanaan</span>
      <h1 class="mb-5 text-headline-lg-mobile font-bold tracking-[-0.01em] text-white md:text-headline-xl">${h.judul}</h1>
      <p class="text-body-md text-on-surface-variant md:text-body-lg">${h.ringkas}</p>
    </div>
  </section>

  <!-- Badan halaman terang: isinya penjelasan, jadi harus mudah dibaca. -->
  <section class="section section-light">
    <div class="container-max max-w-3xl">
      <h2 class="mb-6 text-headline-lg-mobile font-bold tracking-[-0.01em] md:text-headline-lg">Yang sedang kami rancang</h2>
      <ul class="mb-10 flex flex-col gap-4">
        ${h.rancangan
          .map(
            (item) => `<li class="card-light body-on-light flex items-start gap-3 text-body-md">
          <span class="material-symbols-outlined icon-action shrink-0 text-[20px]" aria-hidden="true">check</span>
          <span>${item}</span>
        </li>`
          )
          .join('\n        ')}
      </ul>

      <!-- Pengakuan status. Tidak menjanjikan tanggal, karena komitmen
           operasionalnya belum ada. -->
      <div class="note-warning rounded-xl p-gutter">
        <p class="text-body-md">
          Saat ini layanan belum dibuka untuk publik. Kami akan mengumumkan akses ketika fondasi produk dan kualitas datanya sudah siap.
        </p>
      </div>

      <div class="mt-10 flex flex-wrap gap-4">
        <a class="btn-primary px-6 py-3 text-label-md" href="/">Kembali ke UNIFRAS</a>
        <a class="link-action inline-flex items-center gap-1.5 self-center text-label-md" href="/#ekosistem">Lihat produk yang sudah tersedia</a>
      </div>
    </div>
  </section>
</main>
`;

for (const h of HALAMAN) {
  const html = `${KEPALA(h)}${NAV}${ISI(h)}${FOOTER}
<script src="/js/app.js" defer></script>
</body>
</html>
`;
  const tujuan = path.join(PUBLIC_DIR, h.berkas);
  fs.writeFileSync(tujuan, html, 'utf8');
  console.log(`tulis ${h.berkas} (${html.length} bytes) → /produk/${h.slug}`);
}
