/**
 * Product Brief pages — untuk produk berstatus "Sedang dibangun" & "Dalam perencanaan".
 *
 * Desain Dark Slate Glassmorphism & Plus Jakarta Sans yang selaras dengan seluruh ekosistem UNIFRAS.
 *
 * Jalankan lewat: npm run brief
 */
import fs from 'node:fs';
import path from 'node:path';

const AKAR = path.resolve(import.meta.dirname, '..');
const PUBLIC_DIR = path.join(AKAR, 'public');

const HALAMAN = [
  {
    berkas: 'produk-saas.html',
    slug: 'saas',
    judul: 'UNIFRAS Bisnis (SaaS)',
    status: 'Sedang dibangun',
    badgeClass: 'pill-tag pill-tag-dev',
    ringkas:
      'Perangkat lunak solusi bisnis berbasis langganan (SaaS) untuk pemilik usaha, UMKM, dan reseller terintegrasi dalam ekosistem terpadu.',
    deskripsiMeta:
      'Arah pengembangan UNIFRAS Bisnis (SaaS App1): perangkat lunak solusi bisnis berbasis langganan. Sedang dalam tahap pengembangan aktif.',
    rancangan: [
      'Perangkat lunak B2B berbasis langganan berjenjang (Free, Starter, Pro) untuk operasional usaha',
      'Otomatisasi pencatatan bisnis dan efisiensi alur kerja pemilik usaha',
      'Sistem laporan berkala dan pemantauan aktivitas usaha yang terstruktur',
      'Terhubung langsung dengan Single Sign-On (SSO) dan dompet ekosistem UNIFRAS',
    ],
  },
  {
    berkas: 'produk-berita.html',
    slug: 'berita',
    judul: 'UNIFRAS News',
    status: 'Dalam perencanaan',
    badgeClass: 'pill-tag pill-tag-plan',
    ringkas:
      'Kanal informasi jurnalisme ekonomi independen yang menempatkan riset mendalam dan kebutuhan transaksi harian dalam satu alur.',
    deskripsiMeta:
      'Arah pengembangan UNIFRAS News: kanal informasi yang terhubung dengan layanan transaksi UNIFRAS. Belum dibuka untuk publik.',
    rancangan: [
      'Kanal artikel dengan struktur editorial yang jelas dan sumber yang dapat ditelusuri',
      'Keterhubungan dengan UnifrasCell, sehingga kebutuhan transaksi bisa diselesaikan tanpa berpindah tempat',
      'Penataan topik yang mengikuti kebutuhan pembaca Indonesia tanpa clickbait',
    ],
  },
  {
    berkas: 'produk-market.html',
    slug: 'market',
    judul: 'UNIFRAS Market',
    status: 'Dalam perencanaan',
    badgeClass: 'pill-tag pill-tag-plan',
    ringkas:
      'Market intelligence untuk membaca perubahan ekonomi, bursa saham IDX, dan pasar global dengan lebih terarah.',
    deskripsiMeta:
      'Arah pengembangan UNIFRAS Market dan World Intelligence Map: market intelligence berbasis sumber data yang jelas. Belum dibuka untuk publik.',
    rancangan: [
      'Ringkasan kondisi pasar yang bisa dibaca cepat dan terverifikasi',
      'Data ekonomi makro dan indikator utama dari sumber resmi dunia',
      'Analisis saham IDX untuk pengguna yang membutuhkan konteks lebih dalam',
      'World Intelligence Map sebagai visualisasi data ekonomi global',
    ],
  },
];

