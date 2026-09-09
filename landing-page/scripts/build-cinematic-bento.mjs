/**
 * scripts/build-cinematic-bento.mjs
 *
 * UNIFRAS Landing Page Generator — Versi Lengkap & Sempurna:
 * Mengintegrasikan seluruh arsitektur desain Travelynx / Route Radar:
 * 1. Navbar: Floating pill glassmorphism, logo konsisten, Bahasa Indonesia terpadu.
 * 2. Hero Stage: Lukisan atmosferik Caspar David Friedrich, H1 bold, form UnifrasCell interaktif live,
 *    dan 2 dock widgets di dasar (Kurs/Pasar & Jangkauan Nasional).
 * 3. Feature Showcase Carousel (Image 2): 4 Kartu Fitur Pilar dengan thumbnail sinematik, status badges,
 *    dan interactive dock panel navigasi.
 * 4. Route Radar & World Intelligence Map (Image 1):
 *    - Kartu Route Radar + Three.js 3D Dot Globe (14.924 titik).
 *    - Discovery 3-Column Cards dengan filter kategori, tag lokasi, bookmark, dan spesifikasi produk.
 * 5. Social Proof & Governance Bento Grid (Image 4):
 *    - Split header dengan badge putih, 3 kolom bento asimetris (avatar stack, transparansi, badan hukum resmi).
 * 6. FAQ Accordion (Image 3): Centered single-column accordion dengan toggle bulat + / ×.
 * 7. Final CTA Banner (Image 3): Atmospheric landscape background, teks terpusat, dan tombol kapsul putih kontras.
 * 8. Footer: Minimalis gelap terstruktur.
 */
import fs from 'node:fs';
import path from 'node:path';

const AKAR = path.resolve(import.meta.dirname, '..');
const INDEX_PATH = path.join(AKAR, 'public', 'index.html');

