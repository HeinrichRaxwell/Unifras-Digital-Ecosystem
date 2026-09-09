/**
 * scripts/build-cinematic-bento.mjs
 *
 * UNIFRAS Landing Page Generator — Versi Sempurna & Terpadu:
 * 1. Tipografi Modern: Plus Jakarta Sans + Editorial Italic Serif (Newsreader).
 * 2. Konsistensi Brand: Logo konsisten (#38BDF8 stroke, #F59E0B dot, teks putih tebal).
 * 3. Navigasi Terpadu Bahasa Indonesia: Beranda, Layanan, Data Pasar, Tentang Kami, Bantuan, Kontak.
 * 4. Kontras Tinggi & Anti-Samar: Semua label, placeholder, teks input, dan kartu berlatar kontras tinggi.
 * 5. Copywriting Bersih: Nol istilah sistem developer (Bcrypt, KBLI, multi-schema, Zero Dummy dihapus dari tampilan publik).
 * 6. Hero Interaktif: Form UnifrasCell live di kanan atas, 2 widget bawah (Pasar & Jangkauan Nasional), latar pemandangan kabut megah.
 */
import fs from 'node:fs';
import path from 'node:path';

const AKAR = path.resolve(import.meta.dirname, '..');
const INDEX_PATH = path.join(AKAR, 'public', 'index.html');