const renderPage = (h) => `<!DOCTYPE html>
<html class="scroll-smooth" lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${h.judul} — Arah Pengembangan | UNIFRAS</title>
<meta name="description" content="${h.deskripsiMeta}">
<meta name="theme-color" content="#070C14">
<meta name="robots" content="index,follow">
<meta property="og:type" content="website">
<meta property="og:site_name" content="UNIFRAS">
<meta property="og:locale" content="id_ID">
<meta property="og:title" content="${h.judul} — Arah Pengembangan | UNIFRAS">
<meta property="og:description" content="${h.deskripsiMeta}">
<meta property="og:url" content="https://unifras.com/produk/${h.slug}">
<meta property="og:image" content="https://unifras.com/assets/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="https://unifras.com/produk/${h.slug}">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Newsreader:ital,opsz,wght@1,6..72,400;1,6..72,500;1,6..72,600&family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,300,0,0&display=swap" rel="stylesheet">
<link href="/css/app.css" rel="stylesheet">
<noscript><style>.material-symbols-outlined{visibility:visible}</style></noscript>
</head>
<body class="bg-[#070C14] min-h-screen text-slate-100 font-sans antialiased flex flex-col justify-between selection:bg-blue-600 selection:text-white">

  <!-- Floating Pill Navbar -->
  <header class="sticky top-0 z-50 w-full px-4 py-3 transition-all duration-300" id="header-nav">
    <div class="container-max max-w-6xl mx-auto">
      <nav id="navbar" aria-label="Navigasi utama" class="flex h-14 items-center justify-between rounded-full border border-white/20 bg-slate-950/80 px-5 backdrop-blur-xl shadow-2xl">
        <!-- Logo Kiri -->
        <a href="/" class="group flex items-center gap-2.5 text-white" aria-label="UNIFRAS — Beranda">
          <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <rect x="1.25" y="1.25" width="29.5" height="29.5" rx="8" stroke="#38BDF8" stroke-width="1.5"/>
            <path d="M9 9v8.5A6.5 6.5 0 0 0 22 17.5V9" stroke="#38BDF8" stroke-width="2.5" stroke-linecap="round"/>
            <circle cx="22" cy="9" r="2.4" fill="#F59E0B"/>
          </svg>
          <span class="font-black tracking-[-0.03em] text-[18px] text-white">UNIFRAS<span class="text-amber-400">.</span></span>
        </a>

        <div class="flex items-center gap-3">
          <a class="inline-flex items-center gap-1.5 text-[13px] font-bold text-slate-200 hover:text-white px-3 py-1 rounded-full hover:bg-white/10 transition-colors" href="/">
            <span class="material-symbols-outlined text-[16px]">arrow_back</span>
            <span>Beranda</span>
          </a>
          <a class="btn-pill btn-pill-white text-[13px] py-1.5 px-4 font-bold shadow" href="/login">Masuk</a>
        </div>
      </nav>
    </div>
  </header>

  <main class="section px-4 py-12 flex-1">
    <div class="container-max max-w-3xl mx-auto space-y-8">
      
      <!-- Card Hero Brief -->
      <div class="rounded-3xl border border-white/15 bg-slate-950/80 backdrop-blur-xl p-8 sm:p-10 shadow-2xl">
        <span class="${h.badgeClass} mb-4 inline-flex text-[11px] font-bold">${h.status}</span>
        <h1 class="text-[32px] sm:text-[40px] font-black tracking-[-0.02em] text-white mb-4 leading-tight">${h.judul}</h1>
        <p class="text-[15px] text-slate-200 leading-relaxed">${h.ringkas}</p>
      </div>

      <!-- Card Yang Sedang Kami Rancang -->
      <div class="rounded-3xl border border-white/15 bg-slate-950/80 backdrop-blur-xl p-8 sm:p-10 shadow-2xl">
        <h2 class="text-[22px] font-bold text-white mb-6 tracking-tight">Yang Sedang Kami Rancang</h2>
        <ul class="space-y-4 mb-8">
          ${h.rancangan
            .map(
              (item) => `<li class="flex items-start gap-3 text-slate-200 text-[14px] leading-relaxed">
            <span class="material-symbols-outlined text-sky-400 shrink-0 text-[20px] mt-0.5">check_circle</span>
            <span>${item}</span>
          </li>`
            )
            .join('\n          ')}
        </ul>

        <!-- Pengakuan status jujur (Zero Dummy) -->
        <div class="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5 mb-8 text-amber-200 text-[13px] leading-relaxed">
          Saat ini layanan belum dibuka untuk publik umum. Kami mengumumkan akses bertahap ketika fondasi produk dan integrasi sistem sudah siap secara menyeluruh.
        </div>

        <div class="flex flex-wrap items-center gap-4 pt-4 border-t border-white/10">
          <a class="btn-pill btn-pill-white text-[13px] py-2.5 px-6 font-bold shadow" href="/">Kembali ke Beranda</a>
          <a class="text-[13px] font-bold text-sky-400 hover:text-sky-300 transition-colors inline-flex items-center gap-1" href="/#features">
            <span>Lihat layanan yang sudah aktif</span>
            <span>↗</span>
          </a>
        </div>
      </div>

    </div>
  </main>

  <!-- Footer -->
  <footer class="border-t border-white/15 bg-[#04070D] px-4 py-8 text-slate-400 text-[12px]">
    <div class="container-max max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
      <p>© ${new Date().getFullYear()} PT Unifras Digital Ekosistem. Seluruh hak cipta dilindungi undang-undang.</p>
      <a class="text-slate-300 hover:text-white font-medium" href="/">Kembali ke beranda ↑</a>
    </div>
  </footer>

  <script src="/js/app.js" defer></script>
</body>
</html>
`;

for (const h of HALAMAN) {
  const file = path.join(PUBLIC_DIR, h.berkas);
  fs.writeFileSync(file, renderPage(h), 'utf8');
  console.log(`tulis ${h.berkas} → /produk/${h.slug}`);
}
