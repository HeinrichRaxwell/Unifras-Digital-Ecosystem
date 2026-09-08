/**
 * scripts/build-cinematic-bento.mjs
 *
 * Mengimplementasikan tata letak & visual CINEMATIC DARK BENTO & PILL
 * persis sesuai 5 screenshot acuan (Travelynx / Route Radar):
 * 1. Floating pill glassmorphism navbar
 * 2. Hero dengan latar visual sinematik (hero-cinematic.svg) + AI search box + floating UnifrasCell & Central Brain cards
 * 3. Features Bento Grid (left narrative + avatar stack + 3 cinematic bento cards)
 * 4. Route Radar & Dotted WorldMap (Three.js 3D globe)
 * 5. Company Profile & Tata Kelola dengan tipografi editorial italic serif
 * 6. FAQ Accordion dengan tombol toggle bulat + / -
 * 7. Full-width CTA Banner dengan tombol kapsul putih kontras tinggi
 * 8. Minimalist Dark Footer
 */
import fs from 'node:fs';
import path from 'node:path';

const AKAR = path.resolve(import.meta.dirname, '..');
const INDEX_PATH = path.join(AKAR, 'public', 'index.html');

console.log('Menghasilkan Landing Page Cinematic Dark Bento...');

const HTML_CONTENT = `<!DOCTYPE html>
<html class="scroll-smooth" lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>PT Unifras Digital Ekosistem — Platform Ekosistem Digital Terpadu</title>
<meta name="description" content="PT Unifras Digital Ekosistem membangun infrastruktur digital terpadu untuk kebutuhan transaksi harian, operasional usaha, dan keterbukaan informasi di Indonesia.">
<meta name="theme-color" content="#070C14">
<link rel="canonical" href="https://unifras.com/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="UNIFRAS">
<meta property="og:locale" content="id_ID">
<meta property="og:title" content="PT Unifras Digital Ekosistem — Platform Ekosistem Digital Terpadu">
<meta property="og:description" content="PT Unifras Digital Ekosistem membangun infrastruktur digital terpadu untuk kebutuhan transaksi harian, operasional usaha, dan keterbukaan informasi di Indonesia.">
<meta property="og:url" content="https://unifras.com/">
<meta property="og:image" content="https://unifras.com/assets/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="manifest" href="/site.webmanifest">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Newsreader:ital,opsz,wght@1,6..72,400;1,6..72,500;1,6..72,600&family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,300,0,0&display=swap" rel="stylesheet">
<link href="/css/app.css" rel="stylesheet">
<noscript><style>.material-symbols-outlined{visibility:visible}</style></noscript>
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://unifras.com/#organization",
      "name": "PT Unifras Digital Ekosistem",
      "alternateName": ["UNIFRAS", "Unifras Digital"],
      "url": "https://unifras.com/",
      "logo": "https://unifras.com/assets/og-image.png",
      "email": "support@unifras.com",
      "foundingDate": "2026",
      "description": "Perusahaan teknologi Indonesia pengembang platform ekosistem digital terpadu untuk transaksi harian, operasional usaha, dan keterbukaan informasi."
    },
    {
      "@type": "WebSite",
      "@id": "https://unifras.com/#website",
      "url": "https://unifras.com/",
      "name": "UNIFRAS",
      "publisher": { "@id": "https://unifras.com/#organization" }
    }
  ]
}
</script>
</head>
<body class="bg-[#070C14] min-h-screen text-slate-100 font-sans antialiased selection:bg-blue-600 selection:text-white">

  <!-- Top Scroll Progress Bar -->
  <div id="scroll-progress-bar" aria-hidden="true" class="fixed top-0 left-0 h-0.5 bg-sky-400 z-[100] transition-all duration-75"></div>

  <!-- Skip link keyboard navigation -->
  <a href="#main" class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[110] focus:rounded-full focus:bg-blue-600 focus:px-5 focus:py-2.5 focus:text-white focus:font-bold shadow-2xl">
    Lompat ke konten utama
  </a>

  <!-- Subtle noise overlay -->
  <div class="bg-noise" aria-hidden="true"></div>

  <!-- Stage banner -->
  <div id="stage-banner" class="hidden border-b border-amber-500/20 bg-amber-500/10 px-4 py-2 text-center text-label-sm font-medium text-amber-300">
    <div class="container-max flex items-center justify-center gap-2">
      <span class="material-symbols-outlined text-[16px]" aria-hidden="true">construction</span>
      <span>Platform dalam tahap pengembangan aktif · Sebagian layanan dibuka bertahap</span>
    </div>
  </div>

  <!-- ============================================================
       1. FLOATING PILL NAVBAR (Persis Screenshot 4)
       ============================================================ -->
  <header class="sticky top-0 z-50 w-full px-4 py-3 transition-all duration-300" id="header-nav">
    <div class="container-max max-w-5xl mx-auto">
      <nav id="navbar" aria-label="Navigasi utama" class="flex h-14 items-center justify-between rounded-full border border-white/10 bg-slate-900/60 px-5 backdrop-blur-xl shadow-2xl">
        <!-- Logo -->
        <a href="/" class="group flex items-center gap-2.5 text-white" aria-label="UNIFRAS — Beranda">
          <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <rect x="1.25" y="1.25" width="29.5" height="29.5" rx="8" stroke="#38BDF8" stroke-width="1.5"/>
            <path d="M9 9v8.5A6.5 6.5 0 0 0 22 17.5V9" stroke="#38BDF8" stroke-width="2.5" stroke-linecap="round"/>
            <circle cx="22" cy="9" r="2.4" fill="#F59E0B"/>
          </svg>
          <span class="font-black tracking-[-0.03em] text-[18px] text-white">UNIFRAS<span class="text-amber-400">.</span></span>
        </a>

        <!-- Desktop Menu Pills -->
        <ul class="hidden md:flex items-center gap-1 text-[13px] font-medium text-slate-300">
          <li><a class="nav-link rounded-full px-3.5 py-1.5 transition-colors hover:text-white hover:bg-white/[0.08]" href="#hero">Beranda</a></li>
          <li><a class="nav-link rounded-full px-3.5 py-1.5 transition-colors hover:text-white hover:bg-white/[0.08]" href="#features">Ekosistem</a></li>
          <li><a class="nav-link rounded-full px-3.5 py-1.5 transition-colors hover:text-white hover:bg-white/[0.08]" href="#radar">Intelijen</a></li>
          <li><a class="nav-link rounded-full px-3.5 py-1.5 transition-colors hover:text-white hover:bg-white/[0.08]" href="#about">Perusahaan</a></li>
          <li><a class="nav-link rounded-full px-3.5 py-1.5 transition-colors hover:text-white hover:bg-white/[0.08]" href="#faq">FAQ</a></li>
        </ul>

        <!-- Action Pills -->
        <div class="hidden sm:flex items-center gap-2.5">
          <a class="btn-pill btn-pill-dark text-[13px] py-1.5 px-4" href="/login">Masuk</a>
          <a class="btn-pill btn-pill-blue text-[13px] py-1.5 px-4 shadow-md shadow-blue-600/30" data-link="ppob" data-label-pending="Status UnifrasCell" href="#cell-widget">
            <span>Buka UnifrasCell</span>
            <span class="text-[13px]">↗</span>
          </a>
        </div>

        <!-- Mobile Toggle -->
        <button id="nav-toggle" type="button" aria-label="Buka menu navigasi" aria-expanded="false" class="flex size-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-white md:hidden">
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">menu</span>
        </button>
      </nav>
    </div>

    <!-- Mobile Drawer -->
    <div id="nav-drawer" class="hidden md:hidden fixed inset-x-4 top-20 z-50 rounded-3xl border border-white/15 bg-slate-900/98 p-6 backdrop-blur-2xl shadow-2xl">
      <ul class="flex flex-col gap-3 text-body-md font-medium text-slate-200">
        <li><a class="nav-drawer-link block py-2.5 px-3 rounded-xl hover:bg-white/[0.06]" href="#hero">Beranda</a></li>
        <li><a class="nav-drawer-link block py-2.5 px-3 rounded-xl hover:bg-white/[0.06]" href="#features">Ekosistem Layanan</a></li>
        <li><a class="nav-drawer-link block py-2.5 px-3 rounded-xl hover:bg-white/[0.06]" href="#radar">World Intelligence Radar</a></li>
        <li><a class="nav-drawer-link block py-2.5 px-3 rounded-xl hover:bg-white/[0.06]" href="#about">Profil Perusahaan</a></li>
        <li><a class="nav-drawer-link block py-2.5 px-3 rounded-xl hover:bg-white/[0.06]" href="#faq">Pertanyaan Umum (FAQ)</a></li>
        <li><a class="nav-drawer-link block py-2.5 px-3 rounded-xl hover:bg-white/[0.06]" href="#kontak">Kontak</a></li>
      </ul>
      <div class="mt-6 pt-5 border-t border-white/10 flex flex-col gap-3">
        <a class="btn-pill btn-pill-dark w-full justify-center" href="/login">Masuk Akun</a>
        <a class="btn-pill btn-pill-blue w-full justify-center" data-link="ppob" data-label-pending="Status UnifrasCell" href="#cell-widget">
          Buka UnifrasCell ↗
        </a>
      </div>
    </div>
  </header>

  <main id="main">

    <!-- ============================================================
         2. HERO: CINEMATIC ATMOSPHERIC BACKDROP (Persis Screenshot 4)
         ============================================================ -->
    <section id="hero" class="hero-cinematic-bg relative overflow-hidden px-4 pt-10 pb-24 md:pt-14 md:pb-32">
      
      <!-- Subtle bottom fade to seamless dark canvas -->
      <div class="absolute inset-0 bg-gradient-to-b from-transparent via-[#070C14]/35 to-[#070C14] pointer-events-none"></div>

      <div class="container-max max-w-5xl relative z-10">
        
        <!-- Top Hero Badge & Heading -->
        <div class="text-center max-w-3xl mx-auto flex flex-col items-center gap-4">
          <div class="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-400/10 px-4 py-1 text-[12px] font-semibold tracking-wide text-sky-300 backdrop-blur-md">
            <span>✦</span>
            <span>Ekosistem Teknologi Terpadu Indonesia</span>
          </div>

          <h1 id="hero-title" class="text-white text-[34px] sm:text-[48px] md:text-[58px] font-black tracking-[-0.03em] leading-[1.12]">
            Satu Ekosistem Digital <em class="font-serif italic font-normal text-sky-300">Terpadu</em>.<br class="hidden sm:inline">
            Infrastruktur Transaksi yang <em class="font-serif italic font-normal text-amber-300">Transparan</em>.
          </h1>

          <p class="text-slate-200 text-body-md md:text-body-lg max-w-2xl leading-relaxed">
            Menyelesaikan transaksi digital harian, operasional usaha UMKM, dan keterbukaan informasi ekonomi dalam satu platform terpercaya tanpa perantara berlapis.
          </p>

          <!-- Prompt Search Bar (Persis Screenshot 4 "+ Ask Anything...") -->
          <div class="w-full max-w-xl mt-3">
            <div class="relative flex items-center rounded-full border border-white/20 bg-slate-900/80 p-2 backdrop-blur-2xl shadow-2xl focus-within:border-sky-400 transition-all">
              <span class="text-sky-400 font-bold ml-3 text-[18px]" aria-hidden="true">+</span>
              <input
                id="hero-quick-search"
                type="text"
                placeholder="Cari transaksi, pulsa, token listrik, kasir POS, atau data pasar..."
                class="w-full bg-transparent px-3 py-1.5 text-[14px] text-white placeholder:text-slate-400 focus:outline-none"
              />
              <button type="button" class="btn-pill btn-pill-blue text-[13px] py-1.5 px-4 shrink-0 shadow-lg" onclick="document.getElementById('cell-phone').focus(); window.location.hash='cell-widget';">
                Cari ↗
              </button>
            </div>

            <!-- Chips Saran Prompt -->
            <div class="mt-3 flex flex-wrap items-center justify-center gap-2 text-[12px]">
              <button type="button" class="pill-filter text-[11px] py-1 px-3" onclick="document.getElementById('cell-phone').focus(); window.location.hash='cell-widget';">
                ✦ Isi Pulsa &amp; Data
              </button>
              <button type="button" class="pill-filter text-[11px] py-1 px-3" onclick="document.getElementById('cell-phone').focus(); window.location.hash='cell-widget';">
                ✦ Token Listrik PLN
              </button>
              <a href="/produk/saas" class="pill-filter text-[11px] py-1 px-3">
                ✦ Kasir Digital (POS)
              </a>
              <a href="#radar" class="pill-filter text-[11px] py-1 px-3">
                ✦ World Intelligence Map
              </a>
            </div>
          </div>
        </div>

        <!-- Floating Bento Widgets (UnifrasCell Gateway & Central Brain Hub) -->
        <div class="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
          
          <!-- Card 1: Interactive Live UnifrasCell Gateway (7 cols) -->
          <div class="lg:col-span-7 bento-card-cinematic" id="cell-widget">
            <div>
              <div class="flex items-center justify-between border-b border-white/10 pb-4 mb-5">
                <div class="flex items-center gap-3">
                  <div class="flex size-10 items-center justify-center rounded-2xl bg-blue-500/20 text-sky-300 border border-sky-400/30">
                    <span class="material-symbols-outlined text-[20px]" aria-hidden="true">payments</span>
                  </div>
                  <div>
                    <h2 class="text-title-md font-bold text-white leading-tight">UnifrasCell</h2>
                    <p class="text-[12px] text-slate-300">Gateway Transaksi Digital Harian</p>
                  </div>
                </div>
                <span id="cell-badge" class="pill-badge-green">
                  <span class="size-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  Katalog Aktif
                </span>
              </div>

              <!-- Form Input -->
              <form id="cell-form" class="flex flex-col gap-4" onsubmit="return false;">
                <div>
                  <label for="cell-phone" class="mb-1.5 block text-[13px] font-semibold text-slate-200">
                    Nomor Ponsel (Pulsa &amp; Kuota Data)
                  </label>
                  <div class="relative">
                    <input
                      id="cell-phone"
                      type="tel"
                      inputmode="numeric"
                      autocomplete="tel"
                      placeholder="Contoh: 081234567890"
                      class="w-full rounded-2xl border border-white/15 bg-slate-950/80 px-4 py-3 text-body-md text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none transition-colors"
                    />
                    <span id="cell-operator" class="hidden absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-sky-950/90 border border-sky-400/40 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-sky-300">
                      Operator
                    </span>
                  </div>
                </div>

                <div>
                  <label for="cell-nominal" class="mb-1.5 block text-[13px] font-semibold text-slate-200">
                    Pilihan Paket / Nominal
                  </label>
                  <div class="relative">
                    <select
                      id="cell-nominal"
                      disabled
                      class="w-full rounded-2xl border border-white/15 bg-slate-950/80 px-4 py-3 text-body-md text-white focus:border-sky-400 focus:outline-none disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                      <option value="">Masukkan nomor lebih dulu</option>
                    </select>
                  </div>
                </div>

                <div class="mt-1 rounded-2xl border border-white/10 bg-white/[0.04] p-3.5 flex items-center justify-between">
                  <div class="text-[13px] text-slate-300">
                    <span class="font-medium">Harga Final Transparan:</span>
                    <p class="text-[11px] text-slate-400">Tanpa biaya admin siluman</p>
                  </div>
                  <span id="cell-price-preview" class="text-title-md font-black text-amber-300">Rp —</span>
                </div>

                <button
                  id="cell-submit"
                  type="submit"
                  disabled
                  class="btn-pill btn-pill-blue w-full py-3.5 text-body-md font-bold"
                >
                  Lanjutkan Transaksi ↗
                </button>

                <p id="cell-msg" class="text-center text-[12px] text-slate-400 min-h-[18px]" aria-live="polite">
                  Memuat katalog produk aktif…
                </p>
              </form>
            </div>
          </div>

          <!-- Card 2: Central Brain & Live Telemetry Stack (5 cols) -->
          <div class="lg:col-span-5 flex flex-col gap-6 justify-between">
            
            <!-- Central Brain SSO Hub Card -->
            <div class="bento-card-cinematic">
              <div>
                <div class="flex items-center justify-between mb-3">
                  <div class="flex size-10 items-center justify-center rounded-2xl bg-sky-500/20 text-sky-300 border border-sky-400/30">
                    <span class="material-symbols-outlined text-[20px]" aria-hidden="true">hub</span>
                  </div>
                  <span class="pill-badge-green text-[10px]">SSO TERISOLASI</span>
                </div>
                <h3 class="text-title-md font-bold text-white mb-1">Central Brain Core</h3>
                <p class="text-[13px] text-slate-300 leading-relaxed">
                  Single Sign-On (SSO) terpusat dengan enkripsi Bcrypt dan multi-schema PostgreSQL. Pengguna cukup satu kali mendaftar untuk seluruh layanan ekosistem.
                </p>
              </div>
              <div class="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400">
                <span>Multi-Schema PG</span>
                <span class="text-sky-300 font-mono font-semibold">users · ppob · news · saas</span>
              </div>
            </div>

            <!-- Operating Metrics Card -->
            <div class="bento-card-cinematic">
              <div>
                <div class="flex items-center justify-between mb-3">
                  <div class="flex size-10 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-400/30">
                    <span class="material-symbols-outlined text-[20px]" aria-hidden="true">insights</span>
                  </div>
                  <span class="pill-badge-green text-[10px]">● LIVE TELEMETRI</span>
                </div>
                <h3 class="text-title-md font-bold text-white mb-1">Keandalan Operasional</h3>
                <p class="text-[13px] text-slate-300 leading-relaxed">
                  Data transaksi bersumber langsung dari telemetri database riil tanpa metrik palsu (Prinsip Zero Dummy).
                </p>
              </div>
              <div class="mt-4 grid grid-cols-2 gap-3 pt-3 border-t border-white/10">
                <div class="p-2.5 rounded-xl bg-white/[0.04]">
                  <span class="block text-[11px] text-slate-400">Produk Terverifikasi</span>
                  <span class="text-title-md font-bold text-white" id="cell-produk">60</span>
                </div>
                <div class="p-2.5 rounded-xl bg-white/[0.04]">
                  <span class="block text-[11px] text-slate-400">Jalur Pembayaran</span>
                  <span class="text-[13px] font-bold text-amber-300">Multi-PG &amp; Bank</span>
                </div>
              </div>
            </div>

          </div>

        </div>
      </div>
    </section>

    <!-- ============================================================
         3. FEATURES BENTO GRID (Persis Screenshot 1)
         ============================================================ -->
    <section id="features" class="scroll-mt-28 px-4 py-20 md:py-28 border-t border-white/10">
      <div class="container-max max-w-5xl">
        
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-12">
          <!-- Sisi Kiri: Narasi & Avatar Community Stack (Persis Screenshot 1) -->
          <div class="lg:col-span-5 flex flex-col gap-5">
            <span class="pill-tag pill-tag-plan text-[11px] text-sky-300 border-sky-500/30">PORTOFOLIO LAYANAN</span>
            <h2 class="text-[30px] sm:text-[40px] font-black text-white tracking-[-0.02em] leading-tight">
              Infrastruktur Cerdas untuk <em class="font-serif italic font-normal text-sky-300">Kebutuhan Nyata</em>.
            </h2>
            <p class="text-slate-300 text-body-md leading-relaxed">
              Platform kami menghubungkan transaksi utilitas harian, sistem manajemen bisnis terpadu, dan intelijen pasar dalam satu alur yang transparan dan dapat dipertanggungjawabkan.
            </p>

            <!-- Social proof / Trust stack -->
            <div class="flex items-center gap-3 pt-2">
              <div class="flex -space-x-2">
                <span class="inline-flex size-9 items-center justify-center rounded-full bg-blue-600 font-bold text-white text-[12px] border-2 border-slate-900">U1</span>
                <span class="inline-flex size-9 items-center justify-center rounded-full bg-emerald-600 font-bold text-white text-[12px] border-2 border-slate-900">U2</span>
                <span class="inline-flex size-9 items-center justify-center rounded-full bg-amber-600 font-bold text-white text-[12px] border-2 border-slate-900">U3</span>
              </div>
              <span class="text-[13px] text-slate-300 font-medium">Terhubung ke 6 Operator Nasional &amp; Bank Utama</span>
            </div>

            <div class="flex items-center gap-3 pt-2">
              <a href="#cell-widget" class="btn-pill btn-pill-white text-[13px]">Buka Layanan ↗</a>
              <a href="#about" class="btn-pill btn-pill-dark text-[13px]">• Pelajari Arah</a>
            </div>
          </div>

          <!-- Sisi Kanan: 3 Bento Feature Cards (Persis Screenshot 1) -->
          <div class="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
            
            <!-- Card 1: UnifrasCell Live -->
            <div class="bento-card-cinematic sm:col-span-2">
              <div class="flex items-center justify-between mb-4">
                <span class="pill-badge-green"><span class="size-1.5 rounded-full bg-emerald-400 animate-pulse"></span>LIVE</span>
                <span class="text-[12px] text-slate-400 font-mono">cell.unifras.com</span>
              </div>
              <h3 class="text-[22px] font-bold text-white mb-2">UnifrasCell Gateway</h3>
              <p class="text-slate-300 text-[13px] leading-relaxed mb-4">
                Transaksi instan pengisian pulsa, paket kuota internet, dan token listrik PLN dengan verifikasi status langsung ke agregator.
              </p>
              <div class="flex items-center justify-between pt-3 border-t border-white/10 text-[12px]">
                <span class="text-slate-400">Status Operasional</span>
                <span class="text-emerald-400 font-bold">TERSEDIA SEKARANG</span>
              </div>
            </div>

            <!-- Card 2: Unifras Bisnis -->
            <div class="bento-card-cinematic">
              <div class="flex items-center justify-between mb-4">
                <span class="pill-tag pill-tag-building">DEVELOPMENT</span>
                <span class="material-symbols-outlined text-amber-400 text-[20px]" aria-hidden="true">storefront</span>
              </div>
              <h3 class="text-[18px] font-bold text-white mb-1.5">Unifras Bisnis</h3>
              <p class="text-slate-300 text-[12px] leading-relaxed mb-3">
                Kasir digital (POS), pembukuan otomatis tersinkronisasi QRIS, dan inventaris stok UMKM.
              </p>
              <a href="/produk/saas" class="text-[12px] font-bold text-sky-400 hover:underline">Pelajari Arah ↗</a>
            </div>

            <!-- Card 3: Unifras News & Market -->
            <div class="bento-card-cinematic">
              <div class="flex items-center justify-between mb-4">
                <span class="pill-tag pill-tag-plan">PLANNING</span>
                <span class="material-symbols-outlined text-slate-400 text-[20px]" aria-hidden="true">public</span>
              </div>
              <h3 class="text-[18px] font-bold text-white mb-1.5">News &amp; Intelijen</h3>
              <p class="text-slate-300 text-[12px] leading-relaxed mb-3">
                Kurasi berita ekonomi terverifikasi dan 590+ lapisan data makroekonomi global.
              </p>
              <a href="/produk/market" class="text-[12px] font-bold text-sky-400 hover:underline">Pelajari Visi ↗</a>
            </div>

          </div>
        </div>

      </div>
    </section>

    <!-- ============================================================
         4. ROUTE RADAR & DOTTED WORLD MAP (Persis Screenshot 5)
         ============================================================ -->
    <section id="radar" class="scroll-mt-28 px-4 py-20 md:py-28 border-t border-white/10 bg-slate-950/60">
      <div class="container-max max-w-5xl">
        
        <!-- Top Row: Left Card Radar Insight + Right Card Dotted World Map -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch mb-8">
          
          <!-- Left Card: Radar Insight (4 cols) -->
          <div class="lg:col-span-4 bento-card-cinematic flex flex-col justify-between">
            <div>
              <div class="flex items-center gap-2 mb-4">
                <span class="material-symbols-outlined text-sky-400 text-[22px]" aria-hidden="true">radar</span>
                <span class="text-label-sm font-bold uppercase tracking-wider text-slate-300">Route Radar</span>
              </div>
              <h3 class="text-[20px] font-bold text-white leading-snug mb-3">
                Pantau pergerakan ekonomi global dengan data terverifikasi.
              </h3>
              <p class="text-[13px] text-slate-300 leading-relaxed mb-6">
                Agregasi 590+ sumber data resmi dunia (bank sentral, lembaga multilateral, komoditas, dan bursa saham IDX).
              </p>
            </div>

            <div>
              <a href="/produk/market" class="btn-pill btn-pill-white w-full justify-center text-[13px] mb-4">
                Eksplorasi Data ↗
              </a>
              <!-- Stepper dots indicator (cyan active dot) -->
              <div class="flex items-center gap-2">
                <span class="size-2 rounded-full bg-sky-400"></span>
                <span class="size-1.5 rounded-full bg-white/20"></span>
                <span class="size-1.5 rounded-full bg-white/20"></span>
                <span class="size-1.5 rounded-full bg-white/20"></span>
              </div>
            </div>
          </div>

          <!-- Right Card: Three.js 3D Dot Globe (8 cols) -->
          <div class="lg:col-span-8 bento-card-cinematic flex flex-col items-center justify-center p-6 sm:p-8">
            <div class="globe-wrap relative size-[300px] sm:size-[380px] md:size-[420px] mx-auto" id="globe-wrap">
              <canvas class="globe-canvas size-full rounded-full" id="globe-canvas" aria-hidden="true"></canvas>
            </div>
            <p class="globe-note mt-4 text-center text-label-sm text-slate-400" id="globe-note">
              Memuat peta cakupan 590 sumber intelijen resmi di 16 negara…
            </p>
          </div>

        </div>

      </div>
    </section>

    <!-- ============================================================
         5. COMPANY PROFILE & TATA KELOLA (Persis Screenshot 3)
         ============================================================ -->
    <section id="about" class="scroll-mt-28 px-4 py-20 md:py-28 border-t border-white/10">
      <div class="container-max max-w-5xl">
        <div class="grid grid-cols-1 gap-10 lg:grid-cols-12 items-start mb-12">
          
          <!-- Header (Persis Screenshot 3: Heading with Editorial Italic Serif) -->
          <div class="lg:col-span-5">
            <span class="pill-tag pill-tag-plan text-[11px] text-sky-300 mb-3 border-sky-500/30">PROFIL PERUSAHAAN</span>
            <h2 class="text-[30px] sm:text-[42px] font-black text-white tracking-[-0.02em] leading-tight mb-4">
              Mengenal PT Unifras Digital <em class="font-serif italic font-normal text-sky-300">Ekosistem</em>
            </h2>
            <p class="text-slate-300 text-body-md leading-relaxed mb-6">
              Perseroan teknologi Indonesia yang berfokus pada pembangunan infrastruktur digital terpadu dengan standar kejujuran teknis <strong>(Zero Dummy)</strong> dan perlindungan privasi data pribadi.
            </p>

            <!-- Legal Credentials Box -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-2xl bg-white/[0.03] border border-white/10 text-[12px]">
              <div>
                <span class="block text-slate-400 font-medium">Badan Hukum</span>
                <span class="text-white font-bold">PT Unifras Digital Ekosistem</span>
              </div>
              <div>
                <span class="block text-slate-400 font-medium">Domisili</span>
                <span class="text-white font-bold">Jakarta Selatan, DKI Jakarta</span>
              </div>
              <div>
                <span class="block text-slate-400 font-medium">Arsitektur</span>
                <span class="text-white font-bold">Central Brain SSO Terisolasi</span>
              </div>
              <div>
                <span class="block text-slate-400 font-medium">Regulasi</span>
                <span class="text-white font-bold">Komdigi PSE (Proses)</span>
              </div>
            </div>
          </div>

          <!-- 3 Bento Value Props -->
          <div class="lg:col-span-7 flex flex-col gap-4">
            
            <div class="bento-card-cinematic p-5">
              <div class="flex items-center gap-3 mb-2">
                <div class="flex size-9 items-center justify-center rounded-xl bg-blue-600/20 text-sky-300">
                  <span class="material-symbols-outlined text-[20px]" aria-hidden="true">verified_user</span>
                </div>
                <h3 class="text-body-md font-bold text-white">Keandalan Operasional Nyata</h3>
              </div>
              <p class="text-[13px] text-slate-300 leading-relaxed">
                Setiap status layanan didasarkan pada telemetri sistem riil. Kami tidak menggunakan angka palsu atau simulasi fiktif untuk menciptakan kesan skala.
              </p>
            </div>

            <div class="bento-card-cinematic p-5">
              <div class="flex items-center gap-3 mb-2">
                <div class="flex size-9 items-center justify-center rounded-xl bg-blue-600/20 text-sky-300">
                  <span class="material-symbols-outlined text-[20px]" aria-hidden="true">lock</span>
                </div>
                <h3 class="text-body-md font-bold text-white">Privasi &amp; Isolasi Skema Data</h3>
              </div>
              <p class="text-[13px] text-slate-300 leading-relaxed">
                Penyimpanan data dipisahkan per domain (multi-schema PostgreSQL) dan dilindungi protokol enkripsi modern sesuai Undang-Undang Perlindungan Data Pribadi (UU PDP).
              </p>
            </div>

            <div class="bento-card-cinematic p-5">
              <div class="flex items-center gap-3 mb-2">
                <div class="flex size-9 items-center justify-center rounded-xl bg-blue-600/20 text-sky-300">
                  <span class="material-symbols-outlined text-[20px]" aria-hidden="true">receipt_long</span>
                </div>
                <h3 class="text-body-md font-bold text-white">Transparansi Biaya Final</h3>
              </div>
              <p class="text-[13px] text-slate-300 leading-relaxed">
                Biaya transaksi diumumkan secara final sebelum pembayaran. Nomor referensi instan memudahkan pelacakan status setiap mutasi.
              </p>
            </div>

          </div>

        </div>
      </div>
    </section>

    <!-- ============================================================
         6. FAQ ACCORDION (Persis Screenshot 2)
         ============================================================ -->
    <section id="faq" class="scroll-mt-28 px-4 py-20 md:py-28 border-t border-white/10">
      <div class="container-max max-w-4xl">
        <div class="text-center max-w-2xl mx-auto mb-12">
          <span class="pill-tag pill-tag-plan text-[11px] text-sky-300 mb-3 border-sky-500/30">PERTANYAAN UMUM</span>
          <h2 class="text-[28px] sm:text-[38px] font-black text-white tracking-[-0.02em] mb-3">
            Pertanyaan dari Calon Mitra &amp; <em class="font-serif italic font-normal text-sky-300">Pengguna</em>
          </h2>
          <p class="text-slate-300 text-body-md">
            Informasi penting seputar operasional, model bisnis, dan tata kelola ekosistem UNIFRAS.
          </p>
        </div>

        <div class="flex flex-col gap-3">
          
          <details class="bento-faq-item group">
            <summary>
              <h3 class="text-body-lg font-semibold text-white">Apa itu UNIFRAS?</h3>
              <div class="bento-faq-toggle">
                <span class="text-[18px] font-bold" aria-hidden="true">+</span>
              </div>
            </summary>
            <p class="mt-3 pt-3 border-t border-white/10 text-body-md text-slate-300 leading-relaxed">
              UNIFRAS adalah ekosistem digital Indonesia yang dioperasikan oleh PT Unifras Digital Ekosistem. UNIFRAS menyatukan layanan utilitas harian (UnifrasCell), solusi manajemen usaha (Unifras Bisnis), portal informasi terverifikasi, dan intelijen pasar global dalam satu identitas akun terpadu.
            </p>
          </details>

          <details class="bento-faq-item group">
            <summary>
              <h3 class="text-body-lg font-semibold text-white">Siapa yang mengelola UNIFRAS?</h3>
              <div class="bento-faq-toggle">
                <span class="text-[18px] font-bold" aria-hidden="true">+</span>
              </div>
            </summary>
            <p class="mt-3 pt-3 border-t border-white/10 text-body-md text-slate-300 leading-relaxed">
              Platform ini dikelola langsung secara berbadan hukum oleh PT Unifras Digital Ekosistem, perseroan terbatas yang berdomisili resmi di Jakarta Selatan, DKI Jakarta.
            </p>
          </details>

          <details class="bento-faq-item group" open>
            <summary>
              <h3 class="text-body-lg font-semibold text-white">Layanan apa saja yang sudah bisa digunakan hari ini?</h3>
              <div class="bento-faq-toggle">
                <span class="text-[18px] font-bold" aria-hidden="true">+</span>
              </div>
            </summary>
            <p class="mt-3 pt-3 border-t border-white/10 text-body-md text-slate-300 leading-relaxed">
              Layanan yang sudah aktif beroperasi adalah <strong>UnifrasCell</strong> untuk pengisian pulsa, paket data, dan token listrik PLN. Layanan Unifras Bisnis (SaaS UMKM) sedang dalam tahap pengembangan aktif, sedangkan News dan Market berada dalam perencanaan bertahap.
            </p>
          </details>

          <details class="bento-faq-item group">
            <summary>
              <h3 class="text-body-lg font-semibold text-white">Apakah harga di UnifrasCell transparan?</h3>
              <div class="bento-faq-toggle">
                <span class="text-[18px] font-bold" aria-hidden="true">+</span>
              </div>
            </summary>
            <p class="mt-3 pt-3 border-t border-white/10 text-body-md text-slate-300 leading-relaxed">
              Ya, seluruh harga yang ditampilkan adalah harga final tanpa biaya tambahan terselubung. Pengguna dapat melihat nominal pasti sebelum melakukan pembayaran.
            </p>
          </details>

          <details class="bento-faq-item group">
            <summary>
              <h3 class="text-body-lg font-semibold text-white">Bagaimana jika terjadi kegagalan transaksi?</h3>
              <div class="bento-faq-toggle">
                <span class="text-[18px] font-bold" aria-hidden="true">+</span>
              </div>
            </summary>
            <p class="mt-3 pt-3 border-t border-white/10 text-body-md text-slate-300 leading-relaxed">
              Setiap transaksi memiliki nomor referensi unik. Jika transaksi dinyatakan gagal oleh mitra agregator, sistem kami akan memproses pengembalian dana (refund) secara transparan sesuai Kebijakan Refund yang berlaku.
            </p>
          </details>

          <details class="bento-faq-item group">
            <summary>
              <h3 class="text-body-lg font-semibold text-white">Apakah satu akun berlaku untuk semua produk?</h3>
              <div class="bento-faq-toggle">
                <span class="text-[18px] font-bold" aria-hidden="true">+</span>
              </div>
            </summary>
            <p class="mt-3 pt-3 border-t border-white/10 text-body-md text-slate-300 leading-relaxed">
              Benar. Arsitektur Single Sign-On (SSO) Central Brain memungkinkan satu akun pengguna digunakan di UnifrasCell, Unifras Bisnis, dan seluruh layanan yang akan dibuka di masa mendatang.
            </p>
          </details>

        </div>
      </div>
    </section>

    <!-- ============================================================
         7. FULL-WIDTH CTA BANNER (Persis Screenshot 2)
         ============================================================ -->
    <section class="section relative px-4 py-16 md:py-24">
      <div class="container-max max-w-5xl">
        <div class="bento-card-cinematic p-8 sm:p-12 md:p-14 flex flex-col md:flex-row items-center justify-between gap-8 text-center md:text-left">
          <div class="max-w-2xl">
            <span class="pill-badge-green text-[11px] mb-3">LAYANAN AKTIF</span>
            <h2 class="text-[28px] sm:text-[38px] font-black text-white tracking-[-0.02em] leading-tight mb-3">
              Bergabung dalam Ekosistem Digital Indonesia yang <em class="font-serif italic font-normal text-sky-300">Transparan</em>.
            </h2>
            <p class="text-slate-200 text-body-md">
              Selesaikan transaksi digital harian tanpa biaya siluman, atau daftarkan akun terpadu untuk mengakses layanan bisnis UNIFRAS.
            </p>
          </div>

          <div class="flex flex-col sm:flex-row items-center gap-3 shrink-0">
            <a class="btn-pill btn-pill-white text-[14px] px-8 py-3.5" data-link="ppob" data-label-pending="Status UnifrasCell" href="#cell-widget">
              Buka UnifrasCell ↗
            </a>
            <a class="btn-pill btn-pill-dark text-[14px] px-6 py-3.5" href="/register">
              Daftar Akun
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- ============================================================
         8. KONTAK & SALURAN RESMI
         ============================================================ -->
    <section id="kontak" class="scroll-mt-28 px-4 py-16 md:py-20 border-t border-white/10">
      <div class="container-max max-w-5xl">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          <div>
            <span class="pill-tag pill-tag-plan text-[11px] text-sky-300 mb-3 border-sky-500/30">HUBUNGI KAMI</span>
            <h2 class="text-[28px] sm:text-[36px] font-black text-white tracking-[-0.02em] mb-4">
              Saluran Resmi PT Unifras Digital Ekosistem
            </h2>
            <p class="text-slate-300 text-body-md leading-relaxed mb-6">
              Untuk pertanyaan kemitraan, kendala teknis layanan, atau pertanyaan seputar tata kelola data, silakan hubungi tim kami melalui saluran resmi berikut.
            </p>
          </div>

          <div class="bento-card-cinematic p-6 flex flex-col gap-4">
            <div class="flex items-start gap-4">
              <div class="flex size-10 items-center justify-center rounded-2xl bg-blue-600/20 text-sky-300 border border-sky-400/30 shrink-0">
                <span class="material-symbols-outlined text-[20px]" aria-hidden="true">mail</span>
              </div>
              <div>
                <span class="block text-[12px] text-slate-400">Email Bantuan &amp; Kemitraan</span>
                <a href="mailto:support@unifras.com" class="text-body-md font-bold text-white hover:text-sky-300 transition-colors">
                  support@unifras.com
                </a>
              </div>
            </div>

            <div class="flex items-start gap-4 pt-4 border-t border-white/10">
              <div class="flex size-10 items-center justify-center rounded-2xl bg-blue-600/20 text-sky-300 border border-sky-400/30 shrink-0">
                <span class="material-symbols-outlined text-[20px]" aria-hidden="true">location_on</span>
              </div>
              <div>
                <span class="block text-[12px] text-slate-400">Domisili Hukum</span>
                <span class="text-body-md font-semibold text-white">
                  Jakarta Selatan, DKI Jakarta, Indonesia
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

  </main>

  <!-- ============================================================
       9. MINIMALIST CINEMATIC FOOTER
       ============================================================ -->
  <footer class="border-t border-white/10 bg-[#05090F] py-16 px-4">
    <div class="container-max max-w-5xl">
      <div class="grid grid-cols-1 gap-10 md:grid-cols-12 mb-12">
        <!-- Brand Info -->
        <div class="md:col-span-5">
          <div class="flex items-center gap-2 mb-4">
            <svg width="24" height="24" viewBox="0 0 32 32" fill="none" aria-hidden="true">
              <rect x="1.25" y="1.25" width="29.5" height="29.5" rx="8" stroke="#38BDF8" stroke-width="1.5"/>
              <path d="M9 9v8.5A6.5 6.5 0 0 0 22 17.5V9" stroke="#38BDF8" stroke-width="2.5" stroke-linecap="round"/>
              <circle cx="22" cy="9" r="2.4" fill="#F59E0B"/>
            </svg>
            <span class="font-black tracking-[-0.03em] text-[18px] text-white">UNIFRAS<span class="text-amber-400">.</span></span>
          </div>
          <p class="text-slate-400 text-[13px] leading-relaxed max-w-sm mb-4">
            Platform ekosistem digital terpadu untuk kebutuhan utilitas masyarakat dan pengelolaan bisnis Indonesia. Dioperasikan oleh PT Unifras Digital Ekosistem.
          </p>
          <span class="text-[11px] text-slate-500 block font-mono">
            Zero Dummy Data · Multi-Schema PostgreSQL · Central Brain SSO
          </span>
        </div>

        <!-- Links Column 1: Produk -->
        <div class="md:col-span-3">
          <h4 class="text-[13px] font-bold uppercase tracking-wider text-slate-300 mb-4">Portofolio Layanan</h4>
          <ul class="flex flex-col gap-2.5 text-[13px] text-slate-400">
            <li><a href="#cell-widget" class="hover:text-white transition-colors">UnifrasCell <span class="text-[11px] text-emerald-400 font-mono font-semibold">(Aktif)</span></a></li>
            <li><a href="/produk/saas" class="hover:text-white transition-colors">Unifras Bisnis <span class="text-[11px] text-amber-400 font-mono font-semibold">(SaaS)</span></a></li>
            <li><a href="/produk/berita" class="hover:text-white transition-colors">Unifras News <span class="text-[11px] text-slate-500 font-mono">(Rencana)</span></a></li>
            <li><a href="/produk/market" class="hover:text-white transition-colors">WorldMap <span class="text-[11px] text-slate-500 font-mono">(Rencana)</span></a></li>
          </ul>
        </div>

        <!-- Links Column 2: Legalitas & Kepatuhan -->
        <div class="md:col-span-4">
          <h4 class="text-[13px] font-bold uppercase tracking-wider text-slate-300 mb-4">Kebijakan &amp; Hukum</h4>
          <ul class="flex flex-col gap-2.5 text-[13px] text-slate-400">
            <li><a href="/syarat-ketentuan" class="hover:text-white transition-colors">Syarat &amp; Ketentuan Penggunaan</a></li>
            <li><a href="/kebijakan-privasi" class="hover:text-white transition-colors">Kebijakan Privasi (UU PDP)</a></li>
            <li><a href="/kebijakan-refund" class="hover:text-white transition-colors">Kebijakan Pengembalian Dana (Refund)</a></li>
            <li><a href="/about" class="hover:text-white transition-colors">Tentang PT Unifras Digital Ekosistem</a></li>
            <li><a href="/contact" class="hover:text-white transition-colors">Hubungi Bantuan Resmi</a></li>
          </ul>
        </div>
      </div>

      <div class="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-[12px] text-slate-500">
        <span>&copy; 2026 PT Unifras Digital Ekosistem. Hak cipta dilindungi undang-undang.</span>
        <span>Jakarta Selatan, DKI Jakarta, Indonesia</span>
      </div>
    </div>
  </footer>

  <!-- Scripts -->
  <script src="/js/app.js" defer></script>
  <script type="module" src="/js/globe.js" defer></script>
</body>
</html>
`;

fs.writeFileSync(INDEX_PATH, HTML_CONTENT.trim(), 'utf8');
console.log('Berhasil menulis public/index.html dengan gaya Cinematic Dark Bento persis screenshot!');