console.log('Menghasilkan Landing Page yang Diperbarui Presisi (Plus Jakarta Sans & High Contrast Copy)...');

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
       1. FLOATING PILL NAVBAR (Konsisten Bahasa Indonesia)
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
        
        <!-- ================= UPPER HERO STAGE ================= -->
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
              Pusat transaksi pulsa, kuota data, token listrik PLN, kasir UMKM, dan pemantauan data pasar Indonesia dalam satu platform terpadu yang aman dan transparan.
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

          <!-- Sisi Kanan: KARTU INTERAKTIF UNIFRASCELL (Nomor HP + Operator + Pilihan Nominal + Harga Pulsa Live) -->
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

        <!-- ================= LOWER HERO STAGE (KIRI & KANAN BERSIH, TANPA SEARCH BAR) ================= -->
        <div class="mt-auto pt-10 pb-2 flex flex-col sm:flex-row items-stretch sm:items-end justify-between gap-4">
          
          <!-- WIDGET KIRI: TIKET PASAR & KURS (USD -> IDR & IHSG Realtime) -->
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

          <!-- WIDGET KANAN: NETWORK TRUST STATEMENT (Jangkauan Nasional) -->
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
         3. SECTION EKOSISTEM PORTOFOLIO LAYANAN
         ============================================================ -->
    <section id="features" class="scroll-mt-28 px-4 py-20 md:py-28 border-t border-white/10 bg-[#070C14]">
      <div class="container-max max-w-6xl">
        
        <!-- Header Section Ekosistem -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-12">
          <div class="lg:col-span-5 flex flex-col gap-4">
            <span class="pill-tag pill-tag-plan text-[11px] text-sky-300 border-sky-500/30">PORTOFOLIO LAYANAN</span>
            <h2 class="text-[32px] sm:text-[44px] font-black text-white tracking-[-0.02em] leading-tight">
              Infrastruktur Cerdas untuk <em class="font-serif italic font-normal text-sky-300">Kebutuhan Nyata</em>.
            </h2>
            <p class="text-slate-200 text-body-md leading-relaxed">
              Platform kami menghubungkan transaksi utilitas harian, sistem manajemen bisnis terpadu, dan intelijen pasar dalam satu alur yang transparan dan dapat dipertanggungjawabkan.
            </p>

            <div class="flex items-center gap-3 pt-2">
              <div class="flex -space-x-2">
                <span class="inline-flex size-9 items-center justify-center rounded-full bg-blue-600 font-bold text-white text-[12px] border-2 border-slate-900">U1</span>
                <span class="inline-flex size-9 items-center justify-center rounded-full bg-emerald-600 font-bold text-white text-[12px] border-2 border-slate-900">U2</span>
                <span class="inline-flex size-9 items-center justify-center rounded-full bg-amber-600 font-bold text-white text-[12px] border-2 border-slate-900">U3</span>
              </div>
              <span class="text-[13px] text-slate-200 font-semibold">Terhubung ke 6 Operator Nasional &amp; Bank Utama</span>
            </div>
          </div>

          <!-- Bento Card 1: UnifrasCell Gateway Highlight -->
          <div class="lg:col-span-7">
            <div class="bento-card-cinematic">
              <div class="flex items-center justify-between border-b border-white/10 pb-4 mb-5">
                <div class="flex items-center gap-3">
                  <div class="flex size-10 items-center justify-center rounded-2xl bg-blue-500/20 text-sky-300 border border-sky-400/40">
                    <span class="material-symbols-outlined text-[20px]" aria-hidden="true">cell_tower</span>
                  </div>
                  <div>
                    <h3 class="text-title-md font-bold text-white leading-tight">UnifrasCell Gateway</h3>
                    <p class="text-[12px] text-slate-300 font-medium">Layanan Transaksi Produk Digital</p>
                  </div>
                </div>
                <span class="pill-badge-green">
                  <span class="size-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  Tersedia Sekarang
                </span>
              </div>

              <p class="text-slate-200 text-[13px] leading-relaxed mb-6">
                Layanan pembelian pulsa harian, paket kuota internet semua operator nasional, dan token listrik PLN dengan konfirmasi instan 24 jam serta pilihan pembayaran fleksibel melalui QRIS dan transfer bank resmi.
              </p>

              <div class="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-4 border-t border-white/10">
                <div class="p-3 rounded-xl bg-white/[0.04]">
                  <span class="block text-[11px] text-slate-300 font-medium">Katalog Produk</span>
                  <span class="text-title-md font-bold text-white">60 Produk Aktif</span>
                </div>
                <div class="p-3 rounded-xl bg-white/[0.04]">
                  <span class="block text-[11px] text-slate-300 font-medium">Jalur Pembayaran</span>
                  <span class="text-[13px] font-bold text-amber-300">QRIS &amp; Transfer Bank</span>
                </div>
                <div class="p-3 rounded-xl bg-white/[0.04] col-span-2 sm:col-span-1">
                  <span class="block text-[11px] text-slate-300 font-medium">Kecepatan Transaksi</span>
                  <span class="text-[13px] font-bold text-emerald-400">~1.2 Detik</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 2 Bento Cards Pendukung: Unifras Bisnis & Unifras Market -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
          <!-- Card 2: Unifras Bisnis (POS) -->
          <div class="bento-card-cinematic">
            <div class="flex items-center justify-between mb-3">
              <span class="pill-tag pill-tag-dev text-[10px]">SEDANG DIBANGUN</span>
            </div>
            <h4 class="text-[20px] font-bold text-white mb-2">Unifras Bisnis (POS)</h4>
            <p class="text-slate-200 text-[13px] leading-relaxed mb-4">
              Solusi manajemen usaha mikro dan UMKM: aplikasi kasir digital (POS), mutasi pembayaran QRIS otomatis, dan pencatatan buku kas harian.
            </p>
            <a href="/produk/saas" class="text-[13px] font-bold text-sky-400 hover:text-sky-300 inline-flex items-center gap-1">
              <span>Pelajari Progres</span> <span>↗</span>
            </a>
          </div>

          <!-- Card 3: Unifras Market -->
          <div class="bento-card-cinematic">
            <div class="flex items-center justify-between mb-3">
              <span class="pill-tag pill-tag-plan text-[10px]">DALAM PERENCANAAN</span>
            </div>
            <h4 class="text-[20px] font-bold text-white mb-2">Unifras Market Intelijen</h4>
            <p class="text-slate-200 text-[13px] leading-relaxed mb-4">
              Portal informasi data pasar finansial: pantauan pergerakan saham IDX, nilai tukar mata uang, serta indikator ekonomi makro terverifikasi.
            </p>
            <a href="/produk/market" class="text-[13px] font-bold text-sky-400 hover:text-sky-300 inline-flex items-center gap-1">
              <span>Pelajari Roadmap</span> <span>↗</span>
            </a>
          </div>
        </div>

      </div>
    </section>

    <!-- ============================================================
         4. WORLD INTELLIGENCE & ROUTE RADAR
         ============================================================ -->
    <section id="radar" class="scroll-mt-28 px-4 py-20 md:py-28 bg-[#050910] border-t border-white/10">
      <div class="container-max max-w-6xl">
        
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch mb-12">
          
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

              <!-- Stepper dots indicator -->
              <div class="flex items-center gap-2 pt-4 border-t border-white/10">
                <span class="size-2 rounded-full bg-sky-400"></span>
                <span class="size-2 rounded-full bg-slate-600"></span>
                <span class="size-2 rounded-full bg-slate-600"></span>
                <span class="size-2 rounded-full bg-slate-600"></span>
                <span class="text-[11px] text-slate-300 font-medium ml-2">Node 1 dari 4 Aktif</span>
              </div>
            </div>
          </div>

          <!-- Kartu Kanan: Three.js 3D Dot Globe -->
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

            <div class="relative w-full h-[340px] flex items-center justify-center my-auto">
              <div id="globe-container" class="w-full h-full" aria-label="Visualisasi bola dunia 3D interaktif"></div>
            </div>

            <div class="flex flex-wrap items-center gap-2 z-10 relative pt-4 border-t border-white/10 text-[11px]">
              <span class="text-slate-300 font-semibold">Filter Data:</span>
              <button type="button" class="pill-filter text-[10px] py-1 px-2.5 active" data-filter="all">Semua (590)</button>
              <button type="button" class="pill-filter text-[10px] py-1 px-2.5" data-filter="central_banks">Bank Sentral</button>
              <button type="button" class="pill-filter text-[10px] py-1 px-2.5" data-filter="commodities">Komoditas</button>
              <button type="button" class="pill-filter text-[10px] py-1 px-2.5" data-filter="disaster">Kebencanaan</button>
            </div>
          </div>

        </div>

      </div>
    </section>

    <!-- ============================================================
         5. COMPANY PROFILE & TATA KELOLA (Nol Istilah Developer)
         ============================================================ -->
    <section id="about" class="scroll-mt-28 px-4 py-20 md:py-28 border-t border-white/10">
      <div class="container-max max-w-6xl">
        
        <div class="text-center max-w-3xl mx-auto mb-16">
          <span class="pill-tag pill-tag-plan text-[11px] text-sky-300 border-sky-500/30 mb-4 inline-block font-bold">IDENTITAS PERUSAHAAN</span>
          <h2 class="text-[32px] sm:text-[44px] font-black text-white tracking-[-0.02em] leading-tight">
            Mengenal PT Unifras Digital <em class="font-serif italic font-normal text-sky-300">Ekosistem</em>.
          </h2>
          <p class="text-slate-200 text-body-md mt-4 leading-relaxed">
            Didirikan dengan visi membangun kemandirian ekosistem teknologi nasional yang transparan, berkeadilan bagi pelaku usaha mikro, dan taat pada regulasi digital Republik Indonesia.
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          <div class="bento-card-cinematic">
            <div class="flex size-11 items-center justify-center rounded-2xl bg-blue-500/20 text-sky-300 border border-sky-400/40 mb-5">
              <span class="material-symbols-outlined text-[22px]">gavel</span>
            </div>
            <h3 class="text-title-md font-bold text-white mb-2">Entitas Legal Terdaftar Resmi</h3>
            <p class="text-slate-200 text-[13px] leading-relaxed mb-4">
              Beroperasi di bawah payung hukum PT Unifras Digital Ekosistem dengan komitmen kepatuhan regulasi digital dan perlindungan data pribadi konsumen.
            </p>
            <div class="pt-3 border-t border-white/10 text-[11px] text-slate-300 font-semibold">
              Badan Hukum Indonesia Terverifikasi
            </div>
          </div>

          <div class="bento-card-cinematic">
            <div class="flex size-11 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-400/40 mb-5">
              <span class="material-symbols-outlined text-[22px]">verified_user</span>
            </div>
            <h3 class="text-title-md font-bold text-white mb-2">Data Nyata Tanpa Rekayasa</h3>
            <p class="text-slate-200 text-[13px] leading-relaxed mb-4">
              Tidak ada metrik palsu. Semua status layanan, ketersediaan produk, dan harga transaksi ditampilkan apa adanya sesuai kondisi sistem aktif.
            </p>
            <div class="pt-3 border-t border-white/10 text-[11px] text-slate-300 font-semibold">
              Layanan Terbuka &amp; Jujur
            </div>
          </div>

          <div class="bento-card-cinematic">
            <div class="flex size-11 items-center justify-center rounded-2xl bg-amber-500/20 text-amber-300 border border-amber-400/40 mb-5">
              <span class="material-symbols-outlined text-[22px]">lock</span>
            </div>
            <h3 class="text-title-md font-bold text-white mb-2">Keamanan Informasi Terpusat</h3>
            <p class="text-slate-200 text-[13px] leading-relaxed mb-4">
              Sistem otentikasi terpadu dengan perlindungan data berlapis dan enkripsi standar industri untuk menjamin keamanan privasi seluruh pengguna.
            </p>
            <div class="pt-3 border-t border-white/10 text-[11px] text-slate-300 font-semibold">
              Perlindungan Data Menyeluruh
            </div>
          </div>

        </div>

      </div>
    </section>

    <!-- ============================================================
         6. FAQ ACCORDION (Pusat Bantuan Manusiawi)
         ============================================================ -->
    <section id="faq" class="scroll-mt-28 px-4 py-20 md:py-28 bg-[#050910] border-t border-white/10">
      <div class="container-max max-w-4xl">
        
        <div class="text-center mb-14">
          <span class="pill-tag pill-tag-plan text-[11px] text-sky-300 border-sky-500/30 mb-3 inline-block font-bold">PUSAT BANTUAN</span>
          <h2 class="text-[32px] sm:text-[42px] font-black text-white tracking-tight">
            Pertanyaan yang Sering <em class="font-serif italic font-normal text-sky-300">Diajukan</em>.
          </h2>
          <p class="text-slate-300 text-body-md mt-2">Keterangan transparan seputar platform, transaksi, dan kemitraan.</p>
        </div>

        <div class="space-y-4" id="faq-list">
          
          <div class="bento-card-cinematic faq-item cursor-pointer p-5 transition-all" onclick="this.classList.toggle('active')">
            <div class="flex items-center justify-between gap-4">
              <h3 class="text-[16px] font-bold text-white">Apa itu PT Unifras Digital Ekosistem?</h3>
              <span class="faq-toggle flex size-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-white font-bold text-[18px]">
                +
              </span>
            </div>
            <div class="faq-content hidden mt-3 pt-3 border-t border-white/10 text-slate-200 text-[13px] leading-relaxed font-normal">
              PT Unifras Digital Ekosistem adalah perusahaan teknologi Indonesia yang mengembangkan ekosistem digital terpadu, mencakup layanan transaksi harian (UnifrasCell), solusi operasional UMKM (Unifras Bisnis), jurnalisme ekonomi independen (Unifras News), serta pemantauan data pasar (Unifras Market).
            </div>
          </div>

          <div class="bento-card-cinematic faq-item cursor-pointer p-5 transition-all" onclick="this.classList.toggle('active')">
            <div class="flex items-center justify-between gap-4">
              <h3 class="text-[16px] font-bold text-white">Layanan apa saja yang sudah bisa digunakan saat ini?</h3>
              <span class="faq-toggle flex size-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-white font-bold text-[18px]">
                +
              </span>
            </div>
            <div class="faq-content hidden mt-3 pt-3 border-t border-white/10 text-slate-200 text-[13px] leading-relaxed font-normal">
              Layanan yang berstatus <strong>Tersedia Sekarang</strong> adalah UnifrasCell untuk transaksi pulsa, paket data, dan token listrik PLN. Layanan solusi usaha UMKM saat ini sedang dalam tahap pengembangan aktif, sedangkan News dan Market berada dalam perencanaan jangka panjang.
            </div>
          </div>

          <div class="bento-card-cinematic faq-item cursor-pointer p-5 transition-all" onclick="this.classList.toggle('active')">
            <div class="flex items-center justify-between gap-4">
              <h3 class="text-[16px] font-bold text-white">Bagaimana metode pembayaran yang didukung?</h3>
              <span class="faq-toggle flex size-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-white font-bold text-[18px]">
                +
              </span>
            </div>
            <div class="faq-content hidden mt-3 pt-3 border-t border-white/10 text-slate-200 text-[13px] leading-relaxed font-normal">
              Unifras mendukung pembayaran multi-channel melalui QRIS resmi nasional (GoPay, OVO, DANA, BCA, Mandiri, BRI, dsb.) serta transfer bank otomatis dengan verifikasi transaksi instan.
            </div>
          </div>

          <div class="bento-card-cinematic faq-item cursor-pointer p-5 transition-all" onclick="this.classList.toggle('active')">
            <div class="flex items-center justify-between gap-4">
              <h3 class="text-[16px] font-bold text-white">Bagaimana UNIFRAS menjamin keamanan data dan akun pengguna?</h3>
              <span class="faq-toggle flex size-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-white font-bold text-[18px]">
                +
              </span>
            </div>
            <div class="faq-content hidden mt-3 pt-3 border-t border-white/10 text-slate-200 text-[13px] leading-relaxed font-normal">
              Seluruh akun pengguna dan riwayat transaksi dilindungi oleh sistem otentikasi terenkripsi berstandar perbankan serta koneksi aman SSL/TLS 256-bit untuk memastikan keamanan penuh dan privasi data pribadi Anda.
            </div>
          </div>

        </div>

      </div>
    </section>

    <!-- ============================================================
         7. FULL-WIDTH CTA BANNER
         ============================================================ -->
    <section class="px-4 py-16 md:py-24">
      <div class="container-max max-w-6xl">
        <div class="rounded-3xl border border-white/20 bg-gradient-to-r from-slate-900 via-blue-950/75 to-slate-900 p-8 sm:p-12 md:p-16 text-center relative overflow-hidden shadow-2xl backdrop-blur-xl">
          
          <div class="absolute -left-20 -top-20 size-72 rounded-full bg-sky-500/20 blur-3xl pointer-events-none"></div>
          <div class="absolute -right-20 -bottom-20 size-72 rounded-full bg-amber-500/20 blur-3xl pointer-events-none"></div>

          <div class="relative z-10 max-w-2xl mx-auto flex flex-col items-center gap-6">
            <span class="pill-tag pill-tag-plan text-[11px] text-sky-300 border-sky-400/30 font-bold">MULAI HARI INI</span>
            
            <h2 class="text-[32px] sm:text-[46px] font-black text-white tracking-[-0.03em] leading-tight">
              Bergabung dalam Ekosistem Digital yang <em class="font-serif italic font-normal text-sky-300">Transparan</em>.
            </h2>
            
            <p class="text-slate-100 text-body-md leading-relaxed font-normal">
              Nikmati kemudahan transaksi harian dengan harga grosir langsung, tanpa biaya admin terselubung, dan didukung infrastruktur terpercaya.
            </p>

            <div class="flex flex-wrap items-center justify-center gap-4 pt-2">
              <button type="button" onclick="document.getElementById('cell-phone').focus(); window.scrollTo({top:0, behavior:'smooth'});" class="btn-pill btn-pill-white text-[14px] py-3 px-7 shadow-2xl font-bold">
                <span>Buka UnifrasCell</span>
                <span class="text-[13px]">↗</span>
              </button>
              <a href="/register" class="btn-pill btn-pill-dark text-[14px] py-3 px-6 font-semibold text-slate-100">
                <span>Daftar Akun</span>
              </a>
            </div>
          </div>

        </div>
      </div>
    </section>

  </main>

  <!-- ============================================================
       8. MINIMALIST DARK FOOTER (Konsisten & Kontras Terang)
       ============================================================ -->
  <footer id="kontak" class="border-t border-white/15 bg-[#04070D] px-4 py-14 text-slate-300 text-[13px]">
    <div class="container-max max-w-6xl">
      
      <div class="grid grid-cols-1 md:grid-cols-12 gap-8 pb-12 border-b border-white/10">
        <div class="md:col-span-4 flex flex-col gap-3">
          <a href="/" class="flex items-center gap-2 text-white" aria-label="UNIFRAS">
            <span class="font-black text-[20px] text-white tracking-tight">UNIFRAS<span class="text-amber-400">.</span></span>
          </a>
          <p class="text-slate-300 leading-relaxed text-[12px]">
            PT Unifras Digital Ekosistem adalah penyedia platform ekosistem teknologi terpadu untuk transaksi harian, operasional usaha, dan keterbukaan informasi di Indonesia.
          </p>
          <div class="text-[11px] text-slate-400 pt-1 font-medium">
            PT Unifras Digital Ekosistem
          </div>
        </div>

        <div class="md:col-span-3 flex flex-col gap-2">
          <span class="font-bold uppercase text-[11px] tracking-wider text-white mb-1">Ekosistem Layanan</span>
          <a href="#hero" onclick="document.getElementById('cell-phone').focus();" class="hover:text-white transition-colors">UnifrasCell (Pulsa &amp; PPOB)</a>
          <a href="/produk/saas" class="hover:text-white transition-colors">Unifras Bisnis (POS UMKM)</a>
          <a href="/produk/berita" class="hover:text-white transition-colors">Unifras News (Riset &amp; Berita)</a>
          <a href="/produk/market" class="hover:text-white transition-colors">Unifras Market (Intelijen IDX)</a>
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
  <script src="/js/globe.js" defer></script>
  <script src="/js/app.js" defer></script>
</body>
</html>`;

fs.writeFileSync(INDEX_PATH, HTML_CONTENT, 'utf8');
console.log('Berhasil menulis public/index.html dengan Plus Jakarta Sans & High-Contrast Copywriting!');
