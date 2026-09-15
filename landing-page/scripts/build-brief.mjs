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
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${h.judul} — Arah Pengembangan | UNIFRAS</title>
<meta name="description" content="${h.deskripsiMeta}">
<meta name="theme-color" content="#000036">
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
<link href="/css/app.css" rel="stylesheet">
</head>
<body class="bg-[#E8EEF5] min-h-screen text-[#000036] font-sans antialiased flex flex-col justify-between selection:bg-[#075AD2] selection:text-white relative">

  <!-- Floating Pill Navbar (Tokenforge Modern) -->
  <header class="fixed top-0 inset-x-0 z-50 px-4 sm:px-6 py-4 pointer-events-none transition-all duration-300" id="header-nav">
    <div class="max-w-6xl mx-auto w-full">
      <nav id="navbar" aria-label="Navigasi utama" class="pointer-events-auto flex h-14 items-center justify-between rounded-full border border-white/15 bg-[#000036]/95 px-6 backdrop-blur-2xl shadow-[0_12px_36px_rgba(0,0,54,0.35)] text-white">
        <!-- Logo Kiri -->
        <a href="/" class="group flex items-center gap-2.5 text-white" aria-label="UNIFRAS — Beranda">
          <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true" class="shrink-0 notranslate" translate="no">
            <rect x="1.25" y="1.25" width="29.5" height="29.5" rx="8" stroke="#38BDF8" stroke-width="1.5"/>
            <path d="M9 9v8.5A6.5 6.5 0 0 0 22 17.5V9" stroke="#38BDF8" stroke-width="2.5" stroke-linecap="round"/>
            <circle cx="22" cy="9" r="2.4" fill="#FFBF00"/>
          </svg>
          <span class="font-semibold tracking-[-0.03em] text-[18px] text-white notranslate" translate="no">UNIFRAS<span class="text-[#38BDF8]">.</span></span>
        </a>

        <div class="flex items-center gap-3">
          <a class="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white px-3 py-1.5 rounded-full hover:bg-white/10 transition-colors" href="/">
            <svg class="size-3.5 notranslate" translate="no" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M19 12H5M12 19l-7-7 7-7"/>
            </svg>
            <span>Beranda</span>
          </a>
          <a class="inline-flex items-center justify-center rounded-[8px] bg-[#075AD2] text-white hover:bg-[#064cb3] text-xs font-semibold px-4 py-2 shadow-sm transition-all duration-200 active:scale-[0.98]" href="/login">Masuk</a>
        </div>
      </nav>
    </div>
  </header>

  <!-- Product Brief Header Banner -->
  <section class="subpage-hero-dark relative pt-32 sm:pt-36 pb-14 px-4 text-white overflow-hidden">
    <div class="max-w-3xl mx-auto">
      <span class="text-[11px] font-mono font-medium uppercase tracking-wider text-[#38BDF8] mb-2 block">${h.status}</span>
      <h1 class="text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight text-white leading-tight">${h.judul}</h1>
      <p class="mt-3 text-xs sm:text-sm text-slate-300 font-sans leading-relaxed">${h.ringkas}</p>
    </div>
  </section>

  <main class="section px-4 py-12 flex-1 bg-[#E8EEF5]">
    <div class="max-w-3xl mx-auto space-y-6">
      
      <!-- Card Yang Sedang Kami Rancang -->
      <div class="rounded-[18px] border border-[#CBD5E1] bg-white p-8 sm:p-10 shadow-[0_10px_30px_rgba(0,0,54,0.04)] text-[#000036]">
        <h2 class="text-lg font-semibold text-[#000036] mb-5 tracking-tight">Rencana Arsitektur &amp; Fitur</h2>
        <ul class="space-y-3.5 mb-6">
          ${h.rancangan
            .map(
              (item) => `<li class="flex items-start gap-3 text-xs sm:text-sm text-[#4B5563] leading-relaxed">
            <span class="size-5 rounded-full bg-[#12805C]/15 text-[#12805C] flex items-center justify-center shrink-0 mt-0.5">
              <svg class="size-3.5 notranslate" translate="no" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
            </span>
            <span>${item}</span>
          </li>`
            )
            .join('\n          ')}
        </ul>

        <!-- Pengakuan status jujur (Zero Dummy) -->
        <div class="rounded-[10px] border border-[#E5E7EB] bg-[#F8FAFC] p-4 mb-6 text-xs text-[#5B6B84] leading-relaxed space-y-1">
          <span class="font-bold text-[#000036] block">Status Rancang Bangun:</span>
          Saat ini layanan belum dibuka untuk publik umum. Kami akan mengumumkan peluncuran bertahap ketika fondasi produk dan integrasi sistem sudah siap secara menyeluruh.
        </div>

        <div class="flex flex-wrap items-center gap-3 pt-4 border-t border-[#E5E7EB]">
          <a class="inline-flex items-center justify-center rounded-[8px] bg-[#075AD2] text-white hover:bg-[#064cb3] text-xs font-semibold px-5 py-2.5 shadow-sm transition-all active:scale-[0.98]" href="/">
            <span>Kembali ke Beranda</span>
            <span class="ml-1 notranslate" translate="no">↑</span>
          </a>
          <a class="text-xs font-semibold text-[#075AD2] hover:underline transition-colors inline-flex items-center gap-1" href="/#ekosistem">
            <span>Lihat ekosistem aktif</span>
            <span class="notranslate" translate="no">↗</span>
          </a>
        </div>
      </div>

    </div>
  </main>

  <!-- Footer -->
  <footer class="border-t border-white/10 bg-[#000036] px-4 py-8 text-[#5B6B84] text-xs mt-auto">
    <div class="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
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
