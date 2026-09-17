/**
 * scripts/build-cinematic-bento.mjs
 *
 * UNIFRAS Landing Page Generator — 1:1 Tokenforge Modern Architecture:
 * 1. Hero: Deep Midnight Navy (#000036), centered editorial headline with word-by-word reveal,
 *    and real UnifrasCell screenshot expanding horizontally on scroll.
 * 2. Logo Loop: 11 official SVG logos of telco operators, PLN, QRIS, and national banks.
 * 3. Section 1 (Ekosistem): 1:1 Tokenforge Tabs (Click-to-switch, hover effect, left text, right visual),
 *    with an animated construction/engineering visual for SaaS in development.
 * 4. Momentum Smooth Scrolling: Powered by Lenis with 0ms delay, buttery smooth damping.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const INDEX_PATH = path.join(PUBLIC_DIR, 'index.html');

const HTML_CONTENT = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>UNIFRAS — Satu Ekosistem Transaksi Digital &amp; Intelijen Pasar</title>
  <meta name="description" content="PT Unifras Digital Ekosistem. Pusat transaksi digital terintegrasi: UnifrasCell PPOB harga grosir, perangkat lunak bisnis SaaS UMKM, dan pemantauan data pasar finansial terverifikasi.">
  
  <!-- Favicon -->
  <link rel="icon" type="image/svg+xml" href="/assets/favicon.svg">
  
  <!-- Tailwind Compiled Styles (Including Self-Hosted Switzer Fonts) -->
  <link rel="stylesheet" href="/css/app.css">
</head>
<body class="bg-[#F2F4F8] text-[#000036] font-sans antialiased selection:bg-[#075AD2] selection:text-white min-h-screen flex flex-col">

  <!-- ============================================================
       1. FLOATING PILL NAVBAR (Tokenforge Modern Glass)
       ============================================================ -->
  <header class="fixed top-0 inset-x-0 z-50 px-4 sm:px-6 py-4 pointer-events-none transition-all duration-300" id="header-nav">
    <div class="max-w-6xl mx-auto w-full">
      <nav id="navbar" aria-label="Navigasi utama" class="pointer-events-auto flex h-14 items-center justify-between rounded-full border border-white/15 bg-[#000036]/95 px-6 backdrop-blur-2xl shadow-[0_12px_36px_rgba(0,0,54,0.45)]">
        <!-- Logo Kiri -->
        <a href="/" class="group flex items-center gap-2.5 text-white" aria-label="UNIFRAS — Beranda">
          <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true" class="shrink-0 notranslate" translate="no">
            <rect x="1.25" y="1.25" width="29.5" height="29.5" rx="8" stroke="#38BDF8" stroke-width="1.5"/>
            <path d="M9 9v8.5A6.5 6.5 0 0 0 22 17.5V9" stroke="#38BDF8" stroke-width="2.5" stroke-linecap="round"/>
            <circle cx="22" cy="9" r="2.4" fill="#FFBF00"/>
          </svg>
          <span class="font-semibold tracking-[-0.03em] text-[18px] text-white notranslate" translate="no">UNIFRAS<span class="text-[#38BDF8]">.</span></span>
        </a>

        <!-- Desktop Menu Tengah -->
        <ul class="hidden md:flex items-center gap-1 text-[13px] font-medium text-slate-300">
          <li><a class="nav-link rounded-full px-3.5 py-1.5 transition-colors hover:text-white hover:bg-white/10" href="#hero">Beranda</a></li>
          <li><a class="nav-link rounded-full px-3.5 py-1.5 transition-colors hover:text-white hover:bg-white/10" href="#ekosistem">Ekosistem</a></li>
          <li><a class="nav-link rounded-full px-3.5 py-1.5 transition-colors hover:text-white hover:bg-white/10" href="#radar">Data Pasar</a></li>
          <li><a class="nav-link rounded-full px-3.5 py-1.5 transition-colors hover:text-white hover:bg-white/10" href="/about">Tentang Kami</a></li>
          <li><a class="nav-link rounded-full px-3.5 py-1.5 transition-colors hover:text-white hover:bg-white/10" href="#faq">Bantuan</a></li>
          <li><a class="nav-link rounded-full px-3.5 py-1.5 transition-colors hover:text-white hover:bg-white/10" href="/contact">Kontak</a></li>
        </ul>

        <!-- Action Buttons Kanan (Desktop) -->
        <div class="hidden sm:flex items-center gap-2">
          <a id="nav-login-btn" class="text-[13px] font-medium text-slate-200 hover:text-white transition-colors px-3 py-1.5" href="/login">Masuk</a>
          <a class="inline-flex items-center justify-center rounded-[8px] bg-[#075AD2] text-white hover:bg-[#064cb3] text-[13px] font-medium px-4 py-2 shadow-sm transition-all duration-200 active:scale-[0.98]" href="http://cell.localhost:3010" data-link="ppob">Mulai Transaksi ↗</a>
        </div>

        <!-- Mobile Hamburger Button (< md) -->
        <button
          type="button"
          id="mobile-menu-toggle"
          class="md:hidden flex items-center justify-center p-2 rounded-lg text-slate-200 hover:text-white hover:bg-white/10 transition-colors focus:outline-none"
          aria-label="Buka menu navigasi"
          aria-expanded="false"
        >
          <svg id="hamburger-icon" class="size-5 notranslate" translate="no" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="4" x2="20" y1="6" y2="6"/>
            <line x1="4" x2="20" y1="12" y2="12"/>
            <line x1="4" x2="20" y1="18" y2="18"/>
          </svg>
          <svg id="close-icon" class="size-5 notranslate hidden" translate="no" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" x2="6" y1="6" y2="18"/>
            <line x1="6" x2="18" y1="6" y2="18"/>
          </svg>
        </button>
      </nav>

      <!-- Mobile Glass Drawer Menu (< md) -->
      <div
        id="mobile-menu"
        class="hidden md:hidden pointer-events-auto mt-2 w-full rounded-[22px] border border-white/15 bg-[#000036]/95 backdrop-blur-2xl p-5 shadow-[0_20px_50px_rgba(0,0,54,0.5)] transition-all"
      >
        <ul class="flex flex-col gap-1 text-sm font-medium text-slate-200">
          <li><a class="mobile-nav-link block py-2.5 px-4 rounded-xl hover:bg-white/10 hover:text-white transition-colors" href="#hero">Beranda</a></li>
          <li><a class="mobile-nav-link block py-2.5 px-4 rounded-xl hover:bg-white/10 hover:text-white transition-colors" href="#ekosistem">Ekosistem</a></li>
          <li><a class="mobile-nav-link block py-2.5 px-4 rounded-xl hover:bg-white/10 hover:text-white transition-colors" href="#radar">Data Pasar</a></li>
          <li><a class="mobile-nav-link block py-2.5 px-4 rounded-xl hover:bg-white/10 hover:text-white transition-colors" href="/about">Tentang Kami</a></li>
          <li><a class="mobile-nav-link block py-2.5 px-4 rounded-xl hover:bg-white/10 hover:text-white transition-colors" href="#faq">Bantuan</a></li>
          <li><a class="mobile-nav-link block py-2.5 px-4 rounded-xl hover:bg-white/10 hover:text-white transition-colors" href="/contact">Kontak</a></li>
        </ul>

        <div class="mt-4 pt-4 border-t border-white/10 flex flex-col gap-2.5">
          <a id="mobile-login-btn" href="/login" class="w-full text-center py-2.5 rounded-lg border border-white/20 text-white font-medium text-xs hover:bg-white/10 transition-colors">Masuk</a>
          <a href="http://cell.localhost:3010" data-link="ppob" class="w-full text-center py-2.5 rounded-lg bg-[#075AD2] hover:bg-[#064cb3] text-white font-semibold text-xs shadow-sm transition-colors">Mulai Transaksi ↗</a>
        </div>
      </div>
    </div>
  </header>

  <main class="flex-1">

    <!-- ============================================================
         2. HERO SECTION — Exact Tokenforge Architecture
            Dark backdrop at top (height: 75%), container-large (max-w-[80rem]/1280px),
            centered typography with word reveal, and .home-hero_image-wrapper straddling
            the transition into the light canvas with continuous scrub scale 1.0 -> 1.07.
         ============================================================ -->
    <section class="section_home-hero relative pt-32 sm:pt-36 pb-14 overflow-hidden" id="hero">
      
      <!-- Tokenforge Dark Background Backdrop (height: 75%) -->
      <div class="home-hero_bg pointer-events-none absolute inset-x-0 top-0 h-[72%] sm:h-[76%] z-0 overflow-hidden" aria-hidden="true">
        <div class="absolute -top-24 left-1/2 -translate-x-1/2 w-[900px] h-[500px] bg-[#075AD2]/25 rounded-full blur-[140px]"></div>
        <svg class="absolute inset-0 w-full h-full opacity-15" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="hero-grid" width="48" height="48" patternUnits="userSpaceOnUse">
              <path d="M 48 0 L 0 0 0 48" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="0.5"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#hero-grid)"/>
        </svg>
      </div>

      <!-- Container Large (max-w-[80rem] / 1280px - Tokenforge Sizing) -->
      <div class="container-large relative z-10 max-w-[80rem] mx-auto px-4 sm:px-6">
        
        <!-- Hero Text Content -->
        <div class="max-w-4xl mx-auto text-center pt-2 pb-4">
          <h1 id="hero-title" class="text-4xl sm:text-5xl lg:text-6xl font-medium text-white tracking-tight leading-[1.14] mb-6 drop-shadow-md">
            <span data-words>Satu Ekosistem Transaksi Digital dan Pasar Finansial.</span>
          </h1>

          <p class="text-slate-300 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed mb-8 font-normal reveal-on-scroll">
            Pusat transaksi pulsa, kuota data, dan PLN harga grosir tercepat dengan konfirmasi instan, terintegrasi langsung dengan instrumen intelijen pasar dan solusi bisnis digital.
          </p>

          <!-- Dual CTA Buttons -->
          <div class="flex flex-wrap items-center justify-center gap-3.5 mb-10 sm:mb-12 reveal-on-scroll" id="hero-dashboard-anchor">
            <a href="http://cell.localhost:3010" data-link="ppob" class="inline-flex items-center justify-center rounded-[8px] bg-white text-[#000036] hover:bg-slate-100 text-sm font-semibold px-6 py-3 shadow-lg transition-all active:scale-[0.98]">
              <span>Mulai Transaksi</span>
              <span class="ml-1.5 notranslate" translate="no">↗</span>
            </a>
            <a href="#ekosistem" class="inline-flex items-center justify-center rounded-[8px] bg-white/10 text-white border border-white/20 hover:bg-white/20 text-sm font-medium px-6 py-3 transition-all active:scale-[0.98]">
              <span>Jelajahi Ekosistem</span>
              <span class="ml-1.5 notranslate" translate="no">↗</span>
            </a>
          </div>
        </div>

        <!-- .home-hero_image-wrapper (Exact Tokenforge Hero Image Card Link) -->
        <div class="home-hero_image-wrapper w-full max-w-[1160px] mx-auto relative z-20 pb-4" id="dashboard-wrapper">
          <a href="http://cell.localhost:3010" data-link="ppob" title="Buka Aplikasi UnifrasCell (cell.unifras.com)" class="block group cursor-pointer">
            <div class="rounded-[16px] sm:rounded-[22px] overflow-hidden border border-[#E5E7EB] bg-white shadow-[0_20px_45px_-12px_rgba(0,0,54,0.12),0_4px_12px_rgba(0,0,0,0.04)] transition-transform duration-200 group-hover:border-[#075AD2]/40">
              <img
                src="/assets/unifrascell-hero.png"
                alt="Antarmuka Pengguna Resmi UnifrasCell Console"
                class="home-hero_image w-full h-auto block select-none"
                loading="eager"
              />
            </div>
          </a>
        </div>

      </div>

    </section>

    <!-- ============================================================
         3. SOCIAL PROOF LOGO STRIP (Infinite Marquee with Official SVGs)
            Persis di bawah dashboard seperti di Screenshot Tokenforge!
            Menampilkan 11 logo resmi telco, PLN, QRIS, dan bank nasional.
         ============================================================ -->
    <section class="bg-white py-12 px-4 border-b border-[#E5E7EB] overflow-hidden relative">
      <div class="max-w-6xl mx-auto text-center mb-7 reveal-on-scroll">
        <span class="text-[11px] font-semibold uppercase tracking-widest text-[#5B6B84] block">
          Mendukung Seluruh Operator Telekomunikasi dan Jalur Pembayaran Nasional
        </span>
      </div>

      <!-- Infinite Marquee Track with Left & Right Gradient Mask -->
      <div class="relative w-full overflow-hidden">
        <div class="pointer-events-none absolute inset-y-0 left-0 w-28 bg-gradient-to-r from-white to-transparent z-10"></div>
        <div class="pointer-events-none absolute inset-y-0 right-0 w-28 bg-gradient-to-l from-white to-transparent z-10"></div>

        <div class="marquee-track flex items-center select-none py-2">
          
          <!-- Loop Group 1 (Official SVG Logos - Tokenforge Monochrome) -->
          <div class="flex items-center gap-10 sm:gap-14 shrink-0 pr-10 sm:pr-14">
            <div class="tokenforge-logo-item">
              <img src="/assets/logos/telkomsel.svg" alt="Telkomsel" />
            </div>
            <div class="tokenforge-logo-item">
              <img src="/assets/logos/indosat.svg" alt="Indosat Ooredoo" />
            </div>
            <div class="tokenforge-logo-item">
              <img src="/assets/logos/xl.svg" alt="XL Axiata" />
            </div>
            <div class="tokenforge-logo-item">
              <img src="/assets/logos/smartfren.svg" alt="Smartfren" />
            </div>
            <div class="tokenforge-logo-item">
              <img src="/assets/logos/tri.svg" alt="Tri 3" />
            </div>
            <div class="tokenforge-logo-item">
              <img src="/assets/logos/pln.svg" alt="PLN Persero" />
            </div>
            <div class="tokenforge-logo-item">
              <img src="/assets/logos/qris.svg" alt="QRIS Bank Indonesia" />
            </div>
            <div class="tokenforge-logo-item">
              <img src="/assets/logos/bca.svg" alt="Bank Central Asia" />
            </div>
            <div class="tokenforge-logo-item">
              <img src="/assets/logos/mandiri.svg" alt="Bank Mandiri" />
            </div>
            <div class="tokenforge-logo-item">
              <img src="/assets/logos/bri.svg" alt="Bank BRI" />
            </div>
            <div class="tokenforge-logo-item">
              <img src="/assets/logos/bni.svg" alt="Bank BNI" />
            </div>
          </div>

          <!-- Loop Group 2 (Duplicate for Seamless Loop) -->
          <div class="flex items-center gap-10 sm:gap-14 shrink-0 pr-10 sm:pr-14">
            <div class="tokenforge-logo-item">
              <img src="/assets/logos/telkomsel.svg" alt="Telkomsel" />
            </div>
            <div class="tokenforge-logo-item">
              <img src="/assets/logos/indosat.svg" alt="Indosat Ooredoo" />
            </div>
            <div class="tokenforge-logo-item">
              <img src="/assets/logos/xl.svg" alt="XL Axiata" />
            </div>
            <div class="tokenforge-logo-item">
              <img src="/assets/logos/smartfren.svg" alt="Smartfren" />
            </div>
            <div class="tokenforge-logo-item">
              <img src="/assets/logos/tri.svg" alt="Tri 3" />
            </div>
            <div class="tokenforge-logo-item">
              <img src="/assets/logos/pln.svg" alt="PLN Persero" />
            </div>
            <div class="tokenforge-logo-item">
              <img src="/assets/logos/qris.svg" alt="QRIS Bank Indonesia" />
            </div>
            <div class="tokenforge-logo-item">
              <img src="/assets/logos/bca.svg" alt="Bank Central Asia" />
            </div>
            <div class="tokenforge-logo-item">
              <img src="/assets/logos/mandiri.svg" alt="Bank Mandiri" />
            </div>
            <div class="tokenforge-logo-item">
              <img src="/assets/logos/bri.svg" alt="Bank BRI" />
            </div>
            <div class="tokenforge-logo-item">
              <img src="/assets/logos/bni.svg" alt="Bank BNI" />
            </div>
          </div>

        </div>
      </div>
    </section>

    <!-- ============================================================
         4. EKOSISTEM UTAMA — 1:1 Tokenforge Interactive Category Tabs
            Persis Tokenforge di image_9cb988, image_de7aa1, image_17577a:
            - 3 Pill Category Tabs di atas
            - Hover hanya memberi feedback abu-abu halus, berganti HANYA saat diklik
            - Kolom Kiri: Penjelasan, bullet points, CTA
            - Kolom Kanan: Visual/mockup masing-masing, dan animasi konstruksi untuk modul SaaS
         ============================================================ -->
    <section id="ekosistem" class="py-20 px-4 bg-[#F2F4F8] text-[#000036] relative border-t border-[#E5E7EB]">
      <div class="max-w-6xl mx-auto w-full">
        
        <!-- Section Header -->
        <div class="text-center mb-10 reveal-on-scroll">
          <span class="text-[11px] font-medium uppercase tracking-wider text-[#075AD2] block mb-1">
            Arsitektur Terintegrasi
          </span>
          <h2 class="text-2xl sm:text-3xl md:text-4xl font-medium text-[#000036] tracking-tight">
            <span data-words>Solusi Ekosistem Digital UNIFRAS</span>
          </h2>
          <p class="text-[#5B6B84] text-xs sm:text-sm max-w-xl mx-auto mt-1.5 leading-relaxed">
            Tiga pilar teknologi terpadu yang saling terhubung untuk efisiensi distribusi pulsa, keterbukaan data pasar finansial, dan perangkat lunak bisnis.
          </p>
        </div>

        <!-- 3 Horizontal Pill Category Tabs (Tokenforge Style) -->
        <div class="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3.5 mb-10 reveal-on-scroll" id="tf-category-tabs">
          <button
            type="button"
            class="tf-cat-btn is-active px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 bg-[#075AD2] text-white shadow-sm hover:bg-[#064cb3]"
            data-tab-target="0"
          >
            UnifrasCell Gateway
          </button>
          <button
            type="button"
            class="tf-cat-btn px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium transition-all duration-200 bg-white text-[#5B6B84] border border-[#E5E7EB] hover:bg-slate-100 hover:text-[#000036]"
            data-tab-target="1"
          >
            UNIFRAS Market
          </button>
          <button
            type="button"
            class="tf-cat-btn px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium transition-all duration-200 bg-white text-[#5B6B84] border border-[#E5E7EB] hover:bg-slate-100 hover:text-[#000036]"
            data-tab-target="2"
          >
            UNIFRAS Bisnis (SaaS)
          </button>
        </div>

        <!-- Large Display Container (2 Columns: Left Explanation, Right Visual) -->
        <div class="rounded-[20px] bg-[#000028] text-white border border-white/10 shadow-[0_20px_50px_rgba(0,0,54,0.35)] p-6 sm:p-10 lg:p-12 relative overflow-hidden reveal-on-scroll">
          
          <!-- Pane 0: UnifrasCell Gateway (Active by default) -->
          <div class="tf-tab-pane is-active grid grid-cols-1 lg:grid-cols-12 gap-8 items-center" id="pane-0">
            <!-- Left Info -->
            <div class="lg:col-span-5 space-y-4">
              <h3 class="text-2xl sm:text-3xl font-medium tracking-tight text-white">
                UnifrasCell Gateway
              </h3>
              <p class="text-slate-300 text-xs sm:text-sm leading-relaxed">
                Distribusi pulsa, paket data kuota nasional 6 operator seluler, dan token listrik PLN dengan harga grosir resmi tangan pertama. Dilengkapi verifikasi nomor tujuan otomatis serta konfirmasi transaksi instan dalam hitungan detik.
              </p>
              
              <div class="space-y-2.5 pt-2 text-xs text-slate-300">
                <div class="flex items-center gap-2.5">
                  <span class="size-1.5 rounded-full bg-[#38BDF8]"></span>
                  <span>Bebas biaya admin untuk transaksi token listrik PLN</span>
                </div>
                <div class="flex items-center gap-2.5">
                  <span class="size-1.5 rounded-full bg-[#38BDF8]"></span>
                  <span>Jalur pembayaran resmi QRIS Dinamis dan transfer bank</span>
                </div>
                <div class="flex items-center gap-2.5">
                  <span class="size-1.5 rounded-full bg-[#38BDF8]"></span>
                  <span>Garansi saldo kembali otomatis 100% jika terjadi gangguan</span>
                </div>
              </div>

              <div class="pt-4">
                <a href="http://cell.localhost:3010" data-link="ppob" class="inline-flex items-center justify-center rounded-[8px] bg-[#075AD2] text-white hover:bg-[#064cb3] text-xs font-semibold px-5 py-2.5 shadow transition-all active:scale-[0.98]">
                  <span>Buka cell.unifras.com ↗</span>
                </a>
              </div>
            </div>

            <!-- Right Visual: UI Screenshot Thumbnail of UnifrasCell -->
            <div class="lg:col-span-7">
              <a href="http://cell.localhost:3010" data-link="ppob" title="Buka cell.unifras.com" class="block cursor-pointer group">
                <div class="rounded-[14px] overflow-hidden border border-white/20 bg-white shadow-2xl transition-transform duration-200 group-hover:scale-[1.01]">
                  <img
                    src="/assets/unifrascell-hero.png"
                    alt="Tampilan Antarmuka UnifrasCell"
                    class="w-full h-auto block select-none"
                    loading="lazy"
                  />
                </div>
              </a>
            </div>
          </div>

          <!-- Pane 1: UNIFRAS Market -->
          <div class="tf-tab-pane is-inactive grid grid-cols-1 lg:grid-cols-12 gap-8 items-center" id="pane-1">
            <!-- Left Info -->
            <div class="lg:col-span-5 space-y-4">
              <h3 class="text-2xl sm:text-3xl font-medium tracking-tight text-white">
                UNIFRAS Market
              </h3>
              <p class="text-slate-300 text-xs sm:text-sm leading-relaxed">
                Pemantauan indikator finansial terbuka: nilai tukar Rupiah Bank Indonesia terhadap Dolar Amerika Serikat (USD/IDR) dan pergerakan Indeks Harga Saham Gabungan (IHSG) bersumber langsung dari Yahoo Finance API v8 tanpa manipulasi angka.
              </p>

              <div class="space-y-2.5 pt-2 text-xs text-slate-300">
                <div class="flex items-center gap-2.5">
                  <span class="size-1.5 rounded-full bg-[#38BDF8]"></span>
                  <span>Jadwal Perdagangan: Senin - Jumat • 09.00 - 16.00 WIB</span>
                </div>
                <div class="flex items-center gap-2.5">
                  <span class="size-1.5 rounded-full bg-[#38BDF8]"></span>
                  <span>Pembaruan otomatis berkala setiap 60 detik</span>
                </div>
                <div class="flex items-center gap-2.5">
                  <span class="size-1.5 rounded-full bg-[#38BDF8]"></span>
                  <span>Transparansi data bursa terverifikasi</span>
                </div>
              </div>

              <div class="pt-4">
                <a href="/produk/market" class="inline-flex items-center justify-center rounded-[8px] bg-[#075AD2] text-white hover:bg-[#064cb3] text-xs font-semibold px-5 py-2.5 shadow transition-all active:scale-[0.98]">
                  <span>Pantau Data Pasar ↗</span>
                </a>
              </div>
            </div>

            <!-- Right Visual: Live Market Cards -->
            <div class="lg:col-span-7">
              <div class="rounded-[14px] bg-[#000036] border border-white/20 p-6 sm:p-8 space-y-5">
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  
                  <div data-quote="usdidr" class="rounded-[10px] border border-white/15 bg-white/5 p-4">
                    <span class="text-[10px] font-mono uppercase text-slate-400 block">USD / IDR (Kurs Valas)</span>
                    <span data-price class="text-2xl font-bold font-mono text-white block mt-1.5 tabular-nums">Memuat...</span>
                    <span data-change class="text-[11px] font-mono text-slate-300 block mt-1">—</span>
                  </div>

                  <div data-quote="ihsg" class="rounded-[10px] border border-white/15 bg-white/5 p-4">
                    <span class="text-[10px] font-mono uppercase text-slate-400 block">IHSG (Indeks Bursa)</span>
                    <span data-price class="text-2xl font-bold font-mono text-[#34D399] block mt-1.5 tabular-nums">Memuat...</span>
                    <span data-change class="text-[11px] font-mono text-[#34D399] block mt-1">—</span>
                  </div>

                </div>

                <div class="rounded-[10px] border border-white/10 bg-white/5 p-4 text-xs font-mono text-slate-300 space-y-1.5">
                  <div class="flex justify-between">
                    <span>Status Pasar:</span>
                    <span class="text-white font-semibold">Bursa Efek Indonesia (IDX)</span>
                  </div>
                  <div class="flex justify-between">
                    <span>Sinkronisasi Terakhir:</span>
                    <span class="text-[#38BDF8] font-semibold">Aktif Realtime</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Pane 2: UNIFRAS Bisnis (SaaS) — Dengan Animasi Konstruksi Berkelas -->
          <div class="tf-tab-pane is-inactive grid grid-cols-1 lg:grid-cols-12 gap-8 items-center" id="pane-2">
            <!-- Left Info -->
            <div class="lg:col-span-5 space-y-4">
              <h3 class="text-2xl sm:text-3xl font-medium tracking-tight text-white">
                UNIFRAS Bisnis (SaaS)
              </h3>
              <p class="text-slate-300 text-xs sm:text-sm leading-relaxed">
                Perangkat lunak berbasis langganan untuk efisiensi operasional usaha UMKM: otomatisasi pencatatan kas harian, rekonsiliasi transfer bank, dan integrasi notifikasi transaksi WhatsApp.
              </p>

              <div class="rounded-[10px] border border-white/15 bg-white/5 p-4 text-xs text-slate-300 leading-relaxed space-y-1">
                <span class="font-bold text-white block">Status Rancang Bangun:</span>
                <p class="text-slate-300">Sesuai dokumen arsitektur perseroan, modul B2B SaaS saat ini sedang dalam proses pengembangan sistem dan pengujian kestabilan internal.</p>
              </div>

              <div class="pt-2">
                <a href="/produk/saas" class="inline-flex items-center justify-center rounded-[8px] bg-white/10 text-white border border-white/20 hover:bg-white/20 text-xs font-semibold px-5 py-2.5 transition-all">
                  <span>Baca Spesifikasi Teknis ↗</span>
                </a>
              </div>
            </div>

            <!-- Right Visual: Animated Engineering & Construction Illustration -->
            <div class="lg:col-span-7">
              <div class="rounded-[14px] bg-[#000036] border border-white/20 p-8 flex flex-col items-center justify-center text-center min-h-[340px] relative overflow-hidden">
                
                <!-- Blueprint Grid Background -->
                <div class="absolute inset-0 opacity-10 pointer-events-none blueprint-dot-grid"></div>

                <!-- Rotating Gears Graphic -->
                <div class="relative mb-6 size-24 flex items-center justify-center">
                  <!-- Large Gear -->
                  <svg class="animate-gear size-20 text-[#075AD2] absolute -left-2 -top-2" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 15.5A3.5 3.5 0 0 1 8.5 12 3.5 3.5 0 0 1 12 8.5a3.5 3.5 0 0 1 3.5 3.5 3.5 3.5 0 0 1-3.5 3.5m7.43-2.53c.04-.32.07-.64.07-.97 0-.33-.03-.66-.07-1l2.11-1.63c.19-.15.24-.42.12-.64l-2-3.46c-.12-.22-.39-.31-.61-.22l-2.49 1c-.52-.39-1.06-.73-1.69-.98l-.37-2.65A.506.506 0 0 0 14 2h-4c-.25 0-.46.18-.5.42l-.37 2.65c-.63.25-1.17.59-1.69.98l-2.49-1c-.22-.09-.49 0-.61.22l-2 3.46c-.13.22-.07.49.12.64L4.57 11c-.04.34-.07.67-.07 1 0 .33.03.65.07.97l-2.11 1.66c-.19.15-.25.42-.12.64l2 3.46c.12.22.39.3.61.22l2.49-1.01c.52.4 1.06.74 1.69.99l.37 2.65c.04.24.25.42.5.42h4c.25 0 .46-.18.5-.42l.37-2.65c.63-.26 1.17-.59 1.69-.99l2.49 1.01c.22.08.49 0 .61-.22l2-3.46c.12-.22.07-.49-.12-.64l-2.11-1.66z"/>
                  </svg>
                  <!-- Interlocking Small Gear -->
                  <svg class="animate-gear-rev size-12 text-[#38BDF8] absolute -right-1 -bottom-1" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 15.5A3.5 3.5 0 0 1 8.5 12 3.5 3.5 0 0 1 12 8.5a3.5 3.5 0 0 1 3.5 3.5 3.5 3.5 0 0 1-3.5 3.5m7.43-2.53c.04-.32.07-.64.07-.97 0-.33-.03-.66-.07-1l2.11-1.63c.19-.15.24-.42.12-.64l-2-3.46c-.12-.22-.39-.31-.61-.22l-2.49 1c-.52-.39-1.06-.73-1.69-.98l-.37-2.65A.506.506 0 0 0 14 2h-4c-.25 0-.46.18-.5.42l-.37 2.65c-.63.25-1.17.59-1.69.98l-2.49-1c-.22-.09-.49 0-.61.22l-2 3.46c-.13.22-.07.49.12.64L4.57 11c-.04.34-.07.67-.07 1 0 .33.03.65.07.97l-2.11 1.66c-.19.15-.25.42-.12.64l2 3.46c.12.22.39.3.61.22l2.49-1.01c.52.4 1.06.74 1.69.99l.37 2.65c.04.24.25.42.5.42h4c.25 0 .46-.18.5-.42l.37-2.65c.63-.26 1.17-.59 1.69-.99l2.49 1.01c.22.08.49 0 .61-.22l2-3.46c.12-.22.07-.49-.12-.64l-2.11-1.66z"/>
                  </svg>
                </div>

                <h4 class="text-base font-semibold text-white tracking-tight mb-1">
                  Arsitektur Sistem Sedang Dibangun
                </h4>
                <p class="text-xs text-slate-400 max-w-sm font-mono">
                  Engine mutasi perbankan dan alur subscription sedang difinalisasi oleh tim rekayasa perangkat lunak UNIFRAS.
                </p>

              </div>
            </div>
          </div>

        </div>

      </div>
    </section>

    <!-- ============================================================
         5. ROUTE RADAR & 3D DOT GLOBE (Tokenforge Light Surface)
         ============================================================ -->
    <section class="bg-[#F2F4F8] py-24 px-4 relative border-t border-[#E5E7EB]" id="radar">
      <div class="container-max max-w-6xl mx-auto">
        
        <div class="mb-12 reveal-on-scroll">
          <span class="text-[11px] font-medium uppercase tracking-wider text-[#075AD2] block mb-1">
            Data Intelijen Pasar
          </span>
          <h2 class="text-2xl sm:text-3xl md:text-4xl font-medium text-[#000036] tracking-tight">
            <span data-words>Route Radar dan Jaringan Global</span>
          </h2>
          <p class="text-[#5B6B84] text-xs sm:text-sm max-w-xl mt-1.5 leading-relaxed">
            Visualisasi geospasial bola dunia 3D dan pemantauan data primer resmi dari 590 sumber ekonomi di seluruh dunia.
          </p>
        </div>

        <!-- 2 Kolom: Route Radar Kiri + 3D Dot Globe Kanan -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch reveal-on-scroll">
          
          <!-- Kartu Kiri: Route Radar Intelijen -->
          <div class="lg:col-span-5 rounded-[14px] bg-white border border-[#E5E7EB] shadow-[0_4px_20px_rgba(0,0,54,0.04)] p-7 flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between mb-4">
                <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#12805C]/10 text-[#12805C] border border-[#12805C]/20">
                  <span class="size-1.5 rounded-full bg-[#12805C] animate-pulse"></span>
                  AKTIF
                </span>
                <span class="text-xs text-[#5B6B84] font-mono">Pembaruan: Realtime</span>
              </div>

              <h3 class="text-xl font-semibold text-[#000036] tracking-tight mb-2">
                Route Radar Intelijen Pasar
              </h3>

              <p class="text-xs text-[#5B6B84] leading-relaxed mb-6">
                Pemantauan 590 sumber resmi dunia, indeks bursa saham, dan indikator ekonomi makro dalam format data terverifikasi tanpa manipulasi informasi.
              </p>
            </div>

            <div class="pt-6 border-t border-[#E5E7EB] flex items-center justify-between">
              <a href="/produk/market" class="inline-flex items-center justify-center rounded-[8px] bg-[#075AD2] text-white hover:bg-[#064cb3] text-xs font-medium px-4 py-2 transition-all">
                <span>Eksplorasi Data</span>
                <span class="ml-1 notranslate" translate="no">↗</span>
              </a>
              <span class="text-xs text-[#5B6B84] font-mono">Node 1 dari 4 Aktif</span>
            </div>
          </div>

          <!-- Kartu Kanan: Three.js 3D Dot Globe WebGL -->
          <div class="lg:col-span-7 rounded-[14px] bg-white border border-[#E5E7EB] shadow-[0_4px_20px_rgba(0,0,54,0.04)] p-7 flex flex-col justify-between min-h-[420px]">
            <div class="flex items-center justify-between mb-4">
              <div class="flex items-center gap-2">
                <svg class="size-4 text-[#075AD2] notranslate" translate="no" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                </svg>
                <span class="text-[13px] font-semibold text-[#000036]">World Intelligence Map</span>
              </div>
              <span class="text-[11px] px-2.5 py-0.5 rounded-[4px] bg-[#EAF1FF] text-[#075AD2] font-mono font-medium">
                590 Titik Sumber Resmi
              </span>
            </div>

            <div class="relative w-full flex items-center justify-center my-auto min-h-[320px]">
              <div class="globe-wrap relative size-[280px] sm:size-[320px] mx-auto flex items-center justify-center" id="globe-wrap">
                <canvas class="globe-canvas size-full rounded-full" id="globe-canvas" aria-label="Visualisasi bola dunia 3D interaktif"></canvas>
              </div>
            </div>
            <p class="globe-note hidden text-center text-[11px] text-[#5B6B84]" id="globe-note"></p>

            <div class="flex flex-wrap items-center gap-2 pt-4 border-t border-[#E5E7EB] text-[11px]">
              <span class="text-[#5B6B84] font-medium">Filter Data:</span>
              <button type="button" class="px-2.5 py-1 rounded-[6px] bg-[#EAF1FF] text-[#075AD2] font-mono font-medium">Semua (590)</button>
              <button type="button" class="px-2.5 py-1 rounded-[6px] bg-[#F2F4F8] text-[#5B6B84] hover:text-[#000036] font-mono">Bank Sentral</button>
              <button type="button" class="px-2.5 py-1 rounded-[6px] bg-[#F2F4F8] text-[#5B6B84] hover:text-[#000036] font-mono">Komoditas</button>
              <button type="button" class="px-2.5 py-1 rounded-[6px] bg-[#F2F4F8] text-[#5B6B84] hover:text-[#000036] font-mono">Kebencanaan</button>
            </div>
          </div>

        </div>

      </div>
    </section>

    <!-- ============================================================
         6. TATA KELOLA & KEPATUHAN (Tokenforge Unified Canvas)
         ============================================================ -->
    <section class="bg-[#F2F4F8] py-24 px-4 relative border-t border-[#E5E7EB]" id="kredibilitas">
      <div class="container-max max-w-6xl mx-auto">
        
        <div class="mb-14 max-w-2xl reveal-on-scroll">
          <span class="text-[11px] font-medium uppercase tracking-wider text-[#075AD2] block mb-1">
            Kepatuhan &amp; Legalitas
          </span>
          <h2 class="text-2xl sm:text-3xl md:text-4xl font-medium text-[#000036] tracking-tight">
            <span data-words>Infrastruktur Terpercaya untuk Indonesia</span>
          </h2>
          <p class="text-[#5B6B84] text-xs sm:text-sm mt-1.5 leading-relaxed">
            Beroperasi dengan komitmen penuh terhadap keterbukaan data, kepatuhan hukum Republik Indonesia, dan perlindungan privasi pengguna secara berkelanjutan.
          </p>
        </div>

        <!-- 3-Column Cards Grid -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 reveal-on-scroll">
          
          <!-- Card 1: Distribusi Resmi -->
          <div class="rounded-[12px] bg-white border border-[#E5E7EB] p-7 flex flex-col justify-between shadow-sm">
            <div>
              <span class="text-[10px] font-mono uppercase text-[#075AD2] font-semibold block mb-2">Konektivitas Resmi</span>
              <h3 class="text-base font-semibold text-[#000036] mb-2">6 Operator Seluler &amp; Bank Utama</h3>
              <p class="text-xs text-[#5B6B84] leading-relaxed">
                Integrasi langsung ke jalur distribusi pulsa seluruh operator seluler dan dukungan pembayaran QRIS serta transfer bank otomatis.
              </p>
            </div>
            <div class="pt-4 border-t border-[#E5E7EB] mt-6 flex items-center justify-between text-[11px] text-[#5B6B84] font-mono">
              <span>Jangkauan Nasional</span>
              <span class="text-[#12805C] font-semibold">100% Terhubung</span>
            </div>
          </div>

          <!-- Card 2: Integritas Data -->
          <div class="rounded-[12px] bg-white border border-[#E5E7EB] p-7 flex flex-col justify-between shadow-sm">
            <div>
              <span class="text-[10px] font-mono uppercase text-[#075AD2] font-semibold block mb-2">Integritas Data</span>
              <h3 class="text-base font-semibold text-[#000036] mb-2">Transparansi Data Nyata</h3>
              <p class="text-xs text-[#5B6B84] leading-relaxed mb-4">
                Seluruh harga produk grosir, kuotasi nilai tukar pasar, dan indeks saham bersumber langsung dari sistem aktif tanpa rekayasa angka.
              </p>
              <ul class="space-y-1.5 text-xs text-[#5B6B84]">
                <li class="flex items-center gap-2">
                  <span class="size-1.5 rounded-full bg-[#12805C]"></span>
                  <span>Harga grosir terbuka tanpa biaya tersembunyi</span>
                </li>
                <li class="flex items-center gap-2">
                  <span class="size-1.5 rounded-full bg-[#12805C]"></span>
                  <span>Jaminan saldo &amp; refund otomatis jika transaksi gagal</span>
                </li>
              </ul>
            </div>
            <div class="pt-4 border-t border-[#E5E7EB] mt-6">
              <a href="/syarat-ketentuan" class="text-xs font-semibold text-[#075AD2] hover:underline">
                <span>Pelajari Syarat &amp; Ketentuan ↗</span>
              </a>
            </div>
          </div>

          <!-- Card 3: Badan Hukum Resmi -->
          <div class="rounded-[12px] bg-white border border-[#E5E7EB] p-7 flex flex-col justify-between shadow-sm">
            <div>
              <span class="text-[10px] font-mono uppercase text-[#075AD2] font-semibold block mb-2">Badan Hukum</span>
              <h3 class="text-base font-semibold text-[#000036] mb-2">Entitas Perseroan Terbatas Resmi</h3>
              <p class="text-xs text-[#5B6B84] leading-relaxed mb-4">
                PT Unifras Digital Ekosistem beroperasi secara sah berdasarkan hukum Republik Indonesia dengan tata kelola perseroan yang akuntabel.
              </p>
              <div class="space-y-2 text-[11px] font-mono">
                <div class="rounded-[6px] border border-[#E5E7EB] bg-white p-2.5">
                  <span class="text-[9px] text-[#5B6B84] block">NAMA ENTITAS</span>
                  <span class="font-bold text-[#000036]">PT UNIFRAS DIGITAL EKOSISTEM</span>
                </div>
                <div class="rounded-[6px] border border-[#E5E7EB] bg-white p-2.5">
                  <span class="text-[9px] text-[#5B6B84] block">BIDANG USAHA</span>
                  <span class="font-bold text-[#000036]">Telekomunikasi &amp; Pemrograman</span>
                </div>
              </div>
            </div>
            <div class="pt-4 border-t border-[#E5E7EB] mt-6 flex justify-between items-center">
              <span class="text-[11px] text-[#5B6B84]">Republik Indonesia</span>
              <a href="/about" class="text-xs font-semibold text-[#075AD2] hover:underline">Profil Perusahaan ↗</a>
            </div>
          </div>

        </div>

      </div>
    </section>

    <!-- ============================================================
         7. FAQ ACCORDION (Minimalist White Cards on #F2F4F8)
         ============================================================ -->
    <section class="bg-[#F2F4F8] py-24 px-4 relative border-t border-[#E5E7EB]" id="faq">
      <div class="container-max max-w-3xl mx-auto">
        
        <div class="text-center mb-12 reveal-on-scroll">
          <h2 class="text-2xl sm:text-3xl font-medium text-[#000036] tracking-tight mb-2">
            <span data-words>Pertanyaan yang Sering Diajukan</span>
          </h2>
          <p class="text-[#5B6B84] text-xs sm:text-sm max-w-lg mx-auto">
            Semua yang perlu Anda ketahui mengenai operasional ekosistem, transaksi pulsa grosir, dan perlindungan privasi.
          </p>
        </div>

        <div class="flex flex-col gap-3 reveal-on-scroll">
          <!-- FAQ 1: Harga Grosir & Biaya Admin -->
          <details class="group rounded-[10px] bg-white border border-[#E5E7EB] p-5 transition-all duration-200 shadow-sm" open>
            <summary class="list-none flex items-center justify-between cursor-pointer gap-4 select-none">
              <h3 class="text-sm font-semibold text-[#000036]">Apakah harga pulsa dan paket data di UnifrasCell benar-benar tarif grosir tangan pertama, dan ada biaya admin tersembunyi?</h3>
              <div class="shrink-0 text-[#5B6B84] group-open:text-[#075AD2]">
                <span class="group-open:hidden text-base font-bold">+</span>
                <span class="hidden group-open:inline text-base font-bold">&minus;</span>
              </div>
            </summary>
            <div class="mt-3 pt-3 border-t border-[#E5E7EB] text-[#5B6B84] text-xs leading-relaxed">
              Harga yang tertera adalah tarif grosir tangan pertama langsung dari koneksi agregator resmi operator telekomunikasi (Tier-1 Telco). Tidak ada markup tersembunyi, tidak ada biaya admin tambahan saat checkout, dan tidak ada biaya pemeliharaan akun bulanan. Nominal yang Anda lihat pada katalog adalah nominal bersih yang Anda bayarkan, baik melalui QRIS maupun transfer virtual account perbankan nasional.
            </div>
          </details>

          <!-- FAQ 2: SLA Kecepatan Transaksi & Pending -->
          <details class="group rounded-[10px] bg-white border border-[#E5E7EB] p-5 transition-all duration-200 shadow-sm">
            <summary class="list-none flex items-center justify-between cursor-pointer gap-4 select-none">
              <h3 class="text-sm font-semibold text-[#000036]">Berapa lama waktu pengisian hingga pulsa atau kuota masuk, dan bagaimana jika statusnya tertunda (pending)?</h3>
              <div class="shrink-0 text-[#5B6B84] group-open:text-[#075AD2]">
                <span class="group-open:hidden text-base font-bold">+</span>
                <span class="hidden group-open:inline text-base font-bold">&minus;</span>
              </div>
            </summary>
            <div class="mt-3 pt-3 border-t border-[#E5E7EB] text-[#5B6B84] text-xs leading-relaxed">
              Rata-rata waktu pengisian sukses adalah 3 hingga 5 detik sejak pembayaran terverifikasi otomatis oleh gateway. Sistem kami memantau transmisi jaringan operator secara real-time. Apabila terjadi antrean transmisi di sisi server operator tujuan, sistem otomatis mengawal status transaksi hingga maksimal 60 detik sebelum otomatis memicu pengembalian dana penuh jika tidak ada respons positif dari operator.
            </div>
          </details>

          <!-- FAQ 3: Auto-Refund & Gagal Transaksi -->
          <details class="group rounded-[10px] bg-white border border-[#E5E7EB] p-5 transition-all duration-200 shadow-sm">
            <summary class="list-none flex items-center justify-between cursor-pointer gap-4 select-none">
              <h3 class="text-sm font-semibold text-[#000036]">Bagaimana sistem Auto-Refund bekerja jika nomor tujuan salah, nomor hangus, atau operator gangguan?</h3>
              <div class="shrink-0 text-[#5B6B84] group-open:text-[#075AD2]">
                <span class="group-open:hidden text-base font-bold">+</span>
                <span class="hidden group-open:inline text-base font-bold">&minus;</span>
              </div>
            </summary>
            <div class="mt-3 pt-3 border-t border-[#E5E7EB] text-[#5B6B84] text-xs leading-relaxed">
              Jika sistem mendeteksi kegagalan dari operator (seperti nomor tidak aktif, masa tenggang habis, atau server operator sedang pemeliharaan), saldo transaksi Anda dikembalikan otomatis 100% secara utuh ke akun Anda dalam hitungan detik. Anda tidak perlu mengajukan tiket bantuan manual, tidak ada potongan biaya administrasi sepeser pun, dan dana langsung siap digunakan kembali.
            </div>
          </details>

          <!-- FAQ 4: Akun Personal vs Keagenan / Konter -->
          <details class="group rounded-[10px] bg-white border border-[#E5E7EB] p-5 transition-all duration-200 shadow-sm">
            <summary class="list-none flex items-center justify-between cursor-pointer gap-4 select-none">
              <h3 class="text-sm font-semibold text-[#000036]">Apakah saya harus mendaftar sebagai agen atau melakukan deposit modal besar untuk mendapatkan harga grosir?</h3>
              <div class="shrink-0 text-[#5B6B84] group-open:text-[#075AD2]">
                <span class="group-open:hidden text-base font-bold">+</span>
                <span class="hidden group-open:inline text-base font-bold">&minus;</span>
              </div>
            </summary>
            <div class="mt-3 pt-3 border-t border-[#E5E7EB] text-[#5B6B84] text-xs leading-relaxed">
              Tidak perlu. Setiap akun terdaftar langsung mendapatkan akses katalog harga grosir yang sama tanpa kewajiban deposit ratusan ribu rupiah, tanpa syarat minimum transaksi bulanan, dan tanpa biaya registrasi keagenan. Akun dapat digunakan secara fleksibel untuk kebutuhan konsumsi pribadi yang lebih hemat maupun untuk dijual kembali dengan margin keuntungan bagi usaha konter Anda.
            </div>
          </details>

          <!-- FAQ 5: Kanal Pembayaran QRIS & Keamanan Otomatis -->
          <details class="group rounded-[10px] bg-white border border-[#E5E7EB] p-5 transition-all duration-200 shadow-sm">
            <summary class="list-none flex items-center justify-between cursor-pointer gap-4 select-none">
              <h3 class="text-sm font-semibold text-[#000036]">Metode pembayaran apa saja yang didukung, dan apakah QRIS bisa dipindai dari semua bank serta e-wallet?</h3>
              <div class="shrink-0 text-[#5B6B84] group-open:text-[#075AD2]">
                <span class="group-open:hidden text-base font-bold">+</span>
                <span class="hidden group-open:inline text-base font-bold">&minus;</span>
              </div>
            </summary>
            <div class="mt-3 pt-3 border-t border-[#E5E7EB] text-[#5B6B84] text-xs leading-relaxed">
              Kami mendukung QRIS Standar Nasional resmi yang dapat dipindai dari seluruh aplikasi mobile banking (BCA, Mandiri, BRI, BNI, Permata, dll.) serta seluruh dompet digital terkemuka (GoPay, OVO, DANA, ShopeePay, LinkAja). Tagihan nominal QRIS dibuat presisi per transaksi sehingga konfirmasi pembayaran diverifikasi secara otomatis 24 jam nonstop tanpa perlu mengunggah bukti transfer manual.
            </div>
          </details>

          <!-- FAQ 6: Integrasi API Bisnis & Legalitas -->
          <details class="group rounded-[10px] bg-white border border-[#E5E7EB] p-5 transition-all duration-200 shadow-sm">
            <summary class="list-none flex items-center justify-between cursor-pointer gap-4 select-none">
              <h3 class="text-sm font-semibold text-[#000036]">Apakah UNIFRAS menyediakan integrasi REST API bagi pemilik aplikasi kasir (POS) atau sistem pihak ketiga?</h3>
              <div class="shrink-0 text-[#5B6B84] group-open:text-[#075AD2]">
                <span class="group-open:hidden text-base font-bold">+</span>
                <span class="hidden group-open:inline text-base font-bold">&minus;</span>
              </div>
            </summary>
            <div class="mt-3 pt-3 border-t border-[#E5E7EB] text-[#5B6B84] text-xs leading-relaxed">
              Ya. Kami menyediakan dokumentasi REST API berstandar enterprise dengan webhook status instan, otentikasi HMAC SHA-256 yang aman, dan dashboard pemantauan API key. Jalur integrasi ini dirancang bagi pengembang perangkat lunak, penyedia aplikasi kasir (POS), dan pemilik usaha digital yang ingin mengintegrasikan jalur pasokan produk telekomunikasi UnifrasCell langsung ke dalam aplikasi mereka sendiri.
            </div>
          </details>
        </div>

      </div>
    </section>

    <!-- ============================================================
         8. FINAL CTA BANNER (Deep Midnight Navy #000036)
         ============================================================ -->
    <section class="py-20 px-4 bg-[#F2F4F8]" id="cta">
      <div class="container-max max-w-5xl mx-auto reveal-on-scroll">
        <div class="rounded-[16px] bg-[#000036] text-white p-12 sm:p-16 text-center shadow-2xl">
          <div class="max-w-2xl mx-auto">
            <h2 class="text-2xl sm:text-3xl md:text-4xl font-medium tracking-tight leading-tight mb-3">
              <span data-words>Mulai Transaksi Digital yang Cepat &amp; Transparan.</span>
            </h2>
            <p class="text-slate-300 text-xs sm:text-sm leading-relaxed mb-8">
              Nikmati kemudahan transaksi pulsa grosir, paket data nasional, dan token PLN dengan konfirmasi instan 24 jam nonstop tanpa biaya tersembunyi.
            </p>
            <div class="flex flex-wrap items-center justify-center gap-3.5">
              <a href="#hero" class="inline-flex items-center justify-center rounded-[8px] bg-white text-[#075AD2] hover:bg-slate-100 text-xs font-semibold px-5 py-2.5 shadow-md transition-all active:scale-[0.98]">
                <span>Buka UnifrasCell</span>
                <span class="ml-1 notranslate" translate="no">↗</span>
              </a>
              <a href="/register" class="inline-flex items-center justify-center rounded-[8px] bg-white/10 text-white border border-white/20 hover:bg-white/20 text-xs font-medium px-5 py-2.5 transition-all active:scale-[0.98]">
                <span>Buat Akun Gratis</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>

  </main>

  <!-- ============================================================
       9. MINIMALIST FOOTER (Deep Midnight Navy #000036)
       ============================================================ -->
  <footer class="border-t border-white/10 bg-[#000036] py-14 px-4 text-[#5B6B84] text-xs mt-auto">
    <div class="container-max max-w-6xl mx-auto flex flex-col gap-8">
      
      <div class="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        <div class="md:col-span-5">
          <div class="flex items-center gap-2.5 mb-3">
            <svg width="24" height="24" viewBox="0 0 32 32" fill="none" aria-hidden="true" class="shrink-0 notranslate" translate="no">
              <rect x="1.25" y="1.25" width="29.5" height="29.5" rx="8" stroke="#075AD2" stroke-width="1.5"/>
              <path d="M9 9v8.5A6.5 6.5 0 0 0 22 17.5V9" stroke="#075AD2" stroke-width="2.5" stroke-linecap="round"/>
              <circle cx="22" cy="9" r="2.4" fill="#FFBF00"/>
            </svg>
            <span class="font-bold tracking-[-0.03em] text-[17px] text-white notranslate" translate="no">UNIFRAS<span class="text-[#075AD2]">.</span></span>
          </div>
          <p class="text-slate-300 text-xs leading-relaxed max-w-sm mb-4">
            PT Unifras Digital Ekosistem — Membangun infrastruktur transaksi digital, perangkat lunak solusi bisnis, dan agregator data pasar finansial yang transparan dan terpercaya.
          </p>
          <span class="text-[11px] text-slate-400 font-mono">Entitas Badan Hukum Resmi Republik Indonesia</span>
        </div>

        <div class="md:col-span-3 flex flex-col gap-2">
          <span class="font-semibold uppercase text-[11px] tracking-wider text-white mb-1">Ekosistem Layanan</span>
          <a href="#hero" class="text-[#5B6B84] hover:text-white transition-colors">UnifrasCell (Pulsa &amp; PLN)</a>
          <a href="/produk/saas" class="text-[#5B6B84] hover:text-white transition-colors">UNIFRAS Bisnis (SaaS)</a>
          <a href="/produk/market" class="text-[#5B6B84] hover:text-white transition-colors">UNIFRAS Market (Saham &amp; Kurs)</a>
          <a href="/produk/berita" class="text-[#5B6B84] hover:text-white transition-colors">UNIFRAS News (Riset &amp; Jurnalisme)</a>
        </div>

        <div class="md:col-span-2 flex flex-col gap-2">
          <span class="font-semibold uppercase text-[11px] tracking-wider text-white mb-1">Perusahaan</span>
          <a href="/about" class="text-[#5B6B84] hover:text-white transition-colors">Tentang Kami</a>
          <a href="/contact" class="text-[#5B6B84] hover:text-white transition-colors">Kontak Resmi</a>
          <a href="#kredibilitas" class="text-[#5B6B84] hover:text-white transition-colors">Tata Kelola &amp; Kepatuhan</a>
          <a href="#faq" class="text-[#5B6B84] hover:text-white transition-colors">Pusat Bantuan</a>
        </div>

        <div class="md:col-span-2 flex flex-col gap-2">
          <span class="font-semibold uppercase text-[11px] tracking-wider text-white mb-1">Kepatuhan Hukum</span>
          <a href="/syarat-ketentuan" class="text-[#5B6B84] hover:text-white transition-colors">Syarat &amp; Ketentuan</a>
          <a href="/kebijakan-privasi" class="text-[#5B6B84] hover:text-white transition-colors">Kebijakan Privasi</a>
          <a href="/kebijakan-refund" class="text-[#5B6B84] hover:text-white transition-colors">Kebijakan Refund</a>
        </div>
      </div>

      <div class="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-[#5B6B84]">
        <p>© 2026 PT Unifras Digital Ekosistem. Seluruh hak cipta dilindungi undang-undang.</p>
        <div class="flex items-center gap-4 font-medium">
          <span>Jakarta, Indonesia</span>
          <span>•</span>
          <a href="#hero" class="hover:text-white">Kembali ke Atas <span class="notranslate" translate="no">↑</span></a>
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
console.log('Berhasil menulis public/index.html dengan Hero Photo Screenshot, Marquee Official SVGs, dan Tokenforge Section 1 Tabs!');
