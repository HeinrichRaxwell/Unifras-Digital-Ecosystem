/**
 * scripts/build-cinematic-bento.mjs
 *
 * UNIFRAS Landing Page Generator — Tokenforge Modern Architecture (Polished & Smooth):
 * 1. Palette: Deep Midnight Navy (#000036), Cobalt Blue (#075AD2), Canvas (#F2F4F8), Card Surface (#FFFFFF).
 * 2. Typography: Switzer 400 & 500, negative letter-spacing, sentence case, zero mixed-serif gimmicks.
 * 3. Hero: Caspar David Friedrich Wanderer with expansive 64px atmospheric fog blend into #F2F4F8 canvas.
 * 4. Pinned Scroll Showcase (Sticky-Scroll Lock):
 *    - Buttery smooth crossfade between panels (CSS opacity & scale transition, zero DOM jumping).
 *    - Left Stepper: Only active tab is an elevated white card, inactive tabs are calm & airy.
 *    - Right Card: Generous 440px canvas with soft elevation and real data.
 * 5. Boxes & Radii: 14px outer cards, 8px inputs/buttons, 6px chips — cohesive architectural geometry.
 * 6. Route Radar & 3D Globe: Crisp white card with Three.js dot globe.
 * 7. Governance & FAQ: Minimalist enterprise trust surfaces.
 * 8. Final CTA & Footer: Deep Midnight Navy (#000036).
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
<html class="scroll-smooth" lang="id">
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
      <nav id="navbar" aria-label="Navigasi utama" class="pointer-events-auto flex h-14 items-center justify-between rounded-full border border-[#E5E7EB] bg-white/95 px-6 backdrop-blur-xl shadow-[0_4px_20px_rgba(0,0,54,0.06)]">
        <!-- Logo Kiri -->
        <a href="/" class="group flex items-center gap-2.5 text-[#000036]" aria-label="UNIFRAS — Beranda">
          <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true" class="shrink-0 notranslate" translate="no">
            <rect x="1.25" y="1.25" width="29.5" height="29.5" rx="8" stroke="#075AD2" stroke-width="1.5"/>
            <path d="M9 9v8.5A6.5 6.5 0 0 0 22 17.5V9" stroke="#075AD2" stroke-width="2.5" stroke-linecap="round"/>
            <circle cx="22" cy="9" r="2.4" fill="#FFBF00"/>
          </svg>
          <span class="font-semibold tracking-[-0.03em] text-[18px] text-[#000036] notranslate" translate="no">UNIFRAS<span class="text-[#075AD2]">.</span></span>
        </a>

        <!-- Desktop Menu Tengah -->
        <ul class="hidden md:flex items-center gap-1 text-[13px] font-medium text-[#5B6B84]">
          <li><a class="nav-link rounded-full px-3.5 py-1.5 transition-colors hover:text-[#000036] hover:bg-[#F2F4F8]" href="#hero">Beranda</a></li>
          <li><a class="nav-link rounded-full px-3.5 py-1.5 transition-colors hover:text-[#000036] hover:bg-[#F2F4F8]" href="#ekosistem">Ekosistem</a></li>
          <li><a class="nav-link rounded-full px-3.5 py-1.5 transition-colors hover:text-[#000036] hover:bg-[#F2F4F8]" href="#radar">Data Pasar</a></li>
          <li><a class="nav-link rounded-full px-3.5 py-1.5 transition-colors hover:text-[#000036] hover:bg-[#F2F4F8]" href="/about">Tentang Kami</a></li>
          <li><a class="nav-link rounded-full px-3.5 py-1.5 transition-colors hover:text-[#000036] hover:bg-[#F2F4F8]" href="#faq">Bantuan</a></li>
          <li><a class="nav-link rounded-full px-3.5 py-1.5 transition-colors hover:text-[#000036] hover:bg-[#F2F4F8]" href="/contact">Kontak</a></li>
        </ul>

        <!-- Action Buttons Kanan: Masuk & Daftar -->
        <div class="hidden sm:flex items-center gap-2">
          <a class="text-[13px] font-medium text-[#000036] hover:text-[#075AD2] transition-colors px-3.5 py-1.5" href="/login">Masuk</a>
          <a class="inline-flex items-center justify-center rounded-[8px] bg-[#075AD2] text-white hover:bg-[#064cb3] text-[13px] font-medium px-4 py-2 shadow-sm transition-all duration-200 active:scale-[0.98]" href="/register">Daftar</a>
        </div>
      </nav>
    </div>
  </header>

  <main class="flex-1">

    <!-- ============================================================
         2. HERO SECTION — Caspar David Friedrich Wanderer Atmosphere
            Seamless multi-layered fog blend dissolving painting into #F2F4F8.
         ============================================================ -->
    <section class="hero-cinematic-bg relative min-h-[92vh] sm:min-h-[96vh] flex flex-col justify-between pt-28 sm:pt-32 pb-24 px-4 overflow-hidden" id="hero">
      
      <!-- Upper Stage -->
      <div class="container-max max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-start relative z-10 my-auto">
        
        <!-- Kolom Kiri: Headline & Call-to-Action -->
        <div class="lg:col-span-7 xl:col-span-8 pt-4 sm:pt-6 text-left">
          <h1 class="text-4xl sm:text-5xl lg:text-6xl font-medium text-white tracking-tight leading-[1.12] mb-6 drop-shadow-md">
            Satu Ekosistem<br>
            Transaksi Digital dan Pasar.
          </h1>

          <p class="text-slate-100 text-base sm:text-lg max-w-lg leading-relaxed mb-8 font-normal drop-shadow">
            Pusat transaksi pulsa, kuota data, dan PLN harga grosir tercepat, terintegrasi langsung dengan instrumen intelijen pasar dan solusi bisnis digital.
          </p>

          <div class="flex flex-wrap items-center gap-3">
            <a href="#cell-widget" class="inline-flex items-center justify-center rounded-[8px] bg-[#075AD2] text-white hover:bg-[#064cb3] text-sm font-medium px-5 py-2.5 shadow-md transition-all active:scale-[0.98]">
              <span>Mulai Transaksi</span>
              <span class="ml-1.5 notranslate" translate="no">↗</span>
            </a>
            <a href="#ekosistem" class="inline-flex items-center justify-center rounded-[8px] bg-white/10 text-white border border-white/20 hover:bg-white/20 text-sm font-medium px-5 py-2.5 transition-all active:scale-[0.98]">
              <span>Jelajahi Ekosistem</span>
            </a>
          </div>
        </div>

        <!-- Kolom Kanan: Tokenforge Crisp White Card (UnifrasCell Gateway) -->
        <div class="lg:col-span-5 xl:col-span-4 w-full flex justify-end pt-2 lg:pt-0" id="cell-widget">
          <div class="rounded-[14px] bg-white text-[#000036] border border-[#E5E7EB] shadow-[0_24px_64px_-12px_rgba(0,0,54,0.18)] p-6 max-w-[360px] w-full ml-auto">
            
            <div class="flex items-center justify-between border-b border-[#E5E7EB] pb-3.5 mb-4">
              <div class="flex items-center gap-2.5">
                <span class="flex size-7 items-center justify-center rounded-[6px] bg-[#EAF1FF] text-[#075AD2]">
                  <svg class="size-4 notranslate" translate="no" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M13 2L3 14h8l-1 8 10-12h-8l1-8z"/>
                  </svg>
                </span>
                <div>
                  <h2 class="text-xs font-semibold text-[#000036]">UnifrasCell Gateway</h2>
                  <p class="text-[10px] text-[#5B6B84]">Pulsa &amp; Data 24 Jam Nonstop</p>
                </div>
              </div>
              <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-[#12805C]/10 text-[#12805C] border border-[#12805C]/20">
                <span class="size-1.5 rounded-full bg-[#12805C] animate-pulse"></span>
                ONLINE
              </span>
            </div>

            <form id="hero-quick-form" class="flex flex-col gap-3.5" onsubmit="event.preventDefault();">
              <div>
                <div class="flex items-center justify-between mb-1.5">
                  <label for="cell-phone" class="text-[10px] font-medium text-[#5B6B84] uppercase tracking-wider">Nomor Handphone</label>
                  <span id="cell-operator-badge" class="text-[10px] font-medium text-[#075AD2] px-2 py-0.5 rounded bg-[#EAF1FF]">Otomatis Deteksi</span>
                </div>
                <div class="relative">
                  <input
                    type="tel"
                    id="cell-phone"
                    name="phone"
                    placeholder="Contoh: 081234567890"
                    class="w-full rounded-[8px] border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs font-mono text-[#000036] placeholder:text-slate-400 focus:border-[#075AD2] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#075AD2]/15 transition-all"
                    autocomplete="tel"
                    maxlength="14"
                  />
                  <svg class="absolute right-3.5 top-3 size-4 text-[#5B6B84] notranslate" translate="no" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <circle cx="8" cy="8" r="1" fill="currentColor" />
                    <circle cx="12" cy="8" r="1" fill="currentColor" />
                    <circle cx="16" cy="8" r="1" fill="currentColor" />
                    <circle cx="8" cy="12" r="1" fill="currentColor" />
                    <circle cx="12" cy="12" r="1" fill="currentColor" />
                    <circle cx="16" cy="12" r="1" fill="currentColor" />
                    <circle cx="8" cy="16" r="1" fill="currentColor" />
                    <circle cx="12" cy="16" r="1" fill="currentColor" />
                    <circle cx="16" cy="16" r="1" fill="currentColor" />
                  </svg>
                </div>
              </div>

              <div>
                <label for="cell-product" class="text-[10px] font-medium text-[#5B6B84] uppercase tracking-wider block mb-1.5">Pilih Nominal / Paket</label>
                <select
                  id="cell-product"
                  name="product"
                  class="w-full rounded-[8px] border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5 text-xs text-[#000036] focus:border-[#075AD2] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#075AD2]/15 transition-all cursor-pointer"
                >
                  <option value="">Masukkan nomor untuk memuat produk...</option>
                </select>
              </div>

              <div class="grid grid-cols-4 gap-1.5 pt-0.5">
                <button type="button" class="chip-nominal rounded-[6px] border border-[#E5E7EB] bg-[#F8FAFC] py-1.5 text-[11px] font-medium text-[#000036] hover:bg-[#EAF1FF] hover:border-[#075AD2]/40 hover:text-[#075AD2] transition-all text-center active:scale-[0.96]" data-nominal="5000">5k</button>
                <button type="button" class="chip-nominal rounded-[6px] border border-[#E5E7EB] bg-[#F8FAFC] py-1.5 text-[11px] font-medium text-[#000036] hover:bg-[#EAF1FF] hover:border-[#075AD2]/40 hover:text-[#075AD2] transition-all text-center active:scale-[0.96]" data-nominal="10000">10k</button>
                <button type="button" class="chip-nominal rounded-[6px] border border-[#E5E7EB] bg-[#F8FAFC] py-1.5 text-[11px] font-medium text-[#000036] hover:bg-[#EAF1FF] hover:border-[#075AD2]/40 hover:text-[#075AD2] transition-all text-center active:scale-[0.96]" data-nominal="25000">25k</button>
                <button type="button" class="chip-nominal rounded-[6px] border border-[#E5E7EB] bg-[#F8FAFC] py-1.5 text-[11px] font-medium text-[#000036] hover:bg-[#EAF1FF] hover:border-[#075AD2]/40 hover:text-[#075AD2] transition-all text-center active:scale-[0.96]" data-nominal="50000">50k</button>
              </div>

              <div class="rounded-[8px] border border-[#E5E7EB] bg-[#F8FAFC] p-3 flex items-center justify-between">
                <div>
                  <span class="text-[9px] uppercase font-medium text-[#5B6B84] block">Total Pembayaran</span>
                  <span class="text-[10px] text-[#12805C] font-medium">Harga Grosir Resmi</span>
                </div>
                <div class="text-right">
                  <span id="cell-live-price" class="text-base font-bold font-mono text-[#000036] tracking-tight tabular-nums notranslate" translate="no">Rp —</span>
                </div>
              </div>

              <button
                type="submit"
                id="cell-submit-btn"
                class="inline-flex items-center justify-center rounded-[8px] bg-[#075AD2] hover:bg-[#064cb3] text-white w-full py-2.5 text-xs font-medium shadow-sm transition-all active:scale-[0.98]"
              >
                <span>Lanjutkan Transaksi</span>
                <span class="ml-1 notranslate" translate="no">↗</span>
              </button>
            </form>

          </div>
        </div>

      </div>

      <!-- Lower Stage: Live Realtime Ticker USD/IDR & IHSG -->
      <div class="container-max max-w-6xl mx-auto w-full flex items-center justify-start mt-6 relative z-10">
        <div class="rounded-[10px] bg-white/95 text-[#000036] border border-[#E5E7EB] shadow-[0_8px_24px_rgba(0,0,54,0.08)] px-5 py-3 flex items-center gap-5">
          
          <div class="flex items-center gap-3">
            <span class="flex size-7 items-center justify-center rounded-[6px] bg-[#EAF1FF] text-[#075AD2]">
              <svg class="size-3.5 notranslate" translate="no" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75">
                <path d="M3 3v18h18" stroke-linecap="round"/>
                <path d="M19 8l-6 6-4-4-5 5" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </span>
            <div>
              <div class="flex items-center gap-1.5">
                <span class="text-xs font-semibold text-[#000036] tracking-tight">Pasar &amp; Valas Realtime</span>
                <span class="size-1.5 rounded-full bg-[#12805C] animate-pulse"></span>
              </div>
              <p id="market-live-time" class="text-[9px] text-[#5B6B84] font-mono">Sinkronisasi Live</p>
            </div>
          </div>

          <!-- Live USD/IDR Data Box -->
          <div data-quote="usdidr" class="text-right pl-4 border-l border-[#E5E7EB]">
            <span class="text-[9px] text-[#5B6B84] font-mono block notranslate" translate="no">USD / IDR</span>
            <span data-price id="valas-usd-price" class="text-xs font-bold font-mono text-[#000036] tabular-nums notranslate" translate="no">Memuat...</span>
            <span data-change id="valas-usd-change" class="text-[9px] font-mono text-[#5B6B84] block notranslate" translate="no">—</span>
          </div>

          <!-- Live IHSG Data Box -->
          <div data-quote="ihsg" class="text-right pl-4 border-l border-[#E5E7EB]">
            <span class="text-[9px] text-[#5B6B84] font-mono block notranslate" translate="no">IHSG (IDX)</span>
            <span data-price id="ihsg-idx-price" class="text-xs font-bold font-mono text-[#12805C] tabular-nums notranslate" translate="no">Memuat...</span>
            <span data-change id="ihsg-idx-change" class="text-[9px] font-mono text-[#12805C] block notranslate" translate="no">—</span>
          </div>

        </div>
      </div>

      <!-- Transisi Kabut Lembut: Expansive Atmospheric Fog Blend ke Canvas #F2F4F8 -->
      <div class="pointer-events-none absolute bottom-0 inset-x-0 h-64 hero-fog-blend z-0"></div>

    </section>

    <!-- ============================================================
         3. EKOSISTEM UTAMA — Pinned Scroll Showcase (Sticky-Scroll Lock)
            Section mengunci (pin) saat discroll, menampilkan 3 pilar ekosistem
            bergantian dengan transisi cross-fade lembut, lalu membuka scroll ke bawah!
         ============================================================ -->
    <section id="ekosistem" class="scroll-showcase-container relative bg-[#F2F4F8] text-[#000036] py-12">
      
      <!-- Sticky Container yang terkunci di tengah layar saat di-scroll -->
      <div class="sticky top-20 sm:top-24 max-w-6xl mx-auto px-4 sm:px-6 h-[calc(100vh-6rem)] max-h-[780px] flex flex-col justify-between" id="pinned-showcase">
        
        <!-- Section Header (Generous Room, Clean Typography) -->
        <div class="mb-8 pt-2">
          <span class="inline-flex items-center gap-1 text-[11px] font-medium uppercase tracking-wider text-[#075AD2] mb-1.5">
            Arsitektur Terintegrasi
          </span>
          <h2 class="text-2xl sm:text-3xl md:text-4xl font-medium text-[#000036] tracking-tight">
            Solusi Ekosistem Digital UNIFRAS
          </h2>
          <p class="text-[#5B6B84] text-xs sm:text-sm max-w-2xl mt-1.5 leading-relaxed">
            Jelajahi tiga pilar utama teknologi yang saling terhubung untuk efisiensi transaksi harian, likuiditas operasional, dan kepastian data pasar.
          </p>
        </div>

        <!-- 2-Column Showcase Area -->
        <div class="flex-1 flex flex-col md:flex-row gap-8 items-center min-h-0 pb-6">
          
          <!-- Left Column: Interactive Stepper Tabs (Sleek Indicator Bar) -->
          <div class="w-full md:w-5/12 flex flex-col gap-3 justify-center">
            
            <!-- Step Tab 1: UnifrasCell Gateway -->
            <div class="tf-step-tab is-active cursor-pointer rounded-[10px] p-4 bg-white border border-[#E5E7EB] shadow-sm transition-all duration-300 flex items-stretch gap-3.5" data-step="0">
              <div class="tf-step-bar tf-step-bar-active w-1 min-w-[4px] shrink-0 rounded-full transition-all duration-300"></div>
              <div class="flex-1 min-w-0">
                <div class="flex items-center justify-between mb-1">
                  <h3 class="text-sm font-semibold text-[#000036] tracking-tight">UnifrasCell Gateway</h3>
                  <span class="text-[10px] font-medium px-2 py-0.5 rounded bg-[#12805C]/10 text-[#12805C]">Aktif &amp; Siap</span>
                </div>
                <p class="text-xs text-[#5B6B84] leading-relaxed">
                  Distribusi pulsa, kuota data 6 operator nasional, dan token PLN prabayar dengan harga grosir resmi langsung dari sistem inti.
                </p>
              </div>
            </div>

            <!-- Step Tab 2: UNIFRAS Market -->
            <div class="tf-step-tab cursor-pointer rounded-[10px] p-4 bg-transparent border border-transparent hover:bg-white/60 transition-all duration-300 flex items-stretch gap-3.5" data-step="1">
              <div class="tf-step-bar tf-step-bar-idle w-1 min-w-[4px] shrink-0 rounded-full transition-all duration-300"></div>
              <div class="flex-1 min-w-0">
                <div class="flex items-center justify-between mb-1">
                  <h3 class="text-sm font-semibold text-[#5B6B84] tracking-tight">UNIFRAS Market</h3>
                  <span class="text-[10px] font-medium px-2 py-0.5 rounded bg-[#EAF1FF] text-[#075AD2]">Kuotasi Realtime</span>
                </div>
                <p class="text-xs text-[#5B6B84] leading-relaxed">
                  Pemantauan nilai tukar Rupiah Bank Indonesia dan Indeks Harga Saham Gabungan (IHSG) bersumber langsung tanpa manipulasi data.
                </p>
              </div>
            </div>

            <!-- Step Tab 3: UNIFRAS Bisnis (SaaS) -->
            <div class="tf-step-tab cursor-pointer rounded-[10px] p-4 bg-transparent border border-transparent hover:bg-white/60 transition-all duration-300 flex items-stretch gap-3.5" data-step="2">
              <div class="tf-step-bar tf-step-bar-idle w-1 min-w-[4px] shrink-0 rounded-full transition-all duration-300"></div>
              <div class="flex-1 min-w-0">
                <div class="flex items-center justify-between mb-1">
                  <h3 class="text-sm font-semibold text-[#5B6B84] tracking-tight">UNIFRAS Bisnis (SaaS)</h3>
                  <span class="text-[10px] font-medium px-2 py-0.5 rounded bg-amber-500/10 text-amber-700">Tahap Pembangunan</span>
                </div>
                <p class="text-xs text-[#5B6B84] leading-relaxed">
                  Perangkat lunak berlangganan untuk manajemen usaha mikro dan UMKM, otomatisasi pembukuan kas harian, dan rekonsiliasi transfer bank.
                </p>
              </div>
            </div>

            <!-- Scroll Guidance Hint -->
            <div class="text-[11px] text-[#5B6B84] font-medium flex items-center gap-1.5 pt-1.5 pl-1">
              <span>Scroll perlahan untuk beralih pilar</span>
              <span>↓</span>
            </div>

          </div>

          <!-- Right Column: Crisp White Card Panel Display (Smooth CSS Crossfade) -->
          <div class="w-full md:w-7/12 h-full flex items-center">
            <div class="w-full rounded-[14px] bg-white border border-[#E5E7EB] shadow-[0_12px_40px_-8px_rgba(0,0,54,0.08)] p-7 sm:p-8 relative min-h-[440px] flex flex-col justify-between overflow-hidden">
              
              <!-- Panel 1: UnifrasCell Live Wholesale Terminal -->
              <div class="tf-showcase-panel is-active flex flex-col justify-between h-full gap-4" id="panel-step-0">
                <div>
                  <div class="flex items-center justify-between border-b border-[#E5E7EB] pb-3.5 mb-3.5">
                    <div>
                      <span class="text-[10px] font-mono uppercase text-[#5B6B84] block mb-0.5">Katalog Layanan Aktif</span>
                      <h4 class="text-base font-semibold text-[#000036]">Matriks Harga Grosir Resmi</h4>
                    </div>
                    <span class="text-xs font-mono text-[#12805C] bg-[#12805C]/10 px-2.5 py-1 rounded-[4px] font-medium">Bebas Biaya Admin</span>
                  </div>

                  <div class="divide-y divide-[#E5E7EB] text-xs font-mono">
                    <div class="py-3 flex items-center justify-between">
                      <div class="flex items-center gap-2.5">
                        <span class="size-2 rounded-full bg-red-500"></span>
                        <span class="font-medium text-[#000036]">Telkomsel 25.000</span>
                      </div>
                      <div class="text-right">
                        <span class="text-[#000036] font-bold">Rp 25.170</span>
                        <span class="text-[#12805C] text-[11px] ml-2 font-sans font-medium">(Hemat Rp 1.830)</span>
                      </div>
                    </div>
                    <div class="py-3 flex items-center justify-between">
                      <div class="flex items-center gap-2.5">
                        <span class="size-2 rounded-full bg-amber-400"></span>
                        <span class="font-medium text-[#000036]">Indosat 50.000</span>
                      </div>
                      <div class="text-right">
                        <span class="text-[#000036] font-bold">Rp 49.900</span>
                        <span class="text-[#12805C] text-[11px] ml-2 font-sans font-medium">(Hemat Rp 2.100)</span>
                      </div>
                    </div>
                    <div class="py-3 flex items-center justify-between">
                      <div class="flex items-center gap-2.5">
                        <span class="size-2 rounded-full bg-sky-500"></span>
                        <span class="font-medium text-[#000036]">Token PLN 100.000</span>
                      </div>
                      <div class="text-right">
                        <span class="text-[#000036] font-bold">Rp 100.000</span>
                        <span class="text-[#075AD2] text-[11px] ml-2 font-sans font-medium">(Bebas Biaya Admin)</span>
                      </div>
                    </div>
                    <div class="py-3 flex items-center justify-between">
                      <div class="flex items-center gap-2.5">
                        <span class="size-2 rounded-full bg-blue-600"></span>
                        <span class="font-medium text-[#000036]">XL Axiata 10.000</span>
                      </div>
                      <div class="text-right">
                        <span class="text-[#000036] font-bold">Rp 10.350</span>
                        <span class="text-[#12805C] text-[11px] ml-2 font-sans font-medium">(Hemat Rp 1.650)</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="pt-4 border-t border-[#E5E7EB] flex items-center justify-between">
                  <span class="text-[11px] text-[#5B6B84]">Jalur: QRIS Dinamis &amp; Transfer Bank Otomatis</span>
                  <a href="#hero" onclick="document.getElementById('cell-phone').focus();" class="inline-flex items-center rounded-[6px] bg-[#075AD2] text-white hover:bg-[#064cb3] text-xs font-medium px-3.5 py-1.5 transition-colors">
                    <span>Beli di Atas ↑</span>
                  </a>
                </div>
              </div>

              <!-- Panel 2: UNIFRAS Market Live Terminal -->
              <div class="tf-showcase-panel is-inactive flex flex-col justify-between h-full gap-4" id="panel-step-1">
                <div>
                  <div class="flex items-center justify-between border-b border-[#E5E7EB] pb-3.5 mb-3.5">
                    <div>
                      <span class="text-[10px] font-mono uppercase text-[#5B6B84] block mb-0.5">Kuotasi Bursa Terverifikasi</span>
                      <h4 class="text-base font-semibold text-[#000036]">Indikator Finansial Terbuka</h4>
                    </div>
                    <span class="text-xs font-mono text-[#075AD2] bg-[#EAF1FF] px-2.5 py-1 rounded-[4px] font-medium">Bursa Efek Indonesia</span>
                  </div>

                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3.5">
                    <div data-quote="usdidr" class="rounded-[8px] border border-[#E5E7EB] bg-[#F8FAFC] p-3.5">
                      <span class="text-[10px] font-mono uppercase text-[#5B6B84] block">USD / IDR (Kurs Valas)</span>
                      <span data-price class="text-lg font-bold font-mono text-[#000036] block mt-1 tabular-nums">Memuat...</span>
                      <span data-change class="text-[10px] font-mono text-[#5B6B84] block">—</span>
                    </div>

                    <div data-quote="ihsg" class="rounded-[8px] border border-[#E5E7EB] bg-[#F8FAFC] p-3.5">
                      <span class="text-[10px] font-mono uppercase text-[#5B6B84] block">IHSG (Indeks Bursa)</span>
                      <span data-price class="text-lg font-bold font-mono text-[#12805C] block mt-1 tabular-nums">Memuat...</span>
                      <span data-change class="text-[10px] font-mono text-[#12805C] block">—</span>
                    </div>
                  </div>

                  <div class="rounded-[8px] border border-[#E5E7EB] bg-[#F8FAFC] p-3 text-[11px] text-[#5B6B84] space-y-1 font-mono">
                    <div class="flex justify-between">
                      <span>Jadwal Perdagangan:</span>
                      <span class="text-[#000036] font-semibold">Senin – Jumat • 09.00 – 16.00 WIB</span>
                    </div>
                    <div class="flex justify-between">
                      <span>Sumber Rujukan:</span>
                      <span class="text-[#075AD2] font-semibold">Yahoo Finance API v8</span>
                    </div>
                  </div>
                </div>

                <div class="pt-4 border-t border-[#E5E7EB] flex items-center justify-between">
                  <span class="text-[11px] text-[#5B6B84]">Data pasar tanpa manipulasi angka</span>
                  <a href="/produk/market" class="text-xs font-semibold text-[#075AD2] hover:underline">
                    <span>Pantau Saham ↗</span>
                  </a>
                </div>
              </div>

              <!-- Panel 3: UNIFRAS Bisnis SaaS Tiers -->
              <div class="tf-showcase-panel is-inactive flex flex-col justify-between h-full gap-4" id="panel-step-2">
                <div>
                  <div class="flex items-center justify-between border-b border-[#E5E7EB] pb-3.5 mb-3.5">
                    <div>
                      <span class="text-[10px] font-mono uppercase text-[#5B6B84] block mb-0.5">Spesifikasi Arsitektur Vault</span>
                      <h4 class="text-base font-semibold text-[#000036]">Paket Berlangganan SaaS UMKM</h4>
                    </div>
                    <span class="text-xs font-mono text-amber-700 bg-amber-500/10 px-2.5 py-1 rounded-[4px] font-medium">Tahap Rancang Bangun</span>
                  </div>

                  <div class="space-y-2.5 text-xs font-mono">
                    <div class="rounded-[8px] border border-[#E5E7EB] bg-[#F8FAFC] p-3 flex items-center justify-between">
                      <div>
                        <span class="text-xs font-semibold text-[#000036] block">Free Tier</span>
                        <span class="text-[10px] text-[#5B6B84]">Maksimal 50 transaksi per bulan</span>
                      </div>
                      <span class="text-xs font-bold text-[#000036]">Rp 0</span>
                    </div>
                    <div class="rounded-[8px] border border-[#075AD2]/30 bg-[#EAF1FF]/50 p-3 flex items-center justify-between">
                      <div>
                        <span class="text-xs font-semibold text-[#075AD2] block">Starter Tier</span>
                        <span class="text-[10px] text-[#5B6B84]">500 transaksi &amp; mutasi otomatis</span>
                      </div>
                      <span class="text-xs font-bold text-[#075AD2]">Rp 49.000/bln</span>
                    </div>
                    <div class="rounded-[8px] border border-[#E5E7EB] bg-[#F8FAFC] p-3 flex items-center justify-between">
                      <div>
                        <span class="text-xs font-semibold text-[#000036] block">Pro Tier</span>
                        <span class="text-[10px] text-[#5B6B84]">Akses tanpa batas &amp; notifikasi WA</span>
                      </div>
                      <span class="text-xs font-bold text-[#000036]">Rp 149.000/bln</span>
                    </div>
                  </div>
                </div>

                <div class="pt-4 border-t border-[#E5E7EB] flex items-center justify-between">
                  <span class="text-[11px] text-[#5B6B84]">Target peluncuran operasional: 2027</span>
                  <a href="/produk/saas" class="text-xs font-semibold text-[#075AD2] hover:underline">
                    <span>Pelajari Spesifikasi ↗</span>
                  </a>
                </div>
              </div>

            </div>
          </div>

        </div>

      </div>
    </section>

    <!-- ============================================================
         4. ROUTE RADAR & 3D DOT GLOBE (Tokenforge Light Surface)
         ============================================================ -->
    <section class="bg-[#F2F4F8] py-24 px-4 relative border-t border-[#E5E7EB]" id="radar">
      <div class="container-max max-w-6xl mx-auto">
        
        <div class="mb-12">
          <span class="text-[11px] font-medium uppercase tracking-wider text-[#075AD2] block mb-1">
            Data Intelijen Pasar
          </span>
          <h2 class="text-2xl sm:text-3xl md:text-4xl font-medium text-[#000036] tracking-tight">
            Route Radar dan Jaringan Global
          </h2>
          <p class="text-[#5B6B84] text-xs sm:text-sm max-w-xl mt-1.5 leading-relaxed">
            Visualisasi geospasial bola dunia 3D dan pemantauan data primer resmi dari 590 sumber ekonomi di seluruh dunia.
          </p>
        </div>

        <!-- 2 Kolom: Route Radar Kiri + 3D Dot Globe Kanan -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          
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
         5. TATA KELOLA & KEPATUHAN (Crisp White Surface)
         ============================================================ -->
    <section class="bg-white py-24 px-4 relative border-t border-[#E5E7EB]" id="kredibilitas">
      <div class="container-max max-w-6xl mx-auto">
        
        <div class="mb-14 max-w-2xl">
          <span class="text-[11px] font-medium uppercase tracking-wider text-[#075AD2] block mb-1">
            Kepatuhan &amp; Legalitas
          </span>
          <h2 class="text-2xl sm:text-3xl md:text-4xl font-medium text-[#000036] tracking-tight">
            Infrastruktur Terpercaya untuk Indonesia
          </h2>
          <p class="text-[#5B6B84] text-xs sm:text-sm mt-1.5 leading-relaxed">
            Beroperasi dengan komitmen penuh terhadap keterbukaan data, kepatuhan hukum Republik Indonesia, dan perlindungan privasi pengguna secara berkelanjutan.
          </p>
        </div>

        <!-- 3-Column Cards Grid -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          <!-- Card 1: Distribusi Resmi -->
          <div class="rounded-[12px] bg-[#F8FAFC] border border-[#E5E7EB] p-7 flex flex-col justify-between shadow-sm">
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
          <div class="rounded-[12px] bg-[#F8FAFC] border border-[#E5E7EB] p-7 flex flex-col justify-between shadow-sm">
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
          <div class="rounded-[12px] bg-[#F8FAFC] border border-[#E5E7EB] p-7 flex flex-col justify-between shadow-sm">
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
         6. FAQ ACCORDION (Minimalist White Cards on #F2F4F8)
         ============================================================ -->
    <section class="bg-[#F2F4F8] py-24 px-4 relative border-t border-[#E5E7EB]" id="faq">
      <div class="container-max max-w-3xl mx-auto">
        
        <div class="text-center mb-12">
          <h2 class="text-2xl sm:text-3xl font-medium text-[#000036] tracking-tight mb-2">
            Pertanyaan yang Sering Diajukan
          </h2>
          <p class="text-[#5B6B84] text-xs sm:text-sm max-w-lg mx-auto">
            Semua yang perlu Anda ketahui mengenai operasional ekosistem, transaksi pulsa grosir, dan perlindungan privasi.
          </p>
        </div>

        <div class="flex flex-col gap-3">
          <!-- FAQ 1 -->
          <details class="group rounded-[10px] bg-white border border-[#E5E7EB] p-5 transition-all duration-200 shadow-sm">
            <summary class="list-none flex items-center justify-between cursor-pointer gap-4 select-none">
              <h3 class="text-sm font-semibold text-[#000036]">Apa itu PT Unifras Digital Ekosistem?</h3>
              <div class="shrink-0 text-[#5B6B84] group-open:text-[#075AD2]">
                <span class="group-open:hidden text-base font-bold">+</span>
                <span class="hidden group-open:inline text-base font-bold">—</span>
              </div>
            </summary>
            <div class="mt-3 pt-3 border-t border-[#E5E7EB] text-[#5B6B84] text-xs leading-relaxed">
              PT Unifras Digital Ekosistem adalah entitas teknologi digital Indonesia yang menyatukan infrastruktur transaksi produk telekomunikasi (UnifrasCell), perangkat lunak manajemen operasional usaha (SaaS), dan kanal informasi pasar finansial dalam satu ekosistem terpadu.
            </div>
          </details>

          <!-- FAQ 2 (Default Open) -->
          <details class="group rounded-[10px] bg-white border border-[#E5E7EB] p-5 transition-all duration-200 shadow-sm" open>
            <summary class="list-none flex items-center justify-between cursor-pointer gap-4 select-none">
              <h3 class="text-sm font-semibold text-[#000036]">Bagaimana cara membeli pulsa atau token listrik di UnifrasCell?</h3>
              <div class="shrink-0 text-[#5B6B84] group-open:text-[#075AD2]">
                <span class="group-open:hidden text-base font-bold">+</span>
                <span class="hidden group-open:inline text-base font-bold">—</span>
              </div>
            </summary>
            <div class="mt-3 pt-3 border-t border-[#E5E7EB] text-[#5B6B84] text-xs leading-relaxed">
              Cukup masukkan nomor ponsel pada formulir UnifrasCell di beranda. Sistem akan otomatis mendeteksi operator Anda, menampilkan pilihan nominal beserta harga grosir terkini, dan menyediakan opsi pembayaran instan menggunakan QRIS maupun transfer bank dengan konfirmasi instan detik ini juga.
            </div>
          </details>

          <!-- FAQ 3 -->
          <details class="group rounded-[10px] bg-white border border-[#E5E7EB] p-5 transition-all duration-200 shadow-sm">
            <summary class="list-none flex items-center justify-between cursor-pointer gap-4 select-none">
              <h3 class="text-sm font-semibold text-[#000036]">Bagaimana jika transaksi pulsa saya gagal atau mengalami kendala?</h3>
              <div class="shrink-0 text-[#5B6B84] group-open:text-[#075AD2]">
                <span class="group-open:hidden text-base font-bold">+</span>
                <span class="hidden group-open:inline text-base font-bold">—</span>
              </div>
            </summary>
            <div class="mt-3 pt-3 border-t border-[#E5E7EB] text-[#5B6B84] text-xs leading-relaxed">
              Seluruh transaksi dipantau otomatis. Apabila jalur operator tujuan mengalami gangguan teknis dari pusat sehingga transaksi tidak berhasil, saldo Anda akan dikembalikan secara utuh (refund 100%) ke akun atau rekening asal sesuai dengan Kebijakan Pengembalian Dana kami.
            </div>
          </details>

          <!-- FAQ 4 -->
          <details class="group rounded-[10px] bg-white border border-[#E5E7EB] p-5 transition-all duration-200 shadow-sm">
            <summary class="list-none flex items-center justify-between cursor-pointer gap-4 select-none">
              <h3 class="text-sm font-semibold text-[#000036]">Kapan layanan UNIFRAS Bisnis (SaaS) dan UNIFRAS News mulai tersedia?</h3>
              <div class="shrink-0 text-[#5B6B84] group-open:text-[#075AD2]">
                <span class="group-open:hidden text-base font-bold">+</span>
                <span class="hidden group-open:inline text-base font-bold">—</span>
              </div>
            </summary>
            <div class="mt-3 pt-3 border-t border-[#E5E7EB] text-[#5B6B84] text-xs leading-relaxed">
              Saat ini layanan yang beroperasi penuh untuk publik adalah UnifrasCell Gateway. Modul perangkat lunak UNIFRAS Bisnis (SaaS) sedang dalam tahap pembangunan intensif, sedangkan kanal riset UNIFRAS News dan Market direncanakan untuk tahap berikutnya sesuai peta jalan perusahaan.
            </div>
          </details>

          <!-- FAQ 5 -->
          <details class="group rounded-[10px] bg-white border border-[#E5E7EB] p-5 transition-all duration-200 shadow-sm">
            <summary class="list-none flex items-center justify-between cursor-pointer gap-4 select-none">
              <h3 class="text-sm font-semibold text-[#000036]">Apakah data pribadi dan privasi akun saya aman di UNIFRAS?</h3>
              <div class="shrink-0 text-[#5B6B84] group-open:text-[#075AD2]">
                <span class="group-open:hidden text-base font-bold">+</span>
                <span class="hidden group-open:inline text-base font-bold">—</span>
              </div>
            </summary>
            <div class="mt-3 pt-3 border-t border-[#E5E7EB] text-[#5B6B84] text-xs leading-relaxed">
              Sangat aman. Kami menerapkan enkripsi kata sandi berstandar industri, komunikasi jaringan terenkripsi SSL/TLS 256-bit, dan arsitektur database terisolasi untuk memastikan privasi serta informasi transaksi Anda tidak disalahgunakan atau diperjualbelikan kepada pihak ketiga.
            </div>
          </details>
        </div>

      </div>
    </section>

    <!-- ============================================================
         7. FINAL CTA BANNER (Deep Midnight Navy #000036)
         ============================================================ -->
    <section class="py-20 px-4 bg-[#F2F4F8]" id="cta">
      <div class="container-max max-w-5xl mx-auto">
        <div class="rounded-[16px] bg-[#000036] text-white p-12 sm:p-16 text-center shadow-2xl">
          <div class="max-w-2xl mx-auto">
            <h2 class="text-2xl sm:text-3xl md:text-4xl font-medium tracking-tight leading-tight mb-3">
              Mulai Transaksi Digital yang Cepat &amp; Transparan.
            </h2>
            <p class="text-slate-300 text-xs sm:text-sm leading-relaxed mb-8">
              Nikmati kemudahan transaksi pulsa grosir, paket data nasional, dan token PLN dengan konfirmasi instan 24 jam nonstop tanpa biaya tersembunyi.
            </p>
            <div class="flex flex-wrap items-center justify-center gap-3.5">
              <a href="#cell-widget" class="inline-flex items-center justify-center rounded-[8px] bg-white text-[#075AD2] hover:bg-slate-100 text-xs font-semibold px-5 py-2.5 shadow-md transition-all active:scale-[0.98]">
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
       8. MINIMALIST FOOTER (Deep Midnight Navy #000036)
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
          <a href="#hero" onclick="document.getElementById('cell-phone').focus();" class="text-[#5B6B84] hover:text-white transition-colors">UnifrasCell (Pulsa &amp; PLN)</a>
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
console.log('Berhasil menulis public/index.html dengan Tokenforge Modern system, smooth crossfade, dan fog blend!');
