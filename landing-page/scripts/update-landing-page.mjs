/**
 * scripts/update-landing-page.mjs
 *
 * UNIFRAS Landing Page — Redesign Total (Vibrant Blue #2563EB, Balanced Light/Dark Canvas,
 * Responsive Architecture Showcase, Pill Components, Editorial Typography).
 * Mengatasi semua masalah visual di screenshot:
 * - Menghilangkan warna gelap gulita (section konten memakai canvas terang #F8FAFC yang bersih & segar)
 * - Mengganti tombol navy gelap ke biru normal yang vibrant (#2563EB)
 * - Memperbaiki diagram arsitektur yang terpotong di kiri menjadi layout terpusat yang presisi
 * - Menghilangkan rel wajik vertikal yang menempel di scrollbar
 * - Memperbaiki navbar yang menabrak teks di belakangnya
 */
import fs from 'node:fs';
import path from 'node:path';

const AKAR = path.resolve(import.meta.dirname, '..');
const INDEX_PATH = path.join(AKAR, 'public', 'index.html');

console.log('Menyusun Redesign Total UNIFRAS Landing Page...');

const COMPLETE_HTML = `<!DOCTYPE html>
<html class="scroll-smooth" lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>PT Unifras Digital Ekosistem — Platform Ekosistem Digital Terpadu</title>
<meta name="description" content="PT Unifras Digital Ekosistem membangun infrastruktur digital terpadu untuk kebutuhan transaksi harian, operasional usaha, dan keterbukaan informasi di Indonesia.">
<meta name="theme-color" content="#0A1128">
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
<body class="bg-slate-950 min-h-screen text-slate-100 font-sans antialiased selection:bg-blue-600 selection:text-white">

  <!-- Top Scroll Progress Bar -->
  <div id="scroll-progress-bar" aria-hidden="true" class="fixed top-0 left-0 h-0.5 bg-blue-600 z-[100] transition-all duration-75"></div>

  <!-- Skip link keyboard navigation -->
  <a href="#main" class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[110] focus:rounded-full focus:bg-blue-600 focus:px-5 focus:py-2.5 focus:text-white focus:font-bold shadow-2xl">
    Lompat ke konten utama
  </a>

  <!-- Subtle tactile noise overlay -->
  <div class="bg-noise" aria-hidden="true"></div>

  <!-- Stage banner (status pengembangan) -->
  <div id="stage-banner" class="hidden border-b border-amber-500/20 bg-amber-500/10 px-4 py-2 text-center text-label-sm font-medium text-amber-300">
    <div class="container-max flex items-center justify-center gap-2">
      <span class="material-symbols-outlined text-[16px]" aria-hidden="true">construction</span>
      <span>Platform dalam tahap pengembangan aktif · Sebagian layanan dibuka bertahap</span>
    </div>
  </div>

  <!-- ============================================================
       1. FLOATING NAVBAR (Pill Glassmorphism)
       ============================================================ -->
  <header class="sticky top-0 z-50 w-full px-4 py-3 bg-slate-950/75 backdrop-blur-xl border-b border-white/[0.06] transition-all duration-300" id="header-nav">
    <div class="container-max">
      <nav id="navbar" aria-label="Navigasi utama" class="mx-auto flex h-14 max-w-5xl items-center justify-between px-2 sm:px-4">
        <!-- Brand Logo -->
        <a href="/" class="group flex items-center gap-2.5 text-white" aria-label="UNIFRAS — Beranda">
          <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <rect x="1.25" y="1.25" width="29.5" height="29.5" rx="8" stroke="#60A5FA" stroke-width="1.5"/>
            <path d="M9 9v8.5A6.5 6.5 0 0 0 22 17.5V9" stroke="#60A5FA" stroke-width="2.5" stroke-linecap="round"/>
            <circle cx="22" cy="9" r="2.4" fill="#F59E0B"/>
          </svg>
          <span class="font-black tracking-[-0.03em] text-[20px] text-white">UNIFRAS<span class="text-amber-400">.</span></span>
        </a>

        <!-- Desktop Navigation Links -->
        <ul class="hidden md:flex items-center gap-1 text-[13px] font-medium text-slate-300">
          <li><a class="nav-link rounded-full px-3.5 py-1.5 transition-colors hover:text-white hover:bg-white/[0.08]" href="#showcase">Arsitektur</a></li>
          <li><a class="nav-link rounded-full px-3.5 py-1.5 transition-colors hover:text-white hover:bg-white/[0.08]" href="#ekosistem">Ekosistem</a></li>
          <li><a class="nav-link rounded-full px-3.5 py-1.5 transition-colors hover:text-white hover:bg-white/[0.08]" href="#tentang">Perusahaan</a></li>
          <li><a class="nav-link rounded-full px-3.5 py-1.5 transition-colors hover:text-white hover:bg-white/[0.08]" href="#worldmap">Intelijen</a></li>
          <li><a class="nav-link rounded-full px-3.5 py-1.5 transition-colors hover:text-white hover:bg-white/[0.08]" href="#faq">FAQ</a></li>
        </ul>

        <!-- Action Pills -->
        <div class="hidden sm:flex items-center gap-3">
          <a class="inline-flex items-center justify-center rounded-full px-4 py-1.5 text-[13px] font-semibold text-slate-200 border border-white/15 bg-white/[0.04] hover:bg-white/10 hover:text-white transition-all" href="/login">
            Masuk
          </a>
          <a class="btn-primary text-[13px] py-1.5 px-4 shadow-md shadow-blue-600/30" data-link="ppob" data-label-pending="Status UnifrasCell" href="#cell-widget">
            <span>Buka UnifrasCell</span>
            <span class="text-[14px]">↗</span>
          </a>
        </div>

        <!-- Mobile Menu Toggle -->
        <button id="nav-toggle" type="button" aria-label="Buka menu navigasi" aria-expanded="false" class="flex size-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-white md:hidden">
          <span class="material-symbols-outlined text-[20px]" aria-hidden="true">menu</span>
        </button>
      </nav>
    </div>

    <!-- Mobile Drawer -->
    <div id="nav-drawer" class="hidden md:hidden fixed inset-x-4 top-20 z-50 rounded-3xl border border-white/15 bg-slate-900/98 p-6 backdrop-blur-2xl shadow-2xl">
      <ul class="flex flex-col gap-3 text-body-md font-medium text-slate-200">
        <li><a class="nav-drawer-link block py-2.5 px-3 rounded-xl hover:bg-white/[0.06]" href="#ekosistem">Ekosistem Layanan</a></li>
        <li><a class="nav-drawer-link block py-2.5 px-3 rounded-xl hover:bg-white/[0.06]" href="#showcase">Arsitektur Platform</a></li>
        <li><a class="nav-drawer-link block py-2.5 px-3 rounded-xl hover:bg-white/[0.06]" href="#tentang">Tentang Perusahaan</a></li>
        <li><a class="nav-drawer-link block py-2.5 px-3 rounded-xl hover:bg-white/[0.06]" href="#worldmap">World Intelligence Map</a></li>
        <li><a class="nav-drawer-link block py-2.5 px-3 rounded-xl hover:bg-white/[0.06]" href="#keamanan">Keamanan &amp; Regulasi</a></li>
        <li><a class="nav-drawer-link block py-2.5 px-3 rounded-xl hover:bg-white/[0.06]" href="#faq">Pertanyaan Umum (FAQ)</a></li>
        <li><a class="nav-drawer-link block py-2.5 px-3 rounded-xl hover:bg-white/[0.06]" href="#kontak">Hubungi Kami</a></li>
      </ul>
      <div class="mt-6 pt-5 border-t border-white/10 flex flex-col gap-3">
        <a class="inline-flex items-center justify-center rounded-full w-full py-2.5 text-center text-body-md font-semibold text-white border border-white/15 bg-white/[0.05]" href="/login">Masuk Akun</a>
        <a class="btn-primary w-full justify-center py-2.5 text-body-md font-bold" data-link="ppob" data-label-pending="Status UnifrasCell" href="#cell-widget">
          Buka UnifrasCell ↗
        </a>
      </div>
    </div>
  </header>

  <main id="main">

    <!-- ============================================================
         2. HERO SECTION (Deep Navy Authority + Live UnifrasCell Gateway)
         ============================================================ -->
    <section id="hero" class="relative overflow-hidden px-4 pt-10 pb-20 md:pt-16 md:pb-28 bg-slate-950 border-b border-white/10">
      <div class="container-max max-w-5xl">
        <!-- Hero Title & Positioning -->
        <div class="text-center max-w-3xl mx-auto flex flex-col items-center gap-5">
          <div class="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-1 text-[12px] font-semibold tracking-wide text-blue-300">
            <span class="size-2 rounded-full bg-amber-400 animate-pulse"></span>
            PT UNIFRAS DIGITAL EKOSISTEM
          </div>

          <h1 id="hero-title" class="text-white text-[32px] sm:text-[44px] md:text-[54px] font-black tracking-[-0.03em] leading-[1.14]">
            Satu Ekosistem Digital <em class="font-serif italic font-normal text-blue-400">Terpadu</em>.<br class="hidden sm:inline">
            Menghubungkan Transaksi &amp; <em class="font-serif italic font-normal text-amber-400">Bisnis</em>.
          </h1>

          <p class="text-slate-300 text-body-md md:text-body-lg max-w-2xl leading-relaxed">
            Infrastruktur teknologi terpadu untuk kebutuhan utilitas harian masyarakat dan skala bisnis Indonesia. Dilayani secara transparan oleh <strong class="text-white font-semibold">UnifrasCell</strong> hari ini.
          </p>

          <!-- Interactive Search / Gateway Bar -->
          <div class="w-full max-w-xl mt-2">
            <div class="relative flex items-center rounded-full border border-white/15 bg-slate-900/90 p-1.5 backdrop-blur-xl shadow-2xl focus-within:border-blue-500 transition-colors">
              <span class="material-symbols-outlined ml-3.5 text-blue-400 text-[20px]" aria-hidden="true">search</span>
              <input
                id="hero-quick-search"
                type="text"
                placeholder="Cari layanan: Pulsa, Token PLN, Kasir UMKM, Data Pasar..."
                class="w-full bg-transparent px-3 py-2 text-[14px] text-white placeholder:text-slate-500 focus:outline-none"
              />
              <a href="#cell-widget" class="btn-primary text-[13px] py-1.5 px-4 shrink-0">
                Eksplorasi ↗
              </a>
            </div>

            <!-- Suggestion Pills -->
            <div class="mt-3 flex flex-wrap items-center justify-center gap-2 text-[12px]">
              <span class="text-slate-400">Saran:</span>
              <button type="button" class="rounded-full px-3 py-1 bg-white/[0.05] border border-white/10 text-slate-300 hover:bg-white/10 hover:text-white transition-all" onclick="document.getElementById('cell-phone').focus(); window.location.hash='cell-widget';">
                ✦ Isi Pulsa &amp; Data
              </button>
              <button type="button" class="rounded-full px-3 py-1 bg-white/[0.05] border border-white/10 text-slate-300 hover:bg-white/10 hover:text-white transition-all" onclick="document.getElementById('cell-phone').focus(); window.location.hash='cell-widget';">
                ✦ Token Listrik PLN
              </button>
              <a href="/produk/saas" class="rounded-full px-3 py-1 bg-white/[0.05] border border-white/10 text-slate-300 hover:bg-white/10 hover:text-white transition-all">
                ✦ Unifras Bisnis (POS)
              </a>
              <a href="#worldmap" class="rounded-full px-3 py-1 bg-white/[0.05] border border-white/10 text-slate-300 hover:bg-white/10 hover:text-white transition-all">
                ✦ WorldMap Intelijen
              </a>
            </div>
          </div>
        </div>

        <!-- Hero Bento Grid (UnifrasCell Gateway & Central Hub Telemetry) -->
        <div class="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
          
          <!-- Card 1: Interactive Live UnifrasCell Gateway (7 cols) -->
          <div class="lg:col-span-7 rounded-3xl border border-white/15 bg-slate-900/90 p-6 md:p-8 shadow-2xl backdrop-blur-xl flex flex-col justify-between" id="cell-widget">
            <div>
              <div class="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
                <div class="flex items-center gap-3">
                  <div class="flex size-11 items-center justify-center rounded-2xl bg-blue-600/20 text-blue-400 border border-blue-500/30">
                    <span class="material-symbols-outlined text-[22px]" aria-hidden="true">payments</span>
                  </div>
                  <div>
                    <h2 class="text-title-md font-bold text-white leading-tight">UnifrasCell</h2>
                    <p class="text-[12px] text-slate-400">Gateway Transaksi Digital Harian</p>
                  </div>
                </div>
                <span id="cell-badge" class="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                  <span class="size-1.5 rounded-full bg-emerald-400"></span>
                  Katalog Aktif
                </span>
              </div>

              <!-- Form Input -->
              <form id="cell-form" class="flex flex-col gap-4" onsubmit="return false;">
                <div>
                  <label for="cell-phone" class="mb-1.5 block text-[13px] font-semibold text-slate-200">
                    Nomor Ponsel (Pulsa &amp; Paket Data)
                  </label>
                  <div class="relative">
                    <input
                      id="cell-phone"
                      type="tel"
                      inputmode="numeric"
                      autocomplete="tel"
                      placeholder="Contoh: 081234567890"
                      class="w-full rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-body-md text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none transition-colors"
                    />
                    <span id="cell-operator" class="hidden absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-blue-950/90 border border-blue-500/40 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-blue-300">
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
                      class="w-full rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-body-md text-white focus:border-blue-500 focus:outline-none disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                      <option value="">Masukkan nomor lebih dulu</option>
                    </select>
                  </div>
                </div>

                <div class="mt-1 rounded-2xl border border-white/10 bg-white/[0.03] p-4 flex items-center justify-between">
                  <div class="text-[13px] text-slate-300">
                    <span class="font-medium">Harga Final Transparan:</span>
                    <p class="text-[11px] text-slate-400">Tanpa biaya admin siluman</p>
                  </div>
                  <span id="cell-price-preview" class="text-title-md font-black text-amber-400">Rp —</span>
                </div>

                <button
                  id="cell-submit"
                  type="submit"
                  disabled
                  class="btn-primary w-full py-3.5 text-body-md font-bold shadow-lg shadow-blue-600/30"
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
            
            <!-- Sub-card A: Central Brain SSO & Security -->
            <div class="rounded-3xl border border-white/15 bg-slate-900/90 p-6 backdrop-blur-xl shadow-xl flex flex-col justify-between">
              <div>
                <div class="flex items-center justify-between mb-3">
                  <div class="flex size-10 items-center justify-center rounded-2xl bg-blue-600/20 text-blue-400 border border-blue-500/30">
                    <span class="material-symbols-outlined text-[20px]" aria-hidden="true">hub</span>
                  </div>
                  <span class="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold bg-blue-500/10 text-blue-300 border border-blue-500/30">SSO TERPUSAT</span>
                </div>
                <h3 class="text-title-md font-bold text-white mb-1">Central Brain Core</h3>
                <p class="text-[13px] text-slate-300 leading-relaxed">
                  Single Sign-On (SSO) terpadu dengan enkripsi Bcrypt dan multi-schema PostgreSQL. Pengguna cukup satu kali mendaftar untuk seluruh ekosistem.
                </p>
              </div>
              <div class="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400">
                <span>Multi-Schema PG</span>
                <span class="text-blue-400 font-mono font-semibold">users · ppob · news · saas</span>
              </div>
            </div>

            <!-- Sub-card B: Live Operating Metrics -->
            <div class="rounded-3xl border border-white/15 bg-slate-900/90 p-6 backdrop-blur-xl shadow-xl flex flex-col justify-between">
              <div>
                <div class="flex items-center justify-between mb-3">
                  <div class="flex size-10 items-center justify-center rounded-2xl bg-emerald-600/20 text-emerald-400 border border-emerald-500/30">
                    <span class="material-symbols-outlined text-[20px]" aria-hidden="true">insights</span>
                  </div>
                  <span class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                    <span class="size-1.5 rounded-full bg-emerald-400"></span>
                    TELEMETRI LIVE
                  </span>
                </div>
                <h3 class="text-title-md font-bold text-white mb-1">Keandalan Operasional</h3>
                <p class="text-[13px] text-slate-300 leading-relaxed">
                  Semua data bersumber dari telemetri database riil tanpa metrik palsu (Prinsip Zero Dummy).
                </p>
              </div>
              <div class="mt-4 grid grid-cols-2 gap-3 pt-3 border-t border-white/10">
                <div class="p-2.5 rounded-xl bg-white/[0.03]">
                  <span class="block text-[11px] text-slate-400">Produk Terverifikasi</span>
                  <span class="text-title-md font-bold text-white" id="cell-produk">60</span>
                </div>
                <div class="p-2.5 rounded-xl bg-white/[0.03]">
                  <span class="block text-[11px] text-slate-400">Jalur Pembayaran</span>
                  <span class="text-[13px] font-bold text-amber-400">Multi-PG &amp; Bank</span>
                </div>
              </div>
            </div>

          </div>

        </div>
      </div>
    </section>

    <!-- ============================================================
         3. ARSITEKTUR PLATFORM TERPADU (Showcase Simetris & Responsif)
         Menggantikan diagram SVG yang terpotong dengan grid arsitektur presisi.
         ============================================================ -->
    <section id="showcase" class="scroll-mt-28 px-4 py-20 bg-slate-950 border-b border-white/10">
      <div class="container-max max-w-5xl">
        <div class="text-center max-w-2xl mx-auto mb-14">
          <span class="inline-flex items-center rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-1 text-[12px] font-semibold text-blue-300 mb-3">
            ARSITEKTUR PLATFORM TERPADU
          </span>
          <h2 class="text-[28px] sm:text-[38px] font-bold text-white tracking-[-0.02em] mb-3">
            Satu Identitas. <em class="font-serif italic font-normal text-blue-400">Seluruh</em> Layanan.
          </h2>
          <p class="text-slate-300 text-body-md">
            Dihubungkan oleh UNIFRAS Central Brain dengan standar enkripsi terisolasi untuk transaksi utilitas, operasional bisnis, dan keterbukaan informasi.
          </p>
        </div>

        <!-- Responsive Central Hub Architecture Grid -->
        <div class="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          
          <!-- Central Brain Node (Full 12 cols on mobile, 12 cols center banner) -->
          <div class="md:col-span-12 rounded-3xl border border-blue-500/40 bg-gradient-to-r from-blue-950/80 via-slate-900/90 to-blue-950/80 p-6 sm:p-8 backdrop-blur-xl shadow-2xl text-center">
            <div class="inline-flex size-14 items-center justify-center rounded-2xl bg-blue-600/30 text-blue-400 border border-blue-500/50 mb-4">
              <span class="material-symbols-outlined text-[28px]" aria-hidden="true">hub</span>
            </div>
            <h3 class="text-[20px] sm:text-[24px] font-black text-white mb-2 tracking-tight">UNIFRAS CENTRAL BRAIN</h3>
            <p class="text-slate-300 text-body-md max-w-2xl mx-auto mb-5">
              Pusat autentikasi Single Sign-On (SSO), isolasi skema PostgreSQL, dan pengatur orkestrasi transaksi antar-layanan.
            </p>
            <div class="flex flex-wrap items-center justify-center gap-2.5 text-[12px]">
              <span class="rounded-full px-3 py-1 bg-white/10 font-mono text-blue-300">users</span>
              <span class="text-slate-500">⇄</span>
              <span class="rounded-full px-3 py-1 bg-white/10 font-mono text-blue-300">ppob</span>
              <span class="text-slate-500">⇄</span>
              <span class="rounded-full px-3 py-1 bg-white/10 font-mono text-blue-300">news</span>
              <span class="text-slate-500">⇄</span>
              <span class="rounded-full px-3 py-1 bg-white/10 font-mono text-blue-300">saas</span>
            </div>
          </div>

          <!-- 4 Distributed Node Cards (2x2 grid) -->
          <div class="md:col-span-6 rounded-3xl border border-white/10 bg-slate-900/70 p-6 flex flex-col justify-between gap-4">
            <div class="flex items-start justify-between">
              <div class="flex items-center gap-3">
                <div class="flex size-10 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  <span class="material-symbols-outlined text-[20px]" aria-hidden="true">payments</span>
                </div>
                <div>
                  <h4 class="text-title-md font-bold text-white">UnifrasCell</h4>
                  <p class="text-[12px] text-slate-400">Transaksi Digital &amp; Utilitas</p>
                </div>
              </div>
              <span class="rounded-full px-2.5 py-0.5 text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">AKTIF</span>
            </div>
            <p class="text-[13px] text-slate-300">Pulsa, kuota data, token listrik PLN, dan pembayaran tagihan multi-biller dengan harga transparan.</p>
          </div>

          <div class="md:col-span-6 rounded-3xl border border-white/10 bg-slate-900/70 p-6 flex flex-col justify-between gap-4">
            <div class="flex items-start justify-between">
              <div class="flex items-center gap-3">
                <div class="flex size-10 items-center justify-center rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  <span class="material-symbols-outlined text-[20px]" aria-hidden="true">storefront</span>
                </div>
                <div>
                  <h4 class="text-title-md font-bold text-white">Unifras Bisnis</h4>
                  <p class="text-[12px] text-slate-400">Operasional UMKM &amp; Merchant</p>
                </div>
              </div>
              <span class="rounded-full px-2.5 py-0.5 text-[11px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30">SEDANG DIBANGUN</span>
            </div>
            <p class="text-[13px] text-slate-300">Kasir digital (POS), pembukuan otomatis tersinkronisasi mutasi QRIS, dan manajemen stok multi-cabang.</p>
          </div>

          <div class="md:col-span-6 rounded-3xl border border-white/10 bg-slate-900/70 p-6 flex flex-col justify-between gap-4">
            <div class="flex items-start justify-between">
              <div class="flex items-center gap-3">
                <div class="flex size-10 items-center justify-center rounded-xl bg-blue-500/20 text-blue-400 border border-blue-500/30">
                  <span class="material-symbols-outlined text-[20px]" aria-hidden="true">newspaper</span>
                </div>
                <div>
                  <h4 class="text-title-md font-bold text-white">Unifras News</h4>
                  <p class="text-[12px] text-slate-400">Jurnalisme Terverifikasi</p>
                </div>
              </div>
              <span class="rounded-full px-2.5 py-0.5 text-[11px] font-semibold bg-slate-500/20 text-slate-400 border border-slate-500/30">PERENCANAAN</span>
            </div>
            <p class="text-[13px] text-slate-300">Kanal kurasi jurnalisme ekonomi dan perkembangan industri yang independen tanpa clickbait.</p>
          </div>

          <div class="md:col-span-6 rounded-3xl border border-white/10 bg-slate-900/70 p-6 flex flex-col justify-between gap-4">
            <div class="flex items-start justify-between">
              <div class="flex items-center gap-3">
                <div class="flex size-10 items-center justify-center rounded-xl bg-blue-500/20 text-blue-400 border border-blue-500/30">
                  <span class="material-symbols-outlined text-[20px]" aria-hidden="true">public</span>
                </div>
                <div>
                  <h4 class="text-title-md font-bold text-white">WorldMap &amp; Market</h4>
                  <p class="text-[12px] text-slate-400">Intelijen Pasar Global</p>
                </div>
              </div>
              <span class="rounded-full px-2.5 py-0.5 text-[11px] font-semibold bg-slate-500/20 text-slate-400 border border-slate-500/30">PERENCANAAN</span>
            </div>
            <p class="text-[13px] text-slate-300">Agregasi 590+ sumber data resmi dunia (bank sentral, multilateral, komoditas, dan bursa saham IDX).</p>
          </div>

        </div>
      </div>
    </section>

    <!-- ============================================================
         4. EKOSISTEM PORTOFOLIO (Clean Light Canvas #F8FAFC)
         Mengubah dari serba gelap gulita menjadi kanvas terang yang segar & terbaca jelas!
         ============================================================ -->
    <section id="ekosistem" class="scroll-mt-28 px-4 py-20 md:py-28 bg-slate-50 text-slate-900 border-b border-slate-200">
      <div class="container-max max-w-5xl">
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <span class="inline-flex items-center rounded-full border border-blue-200 bg-blue-100 px-3.5 py-1 text-[12px] font-bold text-blue-800 mb-3">
              PORTOFOLIO LAYANAN
            </span>
            <h2 class="text-[28px] sm:text-[38px] font-black text-slate-950 tracking-[-0.02em]">
              Layanan yang <em class="font-serif italic font-normal text-blue-600">Saling Terhubung</em>.<br class="hidden sm:inline">
              Dibangun Bertahap.
            </h2>
          </div>
          <p class="text-slate-600 text-body-md max-w-md leading-relaxed">
            UNIFRAS mengembangkan empat pilar digital di atas arsitektur akun tunggal. Dibuka ke publik satu per satu setelah teruji keandalannya.
          </p>
        </div>

        <!-- Bento Grid 4 Modul Terang & Berkontras Tinggi -->
        <div class="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
          
          <!-- BENTO 1: UNIFRASCELL (8 cols) -->
          <div class="lg:col-span-8 rounded-3xl border border-slate-200 bg-white p-6 md:p-8 shadow-sm hover:shadow-xl transition-all flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between mb-4">
                <div class="flex size-11 items-center justify-center rounded-2xl bg-blue-100 text-blue-600 border border-blue-200">
                  <span class="material-symbols-outlined text-[22px]" aria-hidden="true">payments</span>
                </div>
                <span class="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                  <span class="size-1.5 rounded-full bg-emerald-500"></span>
                  Tersedia Sekarang
                </span>
              </div>

              <h3 class="text-[22px] md:text-[26px] font-bold text-slate-900 mb-2">UnifrasCell</h3>
              <p class="text-slate-600 text-body-md mb-6 leading-relaxed">
                Infrastruktur transaksi harian: pengisian pulsa, kuota internet semua operator, token listrik PLN, dan pembayaran tagihan multi-biller. Harga final transparan terlihat sebelum konfirmasi pembayaran.
              </p>

              <div class="grid grid-cols-3 gap-3 mb-6 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <div>
                  <span class="block text-[11px] font-medium text-slate-500">Katalog Produk</span>
                  <span class="text-title-md font-black text-slate-900">60 Item</span>
                </div>
                <div>
                  <span class="block text-[11px] font-medium text-slate-500">Operator Nasional</span>
                  <span class="text-title-md font-black text-slate-900">6 Provider</span>
                </div>
                <div>
                  <span class="block text-[11px] font-medium text-slate-500">Kanal Bayar</span>
                  <span class="text-[13px] font-bold text-amber-600">Multi-PG &amp; Bank</span>
                </div>
              </div>
            </div>

            <div class="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
              <a href="#cell-widget" class="btn-primary text-[13px]">
                Buka UnifrasCell ↗
              </a>
              <span class="text-[12px] text-slate-500">Tersedia via web &amp; bot WhatsApp</span>
            </div>
          </div>

          <!-- BENTO 2: UNIFRAS BISNIS (4 cols) -->
          <div class="lg:col-span-4 rounded-3xl border border-slate-200 bg-white p-6 md:p-8 shadow-sm hover:shadow-xl transition-all flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between mb-4">
                <div class="flex size-11 items-center justify-center rounded-2xl bg-amber-100 text-amber-700 border border-amber-200">
                  <span class="material-symbols-outlined text-[22px]" aria-hidden="true">storefront</span>
                </div>
                <span class="inline-flex items-center rounded-full px-3 py-1 text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200">Sedang Dibangun</span>
              </div>

              <h3 class="text-[20px] font-bold text-slate-900 mb-2">Unifras Bisnis</h3>
              <p class="text-slate-600 text-[13px] mb-4 leading-relaxed">
                Sistem manajemen operasional UMKM: kasir digital (POS), pembukuan otomatis tersinkronisasi mutasi QRIS, dan inventaris barang multi-cabang.
              </p>

              <ul class="flex flex-col gap-2.5 text-[13px] text-slate-700 mb-6">
                <li class="flex items-center gap-2">
                  <span class="material-symbols-outlined text-[18px] text-blue-600" aria-hidden="true">check</span>
                  Kasir digital web &amp; mobile
                </li>
                <li class="flex items-center gap-2">
                  <span class="material-symbols-outlined text-[18px] text-blue-600" aria-hidden="true">check</span>
                  Pembukuan arus kas otomatis
                </li>
                <li class="flex items-center gap-2">
                  <span class="material-symbols-outlined text-[18px] text-blue-600" aria-hidden="true">check</span>
                  Laporan laba rugi terstandar
                </li>
              </ul>
            </div>

            <div class="pt-4 border-t border-slate-100">
              <a href="/produk/saas" class="inline-flex items-center gap-1.5 text-[13px] font-bold text-blue-600 hover:text-blue-800 transition-colors">
                Pelajari Arah Produk ↗
              </a>
            </div>
          </div>

          <!-- BENTO 3: UNIFRAS NEWS (4 cols) -->
          <div class="lg:col-span-4 rounded-3xl border border-slate-200 bg-white p-6 md:p-8 shadow-sm hover:shadow-xl transition-all flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between mb-4">
                <div class="flex size-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-600 border border-slate-200">
                  <span class="material-symbols-outlined text-[22px]" aria-hidden="true">newspaper</span>
                </div>
                <span class="inline-flex items-center rounded-full px-3 py-1 text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200">Perencanaan</span>
              </div>

              <h3 class="text-[20px] font-bold text-slate-900 mb-2">Unifras News</h3>
              <p class="text-slate-600 text-[13px] mb-6 leading-relaxed">
                Kanal kurasi jurnalisme ekonomi dan perkembangan industri yang independen. Terverifikasi tanpa clickbait dan terintegrasi dengan transaksi utilitas.
              </p>
            </div>

            <div class="pt-4 border-t border-slate-100">
              <a href="/produk/berita" class="inline-flex items-center gap-1.5 text-[13px] font-bold text-blue-600 hover:text-blue-800 transition-colors">
                Pelajari Visi ↗
              </a>
            </div>
          </div>

          <!-- BENTO 4: WORLD INTELLIGENCE & MARKET (8 cols) -->
          <div class="lg:col-span-8 rounded-3xl border border-slate-200 bg-white p-6 md:p-8 shadow-sm hover:shadow-xl transition-all flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between mb-4">
                <div class="flex size-11 items-center justify-center rounded-2xl bg-blue-100 text-blue-600 border border-blue-200">
                  <span class="material-symbols-outlined text-[22px]" aria-hidden="true">public</span>
                </div>
                <span class="inline-flex items-center rounded-full px-3 py-1 text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200">Perencanaan</span>
              </div>

              <h3 class="text-[22px] md:text-[24px] font-bold text-slate-900 mb-2">Unifras Market &amp; World Intelligence</h3>
              <p class="text-slate-600 text-body-md mb-6 leading-relaxed">
                Platform intelijen pasar global dan bursa saham IDX. Mengagregasi 590+ sumber data resmi dunia (bank sentral, lembaga multilateral, cuaca, energi, dan penerbangan) dalam representasi visual terpadu.
              </p>

              <div class="flex flex-wrap gap-2 mb-6">
                <span class="rounded-full px-3 py-1 bg-slate-100 text-[12px] font-medium text-slate-700">590 Sumber Terverifikasi</span>
                <span class="rounded-full px-3 py-1 bg-slate-100 text-[12px] font-medium text-slate-700">Bursa Efek Indonesia</span>
                <span class="rounded-full px-3 py-1 bg-slate-100 text-[12px] font-medium text-slate-700">Peta Makroekonomi 3D</span>
              </div>
            </div>

            <div class="pt-4 border-t border-slate-100 flex items-center justify-between">
              <a href="/produk/market" class="inline-flex items-center gap-1.5 text-[13px] font-bold text-blue-600 hover:text-blue-800 transition-colors">
                Pelajari Visi ↗
              </a>
              <a href="#worldmap" class="text-[13px] font-bold text-blue-600 hover:underline">
                Lihat Globe Interaktif ↓
              </a>
            </div>
          </div>

        </div>
      </div>
    </section>

    <!-- ============================================================
         5. TENTANG PERUSAHAAN (Clean Light Canvas #FFFFFF)
         ============================================================ -->
    <section id="tentang" class="scroll-mt-28 px-4 py-20 md:py-28 bg-white text-slate-900 border-b border-slate-200">
      <div class="container-max max-w-5xl">
        <div class="grid grid-cols-1 gap-12 lg:grid-cols-12 items-start">
          
          <!-- Corporate Profile Info (7 cols) -->
          <div class="lg:col-span-7">
            <span class="inline-flex items-center rounded-full border border-blue-200 bg-blue-100 px-3.5 py-1 text-[12px] font-bold text-blue-800 mb-3">
              PROFIL PERUSAHAAN
            </span>
            <h2 class="text-[28px] sm:text-[38px] font-black text-slate-950 tracking-[-0.02em] mb-6">
              Mengenal PT Unifras Digital <em class="font-serif italic font-normal text-blue-600">Ekosistem</em>
            </h2>

            <div class="flex flex-col gap-4 text-slate-600 text-body-md leading-relaxed">
              <p>
                <strong>PT Unifras Digital Ekosistem</strong> adalah perseroan teknologi Indonesia yang berfokus pada pembangunan infrastruktur digital terpadu. Kami meyakini bahwa masyarakat dan pelaku usaha membutuhkan platform yang transparan, tanpa perantara berlapis, dan dapat dipertanggungjawabkan secara operasional.
              </p>
              <p>
                Filosofi rekayasa kami berakar pada <strong>kejujuran teknis (Zero Dummy)</strong>: kami tidak mempublikasikan metrik fiktif atau menjanjikan fitur yang belum siap. Layanan dibuka bertahap melalui pengujian ketat demi menjamin stabilitas setiap transaksi.
              </p>
            </div>

            <!-- Corporate Credentials Table -->
            <div class="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4 p-6 rounded-3xl bg-slate-50 border border-slate-200">
              <div>
                <span class="block text-[11px] uppercase tracking-wider font-bold text-slate-500">Badan Hukum</span>
                <span class="text-body-md font-black text-slate-900">PT Unifras Digital Ekosistem</span>
              </div>
              <div>
                <span class="block text-[11px] uppercase tracking-wider font-bold text-slate-500">Domisili Resmi</span>
                <span class="text-body-md font-bold text-slate-900">Jakarta Selatan, DKI Jakarta</span>
              </div>
              <div>
                <span class="block text-[11px] uppercase tracking-wider font-bold text-slate-500">Arsitektur Inti</span>
                <span class="text-body-md font-bold text-slate-900">Central Brain SSO Terisolasi</span>
              </div>
              <div>
                <span class="block text-[11px] uppercase tracking-wider font-bold text-slate-500">Regulasi &amp; Izin</span>
                <span class="text-body-md font-bold text-slate-900">Pendaftaran Komdigi PSE (Proses)</span>
              </div>
            </div>
          </div>

          <!-- 3 Value Pillars (5 cols) -->
          <div class="lg:col-span-5 flex flex-col gap-4">
            <div class="rounded-3xl border border-slate-200 bg-slate-50 p-6 shadow-sm">
              <div class="flex items-center gap-3 mb-2">
                <div class="flex size-9 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                  <span class="material-symbols-outlined text-[20px]" aria-hidden="true">verified_user</span>
                </div>
                <h3 class="text-body-md font-bold text-slate-900">Keandalan Operasional Nyata</h3>
              </div>
              <p class="text-[13px] text-slate-600 leading-relaxed">
                Setiap status layanan didasarkan pada telemetri sistem riil. Kami tidak menggunakan data palsu untuk menciptakan kesan skala.
              </p>
            </div>

            <div class="rounded-3xl border border-slate-200 bg-slate-50 p-6 shadow-sm">
              <div class="flex items-center gap-3 mb-2">
                <div class="flex size-9 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                  <span class="material-symbols-outlined text-[20px]" aria-hidden="true">lock</span>
                </div>
                <h3 class="text-body-md font-bold text-slate-900">Privasi &amp; Isolasi Skema Data</h3>
              </div>
              <p class="text-[13px] text-slate-600 leading-relaxed">
                Penyimpanan data dipisahkan per domain (multi-schema PostgreSQL) dan dilindungi protokol enkripsi modern sesuai UU PDP.
              </p>
            </div>

            <div class="rounded-3xl border border-slate-200 bg-slate-50 p-6 shadow-sm">
              <div class="flex items-center gap-3 mb-2">
                <div class="flex size-9 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                  <span class="material-symbols-outlined text-[20px]" aria-hidden="true">receipt_long</span>
                </div>
                <h3 class="text-body-md font-bold text-slate-900">Transparansi Biaya</h3>
              </div>
              <p class="text-[13px] text-slate-600 leading-relaxed">
                Biaya transaksi diumumkan secara final sebelum pembayaran. Nomor referensi instan memudahkan pelacakan status setiap saat.
              </p>
            </div>
          </div>

        </div>
      </div>
    </section>

    <!-- ============================================================
         6. WORLD INTELLIGENCE 3D GLOBE (High Tech Dark Accent)
         ============================================================ -->
    <section id="worldmap" class="scroll-mt-28 px-4 py-20 md:py-28 bg-slate-950 border-b border-white/10">
      <div class="container-max max-w-5xl">
        <div class="rounded-3xl border border-white/15 bg-slate-900/80 p-6 md:p-10 shadow-2xl">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            
            <div class="lg:col-span-5">
              <span class="inline-flex items-center rounded-full border border-blue-500/30 bg-blue-500/10 px-3.5 py-1 text-[11px] font-semibold text-blue-300 mb-3">
                GLOBAL INTELLIGENCE LAYER
              </span>
              <h2 class="text-[28px] sm:text-[36px] font-bold text-white tracking-[-0.02em] mb-4">
                World Intelligence <em class="font-serif italic font-normal text-blue-400">Map</em>
              </h2>
              <p class="text-slate-300 text-body-md mb-6 leading-relaxed">
                Visualisasi 3D yang menghubungkan 590+ sumber data resmi dunia (USGS, NOAA, NASA FIRMS, OpenSky, UNHCR, WHO). Memberikan konteks geopolitik dan rantai pasok global secara terpadu.
              </p>

              <div class="flex flex-wrap gap-2 mb-8">
                <span class="rounded-full px-3 py-1 bg-white/10 text-white text-[12px] font-medium border border-white/20">Semua Sumber (590)</span>
                <span class="rounded-full px-3 py-1 bg-white/[0.05] text-slate-300 text-[12px] font-medium border border-white/10">Bank Sentral</span>
                <span class="rounded-full px-3 py-1 bg-white/[0.05] text-slate-300 text-[12px] font-medium border border-white/10">Komoditas</span>
                <span class="rounded-full px-3 py-1 bg-white/[0.05] text-slate-300 text-[12px] font-medium border border-white/10">Kebencanaan</span>
              </div>

              <a class="btn-primary text-[13px]" data-link="market" data-label-pending="WorldMap sedang dibangun" href="/produk/market">
                <span data-label-slot>Eksplorasi WorldMap ↗</span>
              </a>
            </div>

            <!-- 3D Three.js Globe Container -->
            <div class="lg:col-span-7 flex flex-col items-center justify-center">
              <div class="globe-wrap relative size-[320px] sm:size-[400px] md:size-[440px] mx-auto" id="globe-wrap">
                <canvas class="globe-canvas size-full rounded-full" id="globe-canvas" aria-hidden="true"></canvas>
              </div>
              <p class="globe-note mt-4 text-center text-label-sm text-slate-400" id="globe-note">
                Memuat peta cakupan 590 sumber intelijen resmi…
              </p>
            </div>

          </div>
        </div>
      </div>
    </section>

    <!-- ============================================================
         7. STANDAR KEAMANAN & REGULASI (Clean Light Canvas #F8FAFC)
         ============================================================ -->
    <section id="keamanan" class="scroll-mt-28 px-4 py-20 md:py-28 bg-slate-50 text-slate-900 border-b border-slate-200">
      <div class="container-max max-w-5xl">
        <div class="text-center max-w-2xl mx-auto mb-14">
          <span class="inline-flex items-center rounded-full border border-blue-200 bg-blue-100 px-3.5 py-1 text-[12px] font-bold text-blue-800 mb-3">
            STANDAR KEPATUHAN
          </span>
          <h2 class="text-[28px] sm:text-[38px] font-black text-slate-950 tracking-[-0.02em] mb-3">
            Keamanan Data &amp; <em class="font-serif italic font-normal text-blue-600">Privasi Pengguna</em>
          </h2>
          <p class="text-slate-600 text-body-md">
            Infrastruktur teknologi UNIFRAS dirancang dengan protokol keamanan berlapis demi melindungi integritas akun dan data transaksi.
          </p>
        </div>

        <div class="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div class="rounded-3xl border border-slate-200 bg-white p-6 md:p-8 shadow-sm hover:shadow-lg transition-all flex flex-col justify-between">
            <div>
              <div class="flex size-11 items-center justify-center rounded-2xl bg-blue-100 text-blue-600 mb-4">
                <span class="material-symbols-outlined text-[22px]" aria-hidden="true">key</span>
              </div>
              <h3 class="text-title-md font-bold text-slate-900 mb-2">Hashing &amp; Enkripsi</h3>
              <p class="text-[13px] text-slate-600 leading-relaxed">
                Kata sandi diproses dengan algoritma Bcrypt dan salt unik. Sesi pengguna dilindungi token JWT aman dengan cookie beratribut HttpOnly.
              </p>
            </div>
            <div class="mt-6 pt-3 border-t border-slate-100 text-[11px] font-medium text-slate-500">
              Rate limiting &amp; proteksi brute force aktif
            </div>
          </div>

          <div class="rounded-3xl border border-slate-200 bg-white p-6 md:p-8 shadow-sm hover:shadow-lg transition-all flex flex-col justify-between">
            <div>
              <div class="flex size-11 items-center justify-center rounded-2xl bg-blue-100 text-blue-600 mb-4">
                <span class="material-symbols-outlined text-[22px]" aria-hidden="true">database</span>
              </div>
              <h3 class="text-title-md font-bold text-slate-900 mb-2">Isolasi Basis Data</h3>
              <p class="text-[13px] text-slate-600 leading-relaxed">
                Penyimpanan data dipisahkan secara ketat menggunakan multi-schema PostgreSQL (<code class="text-blue-700 font-mono font-semibold">users</code>, <code class="text-blue-700 font-mono font-semibold">ppob</code>, <code class="text-blue-700 font-mono font-semibold">news</code>, <code class="text-blue-700 font-mono font-semibold">saas</code>).
              </p>
            </div>
            <div class="mt-6 pt-3 border-t border-slate-100 text-[11px] font-medium text-slate-500">
              Pemisahan wewenang &amp; hak akses terisolasi
            </div>
          </div>

          <div class="rounded-3xl border border-slate-200 bg-white p-6 md:p-8 shadow-sm hover:shadow-lg transition-all flex flex-col justify-between">
            <div>
              <div class="flex size-11 items-center justify-center rounded-2xl bg-blue-100 text-blue-600 mb-4">
                <span class="material-symbols-outlined text-[22px]" aria-hidden="true">gavel</span>
              </div>
              <h3 class="text-title-md font-bold text-slate-900 mb-2">Kepatuhan UU PDP</h3>
              <p class="text-[13px] text-slate-600 leading-relaxed">
                Seluruh pemrosesan data pribadi tunduk pada Undang-Undang Pelindungan Data Pribadi (UU PDP). Data tidak diperjualbelikan kepada pihak luar.
              </p>
            </div>
            <div class="mt-6 pt-3 border-t border-slate-100 text-[11px] font-medium text-slate-500">
              Hak akses, koreksi, &amp; privasi terjamin
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ============================================================
         8. FAQ ACCORDION (Clean High-Contrast Cards)
         ============================================================ -->
    <section id="faq" class="scroll-mt-28 px-4 py-20 md:py-28 bg-white text-slate-900 border-b border-slate-200">
      <div class="container-max max-w-4xl">
        <div class="text-center max-w-2xl mx-auto mb-14">
          <span class="inline-flex items-center rounded-full border border-blue-200 bg-blue-100 px-3.5 py-1 text-[12px] font-bold text-blue-800 mb-3">
            PERTANYAAN UMUM
          </span>
          <h2 class="text-[28px] sm:text-[38px] font-black text-slate-950 tracking-[-0.02em] mb-3">
            Pertanyaan dari Calon Mitra &amp; <em class="font-serif italic font-normal text-blue-600">Pengguna</em>
          </h2>
          <p class="text-slate-600 text-body-md">
            Informasi penting seputar operasional, model bisnis, dan tata kelola ekosistem UNIFRAS.
          </p>
        </div>

        <div class="flex flex-col gap-3.5">
          
          <details class="rounded-2xl border border-slate-200 bg-slate-50 p-5 open:bg-white open:border-blue-300 open:shadow-md transition-all group">
            <summary class="flex items-center justify-between cursor-pointer gap-4 list-none">
              <h3 class="text-body-lg font-bold text-slate-900">Apa itu UNIFRAS?</h3>
              <div class="size-8 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 group-open:bg-blue-600 group-open:text-white transition-all">
                <span class="material-symbols-outlined text-[18px] group-open:rotate-45 transition-transform" aria-hidden="true">add</span>
              </div>
            </summary>
            <p class="mt-3 pt-3 border-t border-slate-100 text-body-md text-slate-600 leading-relaxed">
              UNIFRAS adalah ekosistem digital Indonesia yang dioperasikan oleh PT Unifras Digital Ekosistem. UNIFRAS menyatukan layanan utilitas harian (UnifrasCell), solusi manajemen usaha (Unifras Bisnis), portal informasi terverifikasi, dan intelijen pasar global dalam satu identitas akun terpadu.
            </p>
          </details>

          <details class="rounded-2xl border border-slate-200 bg-slate-50 p-5 open:bg-white open:border-blue-300 open:shadow-md transition-all group">
            <summary class="flex items-center justify-between cursor-pointer gap-4 list-none">
              <h3 class="text-body-lg font-bold text-slate-900">Siapa yang mengelola UNIFRAS?</h3>
              <div class="size-8 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 group-open:bg-blue-600 group-open:text-white transition-all">
                <span class="material-symbols-outlined text-[18px] group-open:rotate-45 transition-transform" aria-hidden="true">add</span>
              </div>
            </summary>
            <p class="mt-3 pt-3 border-t border-slate-100 text-body-md text-slate-600 leading-relaxed">
              Platform ini dikelola langsung secara berbadan hukum oleh PT Unifras Digital Ekosistem, perseroan terbatas yang berdomisili resmi di Jakarta Selatan, DKI Jakarta.
            </p>
          </details>

          <details class="rounded-2xl border border-slate-200 bg-slate-50 p-5 open:bg-white open:border-blue-300 open:shadow-md transition-all group" open>
            <summary class="flex items-center justify-between cursor-pointer gap-4 list-none">
              <h3 class="text-body-lg font-bold text-slate-900">Layanan apa saja yang sudah bisa digunakan hari ini?</h3>
              <div class="size-8 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 group-open:bg-blue-600 group-open:text-white transition-all">
                <span class="material-symbols-outlined text-[18px] group-open:rotate-45 transition-transform" aria-hidden="true">add</span>
              </div>
            </summary>
            <p class="mt-3 pt-3 border-t border-slate-100 text-body-md text-slate-600 leading-relaxed">
              Layanan yang sudah aktif beroperasi adalah <strong>UnifrasCell</strong> untuk pengisian pulsa, paket data, dan token listrik PLN. Layanan Unifras Bisnis (SaaS UMKM) sedang dalam tahap pengembangan aktif, sedangkan News dan Market berada dalam perencanaan bertahap.
            </p>
          </details>

          <details class="rounded-2xl border border-slate-200 bg-slate-50 p-5 open:bg-white open:border-blue-300 open:shadow-md transition-all group">
            <summary class="flex items-center justify-between cursor-pointer gap-4 list-none">
              <h3 class="text-body-lg font-bold text-slate-900">Apakah harga di UnifrasCell transparan?</h3>
              <div class="size-8 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 group-open:bg-blue-600 group-open:text-white transition-all">
                <span class="material-symbols-outlined text-[18px] group-open:rotate-45 transition-transform" aria-hidden="true">add</span>
              </div>
            </summary>
            <p class="mt-3 pt-3 border-t border-slate-100 text-body-md text-slate-600 leading-relaxed">
              Ya, seluruh harga yang ditampilkan adalah harga final tanpa biaya tambahan terselubung. Pengguna dapat melihat nominal pasti sebelum melakukan pembayaran.
            </p>
          </details>

          <details class="rounded-2xl border border-slate-200 bg-slate-50 p-5 open:bg-white open:border-blue-300 open:shadow-md transition-all group">
            <summary class="flex items-center justify-between cursor-pointer gap-4 list-none">
              <h3 class="text-body-lg font-bold text-slate-900">Bagaimana jika terjadi kegagalan transaksi?</h3>
              <div class="size-8 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 group-open:bg-blue-600 group-open:text-white transition-all">
                <span class="material-symbols-outlined text-[18px] group-open:rotate-45 transition-transform" aria-hidden="true">add</span>
              </div>
            </summary>
            <p class="mt-3 pt-3 border-t border-slate-100 text-body-md text-slate-600 leading-relaxed">
              Setiap transaksi memiliki nomor referensi unik. Jika transaksi dinyatakan gagal oleh mitra agregator, sistem kami akan memproses pengembalian dana (refund) secara transparan sesuai Kebijakan Refund yang berlaku.
            </p>
          </details>

          <details class="rounded-2xl border border-slate-200 bg-slate-50 p-5 open:bg-white open:border-blue-300 open:shadow-md transition-all group">
            <summary class="flex items-center justify-between cursor-pointer gap-4 list-none">
              <h3 class="text-body-lg font-bold text-slate-900">Apakah satu akun berlaku untuk semua produk?</h3>
              <div class="size-8 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 group-open:bg-blue-600 group-open:text-white transition-all">
                <span class="material-symbols-outlined text-[18px] group-open:rotate-45 transition-transform" aria-hidden="true">add</span>
              </div>
            </summary>
            <p class="mt-3 pt-3 border-t border-slate-100 text-body-md text-slate-600 leading-relaxed">
              Benar. Arsitektur Single Sign-On (SSO) Central Brain memungkinkan satu akun pengguna digunakan di UnifrasCell, Unifras Bisnis, dan seluruh layanan yang akan dibuka di masa mendatang.
            </p>
          </details>

        </div>
      </div>
    </section>

    <!-- ============================================================
         9. FULL-WIDTH CTA BANNER
         ============================================================ -->
    <section class="section relative px-4 py-16 md:py-24 bg-slate-950">
      <div class="container-max max-w-5xl">
        <div class="rounded-3xl border border-blue-500/30 bg-gradient-to-r from-blue-950 via-slate-900 to-blue-950 p-8 sm:p-12 md:p-14 flex flex-col md:flex-row items-center justify-between gap-8 text-center md:text-left shadow-2xl">
          <div class="max-w-2xl">
            <span class="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 mb-3">
              <span class="size-1.5 rounded-full bg-emerald-400"></span>
              LAYANAN AKTIF
            </span>
            <h2 class="text-[28px] sm:text-[36px] font-black text-white tracking-[-0.02em] leading-tight mb-3">
              Bergabung dalam Ekosistem Digital Indonesia yang <em class="font-serif italic font-normal text-blue-400">Transparan</em>.
            </h2>
            <p class="text-slate-300 text-body-md">
              Selesaikan transaksi digital harian tanpa biaya siluman, atau daftarkan akun terpadu untuk mengakses layanan bisnis UNIFRAS.
            </p>
          </div>

          <div class="flex flex-col sm:flex-row items-center gap-3 shrink-0">
            <a class="btn-primary text-[14px] px-7 py-3.5 shadow-xl shadow-blue-600/40" data-link="ppob" data-label-pending="Status UnifrasCell" href="#cell-widget">
              Buka UnifrasCell ↗
            </a>
            <a class="inline-flex items-center justify-center rounded-full px-6 py-3.5 text-[14px] font-semibold text-white border border-white/20 bg-white/10 hover:bg-white/15 transition-all" href="/register">
              Daftar Akun
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- ============================================================
         10. KONTAK & SALURAN RESMI
         ============================================================ -->
    <section id="kontak" class="scroll-mt-28 px-4 py-16 md:py-24 bg-slate-950 border-t border-white/10">
      <div class="container-max max-w-5xl">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          <div>
            <span class="inline-flex items-center rounded-full border border-blue-500/30 bg-blue-500/10 px-3.5 py-1 text-[11px] font-semibold text-blue-300 mb-3">
              HUBUNGI KAMI
            </span>
            <h2 class="text-[28px] sm:text-[36px] font-black text-white tracking-[-0.02em] mb-4">
              Saluran Resmi PT Unifras Digital Ekosistem
            </h2>
            <p class="text-slate-300 text-body-md leading-relaxed mb-6">
              Untuk pertanyaan kemitraan, kendala teknis layanan, atau pertanyaan seputar tata kelola data, silakan hubungi tim kami melalui saluran resmi berikut.
            </p>
          </div>

          <div class="rounded-3xl border border-white/15 bg-slate-900/90 p-6 flex flex-col gap-4 shadow-xl">
            <div class="flex items-start gap-4">
              <div class="flex size-11 items-center justify-center rounded-2xl bg-blue-600/20 text-blue-400 border border-blue-500/30 shrink-0">
                <span class="material-symbols-outlined text-[22px]" aria-hidden="true">mail</span>
              </div>
              <div>
                <span class="block text-[12px] text-slate-400">Email Resmi Bantuan &amp; Kemitraan</span>
                <a href="mailto:support@unifras.com" class="text-body-md font-bold text-white hover:text-blue-400 transition-colors">
                  support@unifras.com
                </a>
              </div>
            </div>

            <div class="flex items-start gap-4 pt-4 border-t border-white/10">
              <div class="flex size-11 items-center justify-center rounded-2xl bg-blue-600/20 text-blue-400 border border-blue-500/30 shrink-0">
                <span class="material-symbols-outlined text-[22px]" aria-hidden="true">location_on</span>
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
       11. MINIMALIST DARK FOOTER
       ============================================================ -->
  <footer class="border-t border-white/10 bg-slate-950 py-16 px-4">
    <div class="container-max max-w-5xl">
      <div class="grid grid-cols-1 gap-10 md:grid-cols-12 mb-12">
        <!-- Brand Info -->
        <div class="md:col-span-5">
          <div class="flex items-center gap-2 mb-4">
            <svg width="24" height="24" viewBox="0 0 32 32" fill="none" aria-hidden="true">
              <rect x="1.25" y="1.25" width="29.5" height="29.5" rx="8" stroke="#60A5FA" stroke-width="1.5"/>
              <path d="M9 9v8.5A6.5 6.5 0 0 0 22 17.5V9" stroke="#60A5FA" stroke-width="2.5" stroke-linecap="round"/>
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

fs.writeFileSync(INDEX_PATH, COMPLETE_HTML.trim(), 'utf8');
console.log('Berhasil menulis index.html dengan perbaikan total tata letak & warna!');