console.log('Menghasilkan Landing Page Lengkap & Terpadu...');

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
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Newsreader:ital,opsz,wght@1,6..72,400;1,6..72,500;1,6..72,600&family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,300,0,0&display=swap" rel="stylesheet">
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
       1. FLOATING PILL NAVBAR
       ============================================================ -->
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

        <!-- Desktop Menu Tengah (Bahasa Indonesia Konsisten) -->
        <ul class="hidden md:flex items-center gap-1 text-[13px] font-semibold text-slate-200">
          <li><a class="nav-link rounded-full px-3.5 py-1.5 transition-colors hover:text-white hover:bg-white/[0.10]" href="#hero">Beranda</a></li>
          <li><a class="nav-link rounded-full px-3.5 py-1.5 transition-colors hover:text-white hover:bg-white/[0.10]" href="#features">Layanan</a></li>
          <li><a class="nav-link rounded-full px-3.5 py-1.5 transition-colors hover:text-white hover:bg-white/[0.10]" href="#radar">Data Pasar</a></li>
          <li><a class="nav-link rounded-full px-3.5 py-1.5 transition-colors hover:text-white hover:bg-white/[0.10]" href="#about">Tentang Kami</a></li>
          <li><a class="nav-link rounded-full px-3.5 py-1.5 transition-colors hover:text-white hover:bg-white/[0.10]" href="#faq">Bantuan</a></li>
          <li><a class="nav-link rounded-full px-3.5 py-1.5 transition-colors hover:text-white hover:bg-white/[0.10]" href="#kontak">Kontak</a></li>
        </ul>

        <!-- Action Buttons Kanan (Masuk + Buka Layanan Putih Kontras) -->
        <div class="hidden sm:flex items-center gap-3">
          <a class="text-[13px] font-bold text-slate-200 hover:text-white transition-colors px-2.5 py-1 rounded-full hover:bg-white/10" href="/login">Masuk</a>
          <a class="btn-pill btn-pill-white text-[13px] py-2 px-4 shadow-lg font-bold" href="#cell-widget">
            <span>Buka Layanan</span>
            <span class="text-[12px]">↗</span>
          </a>
        </div>

        <!-- Mobile Toggle -->
        <button id="nav-toggle" type="button" aria-label="Buka menu navigasi" aria-expanded="false" class="flex size-9 items-center justify-center rounded-full border border-white/20 bg-white/[0.08] text-white md:hidden">
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">menu</span>
        </button>
      </nav>
    </div>

    <!-- Mobile Drawer -->
    <div id="nav-drawer" class="hidden md:hidden fixed inset-x-4 top-20 z-50 rounded-3xl border border-white/20 bg-slate-900/98 p-6 backdrop-blur-2xl shadow-2xl">
      <ul class="flex flex-col gap-3 text-body-md font-semibold text-slate-200">
        <li><a class="nav-drawer-link block py-2.5 px-3 rounded-xl hover:bg-white/[0.08]" href="#hero">Beranda</a></li>
        <li><a class="nav-drawer-link block py-2.5 px-3 rounded-xl hover:bg-white/[0.08]" href="#features">Layanan Digital</a></li>
        <li><a class="nav-drawer-link block py-2.5 px-3 rounded-xl hover:bg-white/[0.08]" href="#radar">Data Pasar Realtime</a></li>
        <li><a class="nav-drawer-link block py-2.5 px-3 rounded-xl hover:bg-white/[0.08]" href="#about">Tentang Kami</a></li>
        <li><a class="nav-drawer-link block py-2.5 px-3 rounded-xl hover:bg-white/[0.08]" href="#faq">Pusat Bantuan (FAQ)</a></li>
        <li><a class="nav-drawer-link block py-2.5 px-3 rounded-xl hover:bg-white/[0.08]" href="#kontak">Kontak Resmi</a></li>
      </ul>
      <div class="mt-6 pt-5 border-t border-white/15 flex flex-col gap-3">
        <a class="btn-pill btn-pill-dark w-full justify-center font-bold" href="/login">Masuk ke Akun</a>
        <a class="btn-pill btn-pill-white w-full justify-center font-bold" href="#cell-widget">
          Buka Layanan ↗
        </a>
      </div>
    </div>
  </header>

  <main id="main">

    <!-- ============================================================
         2. HERO: CINEMATIC ATMOSPHERIC HERO
         ============================================================ -->
    <section id="hero" class="hero-cinematic-bg relative min-h-[96vh] flex flex-col justify-between overflow-hidden px-4 pt-8 pb-8 lg:pt-14 lg:pb-12">
      
      <!-- Gradient overlay halus agar konten menyatu mulus ke canvas hitam di dasar -->
      <div class="absolute inset-0 bg-gradient-to-b from-[#070C14]/35 via-transparent to-[#070C14] pointer-events-none"></div>

      <div class="container-max max-w-6xl mx-auto w-full relative z-10 flex-1 flex flex-col justify-between">
        
        <!-- UPPER HERO STAGE -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start pt-4 my-auto">
          
          <!-- Sisi Kiri: Tagline Badge + H1 Dua Baris Bold Putih + Subheadline + Direct CTA Glass Pill -->
          <div class="lg:col-span-7 flex flex-col items-start pt-2">
            <!-- Badge Kapsul -->
            <div class="inline-flex items-center gap-2 rounded-full border border-white/25 bg-slate-900/75 px-4 py-1.5 text-[12px] font-bold text-slate-100 backdrop-blur-md mb-6 shadow-xl">
              <span class="text-amber-300">✦</span>
              <span>Infrastruktur Ekosistem Digital Terpadu</span>
            </div>

            <!-- H1 Dua Baris Besar Tebal Putih -->
            <h1 id="hero-title" class="text-white text-[42px] sm:text-[56px] lg:text-[66px] font-black tracking-[-0.03em] leading-[1.05] mb-5">
              Satu Ekosistem<br>
              Transaksi Digital
            </h1>

            <!-- Subheadline Kontras Tinggi -->
            <p class="text-slate-100 text-base sm:text-lg max-w-lg leading-relaxed mb-6 font-normal drop-shadow">
              Pusat transaksi pulsa, kuota data, token listrik PLN, solusi bisnis digital, dan pemantauan data pasar Indonesia dalam satu platform terpadu yang aman dan transparan.
            </p>

            <!-- CTA Action Buttons -->
            <div class="flex flex-wrap items-center gap-3.5">
              <button type="button" onclick="document.getElementById('cell-phone').focus();" class="inline-flex items-center gap-2.5 rounded-full border border-white/30 bg-white/20 hover:bg-white/30 px-6 py-3 text-[14px] font-bold text-white backdrop-blur-md transition-all shadow-2xl hover:border-white/50">
                <span>Mulai Transaksi</span>
                <span class="text-[13px]">↗</span>
              </button>
              <a href="#features" class="btn-pill btn-pill-dark text-[14px] py-3 px-5 font-semibold text-slate-100">
                <span>Jelajahi Ekosistem</span>
              </a>
            </div>
          </div>

          <!-- Sisi Kanan: KARTU INTERAKTIF UNIFRASCELL -->
          <div class="lg:col-span-5 flex justify-center lg:justify-end">
            <div class="w-full max-w-[380px] rounded-3xl border border-white/20 bg-slate-950/90 backdrop-blur-2xl p-5 sm:p-6 shadow-2xl relative overflow-hidden">
              
              <!-- Subtle card accent glow -->
              <div class="absolute -right-12 -top-12 size-36 bg-sky-500/15 rounded-full blur-3xl pointer-events-none"></div>

              <!-- Card Top Header -->
              <div class="flex items-center justify-between pb-3.5 border-b border-white/10 mb-4">
                <div class="flex items-center gap-2.5">
                  <div class="flex size-9 items-center justify-center rounded-xl bg-blue-500/20 text-sky-400 border border-sky-400/40">
                    <span class="material-symbols-outlined text-[18px]">cell_tower</span>
                  </div>
                  <div>
                    <h3 class="text-[16px] font-bold text-white tracking-tight leading-tight">UnifrasCell Gateway</h3>
                    <p class="text-[12px] text-slate-300 font-medium">Pulsa &amp; Kuota Data Nasional</p>
                  </div>
                </div>
                <span id="cell-badge" class="pill-badge-green text-[10px]">
                  <span class="size-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  Katalog Aktif
                </span>
              </div>

              <!-- Interactive Form (id="cell-widget") -->
              <form id="cell-widget" class="space-y-3.5" onsubmit="return false;">
                <!-- Phone input with auto operator badge -->
                <div>
                  <div class="flex items-center justify-between mb-1.5 text-[12px] font-bold text-slate-100">
                    <label for="cell-phone" class="flex items-center gap-1">
                      <span class="material-symbols-outlined text-[14px] text-sky-400">phone_android</span>
                      <span>Nomor Handphone</span>
                    </label>
                    <span id="cell-operator" class="hidden px-2.5 py-0.5 rounded-full bg-sky-500/25 text-sky-300 font-bold text-[10px] border border-sky-400/40 uppercase tracking-wider">
                      Operator
                    </span>
                  </div>
                  <input
                    id="cell-phone"
                    type="tel"
                    inputmode="numeric"
                    autocomplete="tel"
                    placeholder="Contoh: 081234567890"
                    maxlength="15"
                    class="w-full rounded-xl border border-white/20 bg-slate-900/95 px-3.5 py-2.5 text-[13px] text-white font-medium placeholder:text-slate-400 focus:border-sky-400 focus:outline-none transition-all"
                  />
                </div>

                <!-- Nominal select -->
                <div>
                  <label for="cell-nominal" class="block mb-1.5 text-[12px] font-bold text-slate-100">
                    Pilihan Nominal Produk
                  </label>
                  <select
                    id="cell-nominal"
                    disabled
                    class="w-full rounded-xl border border-white/20 bg-slate-900/95 px-3.5 py-2.5 text-[13px] text-white font-medium focus:border-sky-400 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    <option value="">Masukkan nomor handphone dulu</option>
                  </select>
                </div>

                <!-- Quick Nominal Chips -->
                <div class="flex items-center gap-1.5 pt-0.5">
                  <span class="text-[11px] text-slate-300 font-semibold mr-1">Cepat:</span>
                  <button type="button" data-quick-nominal="5.000" class="px-2.5 py-1 rounded-lg bg-white/[0.08] hover:bg-white/[0.18] text-[11px] font-bold text-slate-100 border border-white/15 transition-colors">5.000</button>
                  <button type="button" data-quick-nominal="10.000" class="px-2.5 py-1 rounded-lg bg-white/[0.08] hover:bg-white/[0.18] text-[11px] font-bold text-slate-100 border border-white/15 transition-colors">10.000</button>
                  <button type="button" data-quick-nominal="25.000" class="px-2.5 py-1 rounded-lg bg-white/[0.08] hover:bg-white/[0.18] text-[11px] font-bold text-slate-100 border border-white/15 transition-colors">25.000</button>
                  <button type="button" data-quick-nominal="50.000" class="px-2.5 py-1 rounded-lg bg-white/[0.08] hover:bg-white/[0.18] text-[11px] font-bold text-slate-100 border border-white/15 transition-colors">50.000</button>
                </div>

                <!-- Live Price Display Box -->
                <div class="rounded-xl border border-white/15 bg-white/[0.05] px-3.5 py-2.5 flex items-center justify-between">
                  <div class="text-left">
                    <span class="block text-[11px] uppercase font-bold text-slate-200 tracking-wider">Harga Riil Grosir</span>
                    <span class="text-[11px] text-slate-300 font-medium">Tanpa biaya admin siluman</span>
                  </div>
                  <span id="cell-price-preview" class="text-[17px] font-black text-slate-300 tabular-nums">Rp —</span>
                </div>

                <!-- Submit Button -->
                <button
                  id="cell-submit"
                  type="submit"
                  disabled
                  class="btn-pill btn-pill-blue w-full py-2.5 text-[13px] font-bold shadow-lg shadow-blue-600/35"
                >
                  <span>Lanjutkan Transaksi</span>
                  <span class="text-xs">↗</span>
                </button>

                <div id="cell-msg" class="text-[11px] text-amber-300 font-medium text-center min-h-[16px]"></div>
              </form>

              <!-- Card Footer Trust Badges -->
              <div class="flex items-center justify-between text-[11px] text-slate-300 pt-3 border-t border-white/10 mt-1 font-medium">
                <span class="flex items-center gap-1"><span class="material-symbols-outlined text-[13px] text-emerald-400">bolt</span>~1.2 Detik</span>
                <span class="flex items-center gap-1"><span class="material-symbols-outlined text-[13px] text-sky-400">verified</span>60 Produk</span>
                <span class="flex items-center gap-1"><span class="material-symbols-outlined text-[13px] text-amber-400">lock</span>QRIS &amp; Bank</span>
              </div>
            </div>
          </div>

        </div>

        <!-- LOWER HERO STAGE -->
        <div class="mt-auto pt-10 pb-2 flex flex-col sm:flex-row items-stretch sm:items-end justify-between gap-4">
          
          <!-- WIDGET KIRI: TIKET PASAR & KURS -->
          <div class="w-full sm:w-auto sm:min-w-[290px] max-w-sm">
            <div class="rounded-2xl border border-white/20 bg-slate-950/85 backdrop-blur-xl p-3.5 shadow-2xl">
              <div class="flex items-center justify-between text-[11px] text-slate-300 mb-2 font-medium">
                <span class="font-bold text-slate-100">Rabu, 09 Sep</span>
                <span class="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/25 text-emerald-300 border border-emerald-500/40">LIVE</span>
              </div>
              
              <!-- Route Display: USD -> IDR -->
              <div class="flex items-center justify-between py-1.5 border-y border-white/15 my-1">
                <div class="text-left">
                  <span class="text-[15px] font-black text-white tracking-tight">USD</span>
                  <span class="block text-[11px] text-slate-300 font-medium">Valas</span>
                </div>
                <div class="flex flex-col items-center px-2">
                  <span class="text-[9px] text-slate-300 font-mono font-semibold">Realtime</span>
                  <div class="flex items-center gap-1 text-sky-400">
                    <span class="h-[1px] w-6 bg-sky-400/60"></span>
                    <span class="material-symbols-outlined text-[13px]">currency_exchange</span>
                    <span class="h-[1px] w-6 bg-sky-400/60"></span>
                  </div>
                </div>
                <div class="text-right">
                  <span class="text-[15px] font-black text-white tracking-tight">IDR</span>
                  <span class="block text-[11px] text-slate-300 font-medium">Rupiah</span>
                </div>
              </div>

              <!-- Price & Index stats -->
              <div class="flex items-baseline justify-between mt-2 pt-1 text-xs">
                <div data-quote="usdidr">
                  <span data-price class="text-[16px] font-black text-white tabular-nums">Rp 17.613</span>
                  <span data-change class="text-[10px] text-emerald-400 font-bold ml-1">−0.62%</span>
                </div>
                <div data-quote="ihsg" class="text-right">
                  <span class="text-[11px] text-slate-300 font-semibold">IHSG: </span>
                  <span data-price class="text-[13px] font-black text-white tabular-nums">6.686</span>
                  <span data-change class="text-[10px] text-emerald-400 font-bold ml-1">+0.27%</span>
                </div>
              </div>
            </div>
          </div>

          <!-- WIDGET KANAN: NETWORK TRUST STATEMENT -->
          <div class="w-full sm:w-auto sm:min-w-[300px] max-w-md">
            <div class="rounded-2xl border border-white/20 bg-slate-950/85 backdrop-blur-xl p-3.5 shadow-2xl flex flex-col justify-between">
              <div class="flex items-center gap-2 mb-2">
                <span class="flex size-7 items-center justify-center rounded-full bg-sky-500/20 text-sky-400 border border-sky-400/35">
                  <span class="material-symbols-outlined text-[16px]">public</span>
                </span>
                <span class="text-[12px] font-bold text-white uppercase tracking-wider">Jangkauan Nasional</span>
              </div>
              <p class="text-[12px] text-slate-200 leading-relaxed font-normal">
                Infrastruktur transaksi terpercaya menghubungkan 6 operator telekomunikasi nasional dan jalur pembayaran resmi Indonesia tanpa perantara berlapis.
              </p>
            </div>
          </div>

        </div>

      </div>
    </section>

    <!-- ============================================================
         3. SECTION: FEATURE SHOWCASE CAROUSEL (Persis Screenshot 2)
         ============================================================ -->
    <section id="features" class="scroll-mt-28 px-4 py-20 md:py-28 border-t border-white/10 bg-[#070C14]">
      <div class="container-max max-w-6xl">
        
        <!-- Header & Top Action Buttons -->
        <div class="text-center max-w-3xl mx-auto mb-14">
          <!-- Floating Avatar Stack -->
          <div class="flex items-center justify-center gap-2 mb-4">
            <div class="flex -space-x-2">
              <span class="inline-flex size-8 items-center justify-center rounded-full bg-blue-600 font-bold text-white text-[11px] border-2 border-slate-900">U1</span>
              <span class="inline-flex size-8 items-center justify-center rounded-full bg-emerald-600 font-bold text-white text-[11px] border-2 border-slate-900">U2</span>
              <span class="inline-flex size-8 items-center justify-center rounded-full bg-amber-600 font-bold text-white text-[11px] border-2 border-slate-900">U3</span>
            </div>
            <span class="text-[12px] text-slate-300 font-medium">Terhubung ke 6 Operator Nasional</span>
          </div>

          <h2 class="text-[32px] sm:text-[44px] font-black text-white tracking-[-0.02em] leading-tight mb-4">
            Satu Ekosistem Cerdas untuk <em class="font-serif italic font-normal text-sky-300">Seluruh Kebutuhan</em>.
          </h2>
          <p class="text-slate-200 text-body-md leading-relaxed mb-6">
            Infrastruktur digital terintegrasi yang menyederhanakan transaksi harian, perangkat lunak solusi usaha, dan akses data pasar finansial Indonesia.
          </p>

          <div class="flex flex-wrap items-center justify-center gap-3">
            <a href="#cell-widget" class="btn-pill btn-pill-white text-[13px] py-2 px-5 font-bold shadow-lg">
              <span>Buka UnifrasCell</span>
              <span class="text-[12px]">↗</span>
            </a>
            <a href="#about" class="btn-pill btn-pill-dark text-[13px] py-2 px-5 font-semibold text-slate-100">
              <span>• Pelajari Arah</span>
            </a>
          </div>
        </div>

        <!-- 4 Feature Cards (Persis Carousel Screenshot 2) -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-14">
          
          <!-- Card 1: UnifrasCell Gateway -->
          <div class="rounded-3xl border border-white/15 bg-slate-950/80 backdrop-blur-xl p-4 flex flex-col justify-between hover:border-sky-400/40 transition-all group">
            <div class="relative h-48 w-full rounded-2xl overflow-hidden mb-4">
              <img src="/assets/cell-preview.jpg" alt="UnifrasCell Gateway" class="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500" />
              <div class="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-black/20"></div>
              <span class="absolute top-3 left-3 flex size-8 items-center justify-center rounded-full bg-black/60 text-sky-400 backdrop-blur-md border border-white/10">
                <span class="material-symbols-outlined text-[16px]">bolt</span>
              </span>
              <span class="absolute top-3 right-3 pill-badge-green text-[10px]">
                <span class="size-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                LIVE
              </span>
            </div>
            <div>
              <h3 class="text-[17px] font-bold text-white mb-1.5">UnifrasCell Gateway</h3>
              <p class="text-[12px] text-slate-200 leading-relaxed">
                Beli pulsa, kuota data, dan token listrik PLN dengan konfirmasi instan 24 jam serta harga grosir transparan.
              </p>
            </div>
          </div>

          <!-- Card 2: UNIFRAS Bisnis (SaaS) -->
          <div class="rounded-3xl border border-white/15 bg-slate-950/80 backdrop-blur-xl p-4 flex flex-col justify-between hover:border-sky-400/40 transition-all group">
            <div class="relative h-48 w-full rounded-2xl overflow-hidden mb-4">
              <img src="/assets/saas-preview.jpg" alt="UNIFRAS Bisnis SaaS" class="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500" />
              <div class="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-black/20"></div>
              <span class="absolute top-3 left-3 flex size-8 items-center justify-center rounded-full bg-black/60 text-amber-400 backdrop-blur-md border border-white/10">
                <span class="material-symbols-outlined text-[16px]">business_center</span>
              </span>
              <span class="absolute top-3 right-3 pill-tag pill-tag-dev text-[10px]">
                SEDANG DIBANGUN
              </span>
            </div>
            <div>
              <h3 class="text-[17px] font-bold text-white mb-1.5">UNIFRAS Bisnis (SaaS)</h3>
              <p class="text-[12px] text-slate-200 leading-relaxed">
                Perangkat lunak solusi usaha berbasis langganan untuk efisiensi operasional pelaku UMKM dan reseller.
              </p>
            </div>
          </div>

          <!-- Card 3: UNIFRAS Market -->
          <div class="rounded-3xl border border-white/15 bg-slate-950/80 backdrop-blur-xl p-4 flex flex-col justify-between hover:border-sky-400/40 transition-all group">
            <div class="relative h-48 w-full rounded-2xl overflow-hidden mb-4">
              <img src="/assets/market-preview.jpg" alt="UNIFRAS Market" class="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500" />
              <div class="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-black/20"></div>
              <span class="absolute top-3 left-3 flex size-8 items-center justify-center rounded-full bg-black/60 text-sky-400 backdrop-blur-md border border-white/10">
                <span class="material-symbols-outlined text-[16px]">trending_up</span>
              </span>
              <span class="absolute top-3 right-3 pill-tag pill-tag-plan text-[10px]">
                PERENCANAAN
              </span>
            </div>
            <div>
              <h3 class="text-[17px] font-bold text-white mb-1.5">UNIFRAS Market</h3>
              <p class="text-[12px] text-slate-200 leading-relaxed">
                Portal informasi data pasar finansial: pantauan pergerakan saham IDX, nilai tukar mata uang, dan indikator makro.
              </p>
            </div>
          </div>

          <!-- Card 4: UNIFRAS News -->
          <div class="rounded-3xl border border-white/15 bg-slate-950/80 backdrop-blur-xl p-4 flex flex-col justify-between hover:border-sky-400/40 transition-all group">
            <div class="relative h-48 w-full rounded-2xl overflow-hidden mb-4">
              <img src="/assets/news-preview.jpg" alt="UNIFRAS News" class="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500" />
              <div class="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-black/20"></div>
              <span class="absolute top-3 left-3 flex size-8 items-center justify-center rounded-full bg-black/60 text-emerald-400 backdrop-blur-md border border-white/10">
                <span class="material-symbols-outlined text-[16px]">menu_book</span>
              </span>
              <span class="absolute top-3 right-3 pill-tag pill-tag-plan text-[10px]">
                PERENCANAAN
              </span>
            </div>
            <div>
              <h3 class="text-[17px] font-bold text-white mb-1.5">UNIFRAS News</h3>
              <p class="text-[12px] text-slate-200 leading-relaxed">
                Kanal jurnalisme ekonomi independen yang mengutamakan riset mendalam dan bacaan berkualitas tanpa clickbait.
              </p>
            </div>
          </div>

        </div>

        <!-- Interactive Control Dock (Persis Dock Bawah Screenshot 2) -->
        <div class="rounded-2xl border border-white/15 bg-slate-950/80 backdrop-blur-xl p-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <!-- Kiri: Pills Tab Kategori -->
          <div class="flex flex-wrap items-center gap-2">
            <button type="button" class="btn-pill btn-pill-white text-[12px] py-1.5 px-4 font-bold shadow">Semua Layanan</button>
            <button type="button" onclick="document.getElementById('cell-phone').focus();" class="btn-pill btn-pill-dark text-[12px] py-1.5 px-3.5 font-medium">Transaksi Harian</button>
            <a href="/produk/saas" class="btn-pill btn-pill-dark text-[12px] py-1.5 px-3.5 font-medium">Solusi Bisnis</a>
            <a href="/produk/market" class="btn-pill btn-pill-dark text-[12px] py-1.5 px-3.5 font-medium">Pantauan Pasar</a>
          </div>

          <!-- Kanan: Tag Cepat Mitra & Kategori -->
          <div class="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-300">
            <span class="text-slate-400 font-semibold mr-1">Jaringan:</span>
            <span class="px-2.5 py-1 rounded-lg bg-white/[0.06] border border-white/10">Telkomsel</span>
            <span class="px-2.5 py-1 rounded-lg bg-white/[0.06] border border-white/10">Indosat</span>
            <span class="px-2.5 py-1 rounded-lg bg-white/[0.06] border border-white/10">XL Axiata</span>
            <span class="px-2.5 py-1 rounded-lg bg-white/[0.06] border border-white/10">PLN Prabayar</span>
          </div>
        </div>

      </div>
    </section>

    <!-- ============================================================
         4. WORLD INTELLIGENCE & DISCOVERY CARDS (Persis Screenshot 1)
         ============================================================ -->
    <section id="radar" class="scroll-mt-28 px-4 py-20 md:py-28 bg-[#050910] border-t border-white/10">
      <div class="container-max max-w-6xl">
        
        <!-- Top 2-Column: Route Radar + 3D Dot Globe (Persis Atas Screenshot 1) -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch mb-16">
          
          <!-- Kartu Kiri: Radar Intelijen -->
          <div class="lg:col-span-5 bento-card-cinematic flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between mb-6">
                <span class="pill-badge-green"><span class="size-1.5 rounded-full bg-emerald-400 animate-pulse"></span>AKTIF</span>
                <span class="text-[12px] text-slate-300 font-medium">Pembaruan: Realtime</span>
              </div>
              
              <span class="text-[12px] font-mono uppercase tracking-widest text-sky-400 block mb-2 font-bold">MONITORING EKONOMI &amp; DATA</span>
              <h3 class="text-[28px] sm:text-[34px] font-black text-white tracking-tight leading-tight mb-4">
                Route Radar <em class="font-serif italic font-normal text-sky-300">Intelijen</em>.
              </h3>
              <p class="text-slate-200 text-body-md leading-relaxed mb-6">
                Pemantauan 590 sumber resmi dunia, indeks bursa saham, dan indikator ekonomi makro dalam format data terverifikasi tanpa manipulasi informasi.
              </p>
            </div>

            <div>
              <div class="flex items-center gap-3 mb-6">
                <a href="/produk/market" class="btn-pill btn-pill-white text-[13px] font-bold">Eksplorasi Data ↗</a>
              </div>

              <!-- Stepper dots indicator (Persis Screenshot 1) -->
              <div class="flex items-center gap-2 pt-4 border-t border-white/10">
                <span class="size-2 rounded-full bg-sky-400"></span>
                <span class="size-2 rounded-full bg-slate-600"></span>
                <span class="size-2 rounded-full bg-slate-600"></span>
                <span class="size-2 rounded-full bg-slate-600"></span>
                <span class="text-[11px] text-slate-300 font-medium ml-2">Node 1 dari 4 Aktif</span>
              </div>
            </div>
          </div>

          <!-- Kartu Kanan: Three.js 3D Dot Globe (Persis Screenshot 1) -->
          <div class="lg:col-span-7 bento-card-cinematic flex flex-col justify-between overflow-hidden relative min-h-[420px]">
            <div class="flex items-center justify-between z-10 relative mb-4">
              <div class="flex items-center gap-2">
                <span class="material-symbols-outlined text-sky-400 text-[18px]">public</span>
                <span class="text-[13px] font-bold text-white tracking-wide">World Intelligence Map</span>
              </div>
              <span class="text-[11px] px-2.5 py-1 rounded-full bg-sky-950/80 border border-sky-400/30 text-sky-300 font-mono font-bold">
                590 Titik Sumber Resmi
              </span>
            </div>

            <div class="relative w-full flex items-center justify-center my-auto min-h-[340px]">
              <div class="globe-wrap relative size-[280px] sm:size-[320px] md:size-[360px] mx-auto flex items-center justify-center" id="globe-wrap">
                <canvas class="globe-canvas size-full rounded-full" id="globe-canvas" aria-label="Visualisasi bola dunia 3D interaktif"></canvas>
              </div>
            </div>
            <p class="globe-note hidden text-center text-[11px] text-slate-400" id="globe-note"></p>

            <div class="flex flex-wrap items-center gap-2 z-10 relative pt-4 border-t border-white/10 text-[11px]">
              <span class="text-slate-300 font-semibold">Filter Data:</span>
              <button type="button" class="pill-filter text-[10px] py-1 px-2.5 active" data-filter="all">Semua (590)</button>
              <button type="button" class="pill-filter text-[10px] py-1 px-2.5" data-filter="central_banks">Bank Sentral</button>
              <button type="button" class="pill-filter text-[10px] py-1 px-2.5" data-filter="commodities">Komoditas</button>
              <button type="button" class="pill-filter text-[10px] py-1 px-2.5" data-filter="disaster">Kebencanaan</button>
            </div>
          </div>

        </div>

        <!-- Discovery Section Title & Filter Pills (Persis Bawah Screenshot 1) -->
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span class="pill-tag pill-tag-plan text-[11px] text-sky-300 border-sky-500/30 mb-2 inline-block font-bold">KATALOG EKOSISTEM</span>
            <h3 class="text-[28px] sm:text-[38px] font-black text-white tracking-tight">
              Eksplorasi Layanan <em class="font-serif italic font-normal text-sky-300">Pilihan</em>.
            </h3>
          </div>
          <p class="text-slate-200 text-[13px] max-w-md leading-relaxed">
            Pilihan produk digital dan solusi usaha terintegrasi yang dirancang untuk mendukung aktivitas harian Anda.
          </p>
        </div>

        <!-- Filter Pills Navigation (Persis All Trips, Beach, City, etc. di Screenshot 1) -->
        <div class="flex flex-wrap items-center gap-2 mb-8">
          <button type="button" class="btn-pill btn-pill-white text-[12px] py-1.5 px-4 font-bold shadow">Semua Layanan</button>
          <button type="button" onclick="document.getElementById('cell-phone').focus();" class="btn-pill btn-pill-dark text-[12px] py-1.5 px-4 font-medium">Pulsa &amp; Data</button>
          <button type="button" onclick="document.getElementById('cell-phone').focus();" class="btn-pill btn-pill-dark text-[12px] py-1.5 px-4 font-medium">Token Listrik PLN</button>
          <a href="/produk/saas" class="btn-pill btn-pill-dark text-[12px] py-1.5 px-4 font-medium">UNIFRAS Bisnis (SaaS)</a>
          <a href="/produk/market" class="btn-pill btn-pill-dark text-[12px] py-1.5 px-4 font-medium">Data Pasar Modal</a>
        </div>

        <!-- 3-Column Discovery Cards Grid (Persis 3 Kartu Bawah Screenshot 1) -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          <!-- Card 1: Pulsa & Data -->
          <div class="rounded-3xl border border-white/15 bg-slate-950/80 backdrop-blur-xl p-4 flex flex-col justify-between hover:border-sky-400/40 transition-all group">
            <div class="relative h-48 w-full rounded-2xl overflow-hidden mb-4">
              <img src="/assets/cell-preview.jpg" alt="Pulsa & Data" class="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500" />
              <div class="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-black/30"></div>
              <span class="absolute top-3 left-3 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-black/60 text-white backdrop-blur-md border border-white/10">
                Semua Provider
              </span>
              <span class="absolute top-3 right-3 flex size-7 items-center justify-center rounded-full bg-black/60 text-emerald-400 backdrop-blur-md border border-white/10">
                <span class="material-symbols-outlined text-[15px]">bookmark</span>
              </span>
            </div>
            <div>
              <div class="flex items-center justify-between gap-2 mb-2">
                <h4 class="text-[18px] font-bold text-white tracking-tight">Pulsa &amp; Paket Kuota</h4>
                <span class="text-[12px] font-bold px-2.5 py-0.5 rounded-full bg-white text-slate-950">Mulai Rp 5.300</span>
              </div>
              <p class="text-[12px] text-slate-200 leading-relaxed mb-4">
                Tersedia untuk Telkomsel, Indosat, XL, Smartfren, Axis, dan Tri dengan pengiriman instan detik ini juga.
              </p>
              <div class="pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-300">
                <span>⏱ 24 Jam Nonstop</span>
                <span class="text-sky-300 font-bold">60 Produk Aktif ↗</span>
              </div>
            </div>
          </div>

          <!-- Card 2: Token Listrik PLN -->
          <div class="rounded-3xl border border-white/15 bg-slate-950/80 backdrop-blur-xl p-4 flex flex-col justify-between hover:border-sky-400/40 transition-all group">
            <div class="relative h-48 w-full rounded-2xl overflow-hidden mb-4">
              <img src="/assets/saas-preview.jpg" alt="Token Listrik PLN" class="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500" />
              <div class="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-black/30"></div>
              <span class="absolute top-3 left-3 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-black/60 text-white backdrop-blur-md border border-white/10">
                PLN Prabayar
              </span>
              <span class="absolute top-3 right-3 flex size-7 items-center justify-center rounded-full bg-black/60 text-emerald-400 backdrop-blur-md border border-white/10">
                <span class="material-symbols-outlined text-[15px]">bookmark</span>
              </span>
            </div>
            <div>
              <div class="flex items-center justify-between gap-2 mb-2">
                <h4 class="text-[18px] font-bold text-white tracking-tight">Token Listrik PLN</h4>
                <span class="text-[12px] font-bold px-2.5 py-0.5 rounded-full bg-white text-slate-950">Rp 20k - Rp 1jt</span>
              </div>
              <p class="text-[12px] text-slate-200 leading-relaxed mb-4">
                Beli token listrik PLN tanpa antre. Kode stroom 20-digit langsung muncul di layar dan tersimpan di akun.
              </p>
              <div class="pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-300">
                <span>⚡ Langsung Masuk</span>
                <span class="text-sky-300 font-bold">Resmi PLN ↗</span>
              </div>
            </div>
          </div>

          <!-- Card 3: UNIFRAS Bisnis (SaaS) -->
          <div class="rounded-3xl border border-white/15 bg-slate-950/80 backdrop-blur-xl p-4 flex flex-col justify-between hover:border-sky-400/40 transition-all group">
            <div class="relative h-48 w-full rounded-2xl overflow-hidden mb-4">
              <img src="/assets/market-preview.jpg" alt="UNIFRAS Bisnis SaaS" class="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500" />
              <div class="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-black/30"></div>
              <span class="absolute top-3 left-3 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-black/60 text-white backdrop-blur-md border border-white/10">
                Solusi Bisnis
              </span>
              <span class="absolute top-3 right-3 flex size-7 items-center justify-center rounded-full bg-black/60 text-emerald-400 backdrop-blur-md border border-white/10">
                <span class="material-symbols-outlined text-[15px]">bookmark</span>
              </span>
            </div>
            <div>
              <div class="flex items-center justify-between gap-2 mb-2">
                <h4 class="text-[18px] font-bold text-white tracking-tight">UNIFRAS Bisnis (SaaS)</h4>
                <span class="text-[12px] font-bold px-2.5 py-0.5 rounded-full bg-white text-slate-950">Mulai Rp 49k/bln</span>
              </div>
              <p class="text-[12px] text-slate-200 leading-relaxed mb-4">
                Perangkat lunak otomatisasi operasional dan laporan usaha terstruktur bagi pemilik usaha UMKM dan reseller.
              </p>
              <div class="pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-300">
                <span>💼 Free · Starter · Pro</span>
                <span class="text-sky-300 font-bold">Pelajari Arah ↗</span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </section>

    <!-- ============================================================
         5. SOCIAL PROOF & KEPATUHAN TATA KELOLA (Persis Screenshot 4)
         ============================================================ -->
    <section id="about" class="scroll-mt-28 px-4 py-20 md:py-28 border-t border-white/10 bg-[#070C14]">
      <div class="container-max max-w-6xl">
        
        <!-- Split Header (Persis Atas Screenshot 4) -->
        <div class="grid grid-cols-1 md:grid-cols-12 gap-6 items-end mb-14">
          <div class="md:col-span-7">
            <span class="pill-tag pill-tag-plan text-[11px] text-sky-300 border-sky-500/30 mb-3 inline-block font-bold">TATA KELOLA &amp; KEPATUHAN</span>
            <h2 class="text-[32px] sm:text-[44px] font-black text-white tracking-[-0.02em] leading-tight">
              Infrastruktur Terpercaya untuk <em class="font-serif italic font-normal text-sky-300">Indonesia</em>.
            </h2>
          </div>
          <div class="md:col-span-5">
            <p class="text-slate-200 text-body-md leading-relaxed">
              Beroperasi dengan komitmen penuh terhadap keterbukaan data, kepatuhan regulasi digital Republik Indonesia, dan keamanan privasi pengguna.
            </p>
          </div>
        </div>

        <!-- 3-Column Bento Grid (Persis Bawah Screenshot 4) -->
        <div class="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
          
          <!-- Kolom 1 (Kiri - 2 Kartu Bertumpuk): Avatar Stack Mini Card + Perlindungan Privasi Card -->
          <div class="md:col-span-4 flex flex-col gap-6">
            <!-- Top Mini Card: Jaringan Mitra Terpercaya -->
            <div class="rounded-3xl border border-white/15 bg-slate-950/80 backdrop-blur-xl p-5 flex flex-col justify-between">
              <div class="flex items-center gap-3 mb-3">
                <div class="flex -space-x-2">
                  <span class="inline-flex size-9 items-center justify-center rounded-full bg-blue-600 font-bold text-white text-[12px] border-2 border-slate-900">U1</span>
                  <span class="inline-flex size-9 items-center justify-center rounded-full bg-emerald-600 font-bold text-white text-[12px] border-2 border-slate-900">U2</span>
                  <span class="inline-flex size-9 items-center justify-center rounded-full bg-amber-600 font-bold text-white text-[12px] border-2 border-slate-900">U3</span>
                </div>
                <span class="text-[13px] font-black text-white">6 Operator Nasional &amp; Bank Utama</span>
              </div>
              <p class="text-[12px] text-slate-300 leading-relaxed">
                Koneksi jalur transaksi terintegrasi ke seluruh provider telekomunikasi dan perbankan nasional.
              </p>
            </div>

            <!-- Bottom Card: Perlindungan Privasi & Keamanan Data -->
            <div class="rounded-3xl border border-white/15 bg-slate-950/80 backdrop-blur-xl p-5 flex-1 flex flex-col justify-between">
              <div>
                <div class="flex size-10 items-center justify-center rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-400/40 mb-4">
                  <span class="material-symbols-outlined text-[20px]">lock</span>
                </div>
                <h3 class="text-[17px] font-bold text-white mb-2">Keamanan &amp; Privasi Data</h3>
                <p class="text-[12px] text-slate-200 leading-relaxed mb-4">
                  Data pengguna dilindungi dengan enkripsi menyeluruh berstandar perbankan. Informasi sensitif tidak pernah dibagikan ke pihak ketiga tanpa persetujuan Anda.
                </p>
              </div>
              <div class="pt-3 border-t border-white/10 text-[11px] text-slate-300 font-semibold">
                Enkripsi SSL/TLS 256-bit
              </div>
            </div>
          </div>

          <!-- Kolom 2 (Tengah - Medium Card): Transparansi Data & Layanan -->
          <div class="md:col-span-4 rounded-3xl border border-white/15 bg-slate-950/80 backdrop-blur-xl p-6 flex flex-col justify-between">
            <div>
              <div class="flex size-10 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-400/40 mb-4">
                <span class="material-symbols-outlined text-[20px]">verified</span>
              </div>
              <h3 class="text-[20px] font-bold text-white mb-2">Transparansi Nyata</h3>
              <p class="text-[13px] text-slate-200 leading-relaxed mb-4">
                Semua harga produk, kuota data, dan status katalog bersumber langsung dari sistem aktif tanpa rekayasa data atau biaya siluman.
              </p>
              <div class="p-4 rounded-2xl bg-white/[0.04] border border-white/10 my-4">
                <span class="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">Prinsip Kami</span>
                <p class="text-[12px] text-slate-200 font-medium italic">
                  "Informasi yang transparan membangun kepercayaan jangka panjang bagi setiap pengguna dan pelaku usaha."
                </p>
              </div>
            </div>
            <div>
              <a href="/syarat-ketentuan" class="btn-pill btn-pill-dark text-[12px] py-2 px-4 w-full justify-center font-semibold">
                <span>• Pelajari Legalitas</span>
                <span class="text-[11px]">↗</span>
              </a>
            </div>
          </div>

          <!-- Kolom 3 (Kanan - Tall Feature Card): Entitas Badan Hukum Resmi -->
          <div class="md:col-span-4 rounded-3xl border border-white/15 bg-slate-950/80 backdrop-blur-xl p-6 flex flex-col justify-between">
            <div>
              <div class="flex size-10 items-center justify-center rounded-2xl bg-blue-500/20 text-sky-400 border border-sky-400/40 mb-4">
                <span class="material-symbols-outlined text-[20px]">gavel</span>
              </div>
              <h3 class="text-[20px] font-bold text-white mb-2">Entitas Legal Terdaftar Resmi</h3>
              <p class="text-[13px] text-slate-200 leading-relaxed mb-4">
                Beroperasi di bawah payung hukum PT Unifras Digital Ekosistem dengan komitmen penuh terhadap kepatuhan hukum digital dan hak perlindungan konsumen di Indonesia.
              </p>
              <div class="space-y-2.5 my-4">
                <div class="flex items-center gap-2 text-[12px] text-slate-200">
                  <span class="material-symbols-outlined text-[16px] text-sky-400">check_circle</span>
                  <span>Badan Hukum Perseroan Terbatas</span>
                </div>
                <div class="flex items-center gap-2 text-[12px] text-slate-200">
                  <span class="material-symbols-outlined text-[16px] text-sky-400">check_circle</span>
                  <span>Kepatuhan Regulasi Transaksi Digital</span>
                </div>
                <div class="flex items-center gap-2 text-[12px] text-slate-200">
                  <span class="material-symbols-outlined text-[16px] text-sky-400">check_circle</span>
                  <span>Layanan Konsumen Resmi &amp; Terbuka</span>
                </div>
              </div>
            </div>
            
            <!-- Stepper dots indicator (Persis Screenshot 4 kanan) -->
            <div class="pt-4 border-t border-white/10 flex items-center justify-between">
              <div class="flex items-center gap-1.5">
                <span class="h-1.5 w-5 rounded-full bg-white"></span>
                <span class="size-1.5 rounded-full bg-slate-600"></span>
                <span class="size-1.5 rounded-full bg-slate-600"></span>
                <span class="size-1.5 rounded-full bg-slate-600"></span>
              </div>
              <span class="text-[11px] text-slate-400 font-medium">Terverifikasi</span>
            </div>
          </div>

        </div>

      </div>
    </section>

    <!-- ============================================================
         6. FAQ ACCORDION (Persis Screenshot 3 Atas)
         ============================================================ -->
    <section id="faq" class="scroll-mt-28 px-4 py-20 md:py-28 bg-[#050910] border-t border-white/10">
      <div class="container-max max-w-3xl mx-auto">
        
        <div class="text-center mb-14">
          <span class="pill-tag pill-tag-plan text-[11px] text-sky-300 border-sky-500/30 mb-3 inline-block font-bold">PUSAT BANTUAN</span>
          <h2 class="text-[32px] sm:text-[42px] font-black text-white tracking-tight">
            Pertanyaan yang Sering <em class="font-serif italic font-normal text-sky-300">Diajukan</em>.
          </h2>
          <p class="text-slate-300 text-body-md mt-2">Keterangan transparan seputar platform, transaksi, dan kemitraan.</p>
        </div>

        <!-- Single Column FAQ Accordion (Persis Screenshot 3 Atas) -->
        <div class="space-y-4" id="faq-list">
          
          <details class="bento-faq-item group">
            <summary class="flex items-center justify-between cursor-pointer gap-4">
              <h3 class="text-[16px] font-bold text-white">Apa itu PT Unifras Digital Ekosistem?</h3>
              <span class="bento-faq-toggle text-slate-300 font-bold text-[18px]">+</span>
            </summary>
            <div class="mt-3 pt-3 border-t border-white/10 text-slate-200 text-[13px] leading-relaxed font-normal">
              PT Unifras Digital Ekosistem adalah perusahaan teknologi Indonesia yang mengembangkan ekosistem digital terpadu, mencakup layanan transaksi harian (UnifrasCell), solusi operasional usaha (UNIFRAS Bisnis SaaS), jurnalisme riset (UNIFRAS News), serta pemantauan data pasar (UNIFRAS Market).
            </div>
          </details>

          <details class="bento-faq-item group" open>
            <summary class="flex items-center justify-between cursor-pointer gap-4">
              <h3 class="text-[16px] font-bold text-white">Layanan apa saja yang sudah bisa digunakan saat ini?</h3>
              <span class="bento-faq-toggle text-slate-300 font-bold text-[18px]">+</span>
            </summary>
            <div class="mt-3 pt-3 border-t border-white/10 text-slate-200 text-[13px] leading-relaxed font-normal">
              Layanan yang berstatus <strong>Tersedia Sekarang</strong> adalah UnifrasCell untuk transaksi pulsa, paket data, dan token listrik PLN. Layanan solusi usaha UMKM saat ini sedang dalam tahap pengembangan aktif, sedangkan portal News dan Market berada dalam perencanaan jangka panjang.
            </div>
          </details>

          <details class="bento-faq-item group">
            <summary class="flex items-center justify-between cursor-pointer gap-4">
              <h3 class="text-[16px] font-bold text-white">Bagaimana metode pembayaran yang didukung?</h3>
              <span class="bento-faq-toggle text-slate-300 font-bold text-[18px]">+</span>
            </summary>
            <div class="mt-3 pt-3 border-t border-white/10 text-slate-200 text-[13px] leading-relaxed font-normal">
              Unifras mendukung pembayaran multi-channel melalui QRIS resmi nasional (GoPay, OVO, DANA, BCA, Mandiri, BRI, dsb.) serta transfer bank otomatis dengan verifikasi transaksi instan.
            </div>
          </details>

          <details class="bento-faq-item group">
            <summary class="flex items-center justify-between cursor-pointer gap-4">
              <h3 class="text-[16px] font-bold text-white">Bagaimana UNIFRAS menjamin keamanan data dan akun pengguna?</h3>
              <span class="bento-faq-toggle text-slate-300 font-bold text-[18px]">+</span>
            </summary>
            <div class="mt-3 pt-3 border-t border-white/10 text-slate-200 text-[13px] leading-relaxed font-normal">
              Seluruh akun pengguna dan riwayat transaksi dilindungi oleh sistem otentikasi terenkripsi berstandar perbankan serta koneksi aman SSL/TLS 256-bit untuk memastikan keamanan penuh dan privasi data pribadi Anda.
            </div>
          </details>

        </div>

      </div>
    </section>

    <!-- ============================================================
         7. FINAL CTA BANNER (Persis Screenshot 3 Bawah)
         ============================================================ -->
    <section class="px-4 py-16 md:py-24">
      <div class="container-max max-w-5xl mx-auto">
        <div class="rounded-3xl border border-white/20 relative overflow-hidden shadow-2xl backdrop-blur-xl p-10 sm:p-14 md:p-16 text-center cta-banner-bg">
          
          <div class="relative z-10 max-w-2xl mx-auto flex flex-col items-center gap-6">
            <span class="pill-tag pill-tag-plan text-[11px] text-sky-300 border-sky-400/40 font-bold">MULAI HARI INI</span>
            
            <h2 class="text-[34px] sm:text-[48px] font-black text-white tracking-[-0.03em] leading-tight">
              Mulai Transaksi Digital yang <em class="font-serif italic font-normal text-sky-300">Cepat &amp; Transparan</em>.
            </h2>
            
            <p class="text-slate-100 text-body-md leading-relaxed font-normal">
              Dapatkan kemudahan pengisian pulsa harian, kuota data, dan token listrik PLN dengan harga grosir langsung tanpa biaya admin siluman.
            </p>

            <div class="flex flex-wrap items-center justify-center gap-4 pt-2">
              <button type="button" onclick="document.getElementById('cell-phone').focus(); window.scrollTo({top:0, behavior:'smooth'});" class="btn-pill btn-pill-white text-[14px] py-3 px-8 shadow-2xl font-bold">
                <span>Buka UnifrasCell</span>
                <span class="text-[13px]">↗</span>
              </button>
              <a href="/register" class="btn-pill btn-pill-dark text-[14px] py-3 px-6 font-semibold text-slate-100">
                <span>Daftar Akun Gratis</span>
              </a>
            </div>
          </div>

        </div>
      </div>
    </section>

  </main>

  <!-- ============================================================
       8. MINIMALIST DARK FOOTER
       ============================================================ -->
  <footer id="kontak" class="border-t border-white/15 bg-[#04070D] px-4 py-14 text-slate-300 text-[13px]">
    <div class="container-max max-w-6xl mx-auto">
      
      <div class="grid grid-cols-1 md:grid-cols-12 gap-8 pb-12 border-b border-white/10">
        <div class="md:col-span-4 flex flex-col gap-3">
          <a href="/" class="flex items-center gap-2 text-white" aria-label="UNIFRAS">
            <span class="font-black text-[20px] text-white tracking-tight">UNIFRAS<span class="text-amber-400">.</span></span>
          </a>
          <p class="text-slate-300 leading-relaxed text-[12px]">
            PT Unifras Digital Ekosistem adalah penyedia platform teknologi terpadu untuk transaksi harian, operasional usaha, dan keterbukaan informasi di Indonesia.
          </p>
          <div class="text-[11px] text-slate-400 pt-1 font-medium">
            PT Unifras Digital Ekosistem
          </div>
        </div>

        <div class="md:col-span-3 flex flex-col gap-2">
          <span class="font-bold uppercase text-[11px] tracking-wider text-white mb-1">Ekosistem Layanan</span>
          <a href="#hero" onclick="document.getElementById('cell-phone').focus();" class="hover:text-white transition-colors">UnifrasCell (Pulsa &amp; PPOB)</a>
          <a href="/produk/saas" class="hover:text-white transition-colors">UNIFRAS Bisnis (SaaS)</a>
          <a href="/produk/berita" class="hover:text-white transition-colors">UNIFRAS News (Riset &amp; Berita)</a>
          <a href="/produk/market" class="hover:text-white transition-colors">UNIFRAS Market (Intelijen IDX)</a>
        </div>

        <div class="md:col-span-3 flex flex-col gap-2">
          <span class="font-bold uppercase text-[11px] tracking-wider text-white mb-1">Legalitas &amp; Tata Kelola</span>
          <a href="/kebijakan-privasi" class="hover:text-white transition-colors">Kebijakan Privasi</a>
          <a href="/syarat-ketentuan" class="hover:text-white transition-colors">Syarat &amp; Ketentuan</a>
          <a href="/kebijakan-refund" class="hover:text-white transition-colors">Kebijakan Pengembalian Dana</a>
          <a href="/contact" class="hover:text-white transition-colors">Kontak &amp; Dukungan</a>
        </div>

        <div class="md:col-span-2 flex flex-col gap-2">
          <span class="font-bold uppercase text-[11px] tracking-wider text-white mb-1">Dukungan</span>
          <a href="mailto:support@unifras.com" class="hover:text-white transition-colors">support@unifras.com</a>
          <span class="text-slate-300 text-[11px] font-medium">Senin – Jumat: 09.00 – 17.00 WIB</span>
          <div class="pt-2">
            <span class="badge-live text-[9px]">● SERVER ONLINE</span>
          </div>
        </div>
      </div>

      <div class="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[12px] text-slate-300">
        <p>© 2026 PT Unifras Digital Ekosistem. Hak Cipta Dilindungi Undang-Undang.</p>
        <div class="flex items-center gap-4 font-medium">
          <span>Jakarta, Indonesia</span>
          <span>•</span>
          <a href="#hero" class="hover:text-white">Kembali ke Atas ↑</a>
        </div>
      </div>

    </div>
  </footer>

  <!-- Scripts -->
  <script type="module" src="/js/globe.js" defer></script>
  <script src="/js/app.js" defer></script>
</body>
</html>`;

fs.writeFileSync(INDEX_PATH, HTML_CONTENT, 'utf8');
console.log('Berhasil menulis public/index.html dengan seluruh sistem bento sinematik Travelynx!');
