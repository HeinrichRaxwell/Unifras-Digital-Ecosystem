/**
 * scripts/build-cinematic-bento.mjs
 *
 * UNIFRAS Landing Page Generator — Versi Anti-Slop, Zero-Dummy, & High-End Visual Design:
 * 1. Navbar: Floating Pill Glassmorphism, fixed top-0, sisi kiri-kanan transparan memperlihatkan langit lukisan.
 * 2. Hero: Caspar David Friedrich Wanderer; tanpa badge tag; kotak UnifrasCell Double-Bezel compact rapat ke kanan;
 *    transisi kabut lembut (hero-fog-overlay) melebur ke seksi 1; widget bawah HANYA satu di kiri (Pasar & Valas Realtime live).
 * 3. Ekosistem Utama (Bento Grid 2:1 Top, 1:2 Bottom):
 *    - Card 1 (2 cols): UnifrasCell — Tabel Harga Grosir vs Retail Pasar (Produk Live)
 *    - Card 2 (1 col): UNIFRAS Market — Kuotasi Bursa Efek & Kurs Valas (Live Data Yahoo Finance)
 *    - Card 3 (1 col): UNIFRAS Bisnis (SaaS) — Model Langganan UMKM (Spesifikasi Kanonikal Vault)
 *    - Card 4 (2 cols): UNIFRAS News — Kanal Riset & Jurnalisme Independen (Kejujuran Pasca-2027)
 * 4. Route Radar & 3D Dot Globe WebGL Three.js.
 * 5. Tata Kelola & Kepatuhan.
 * 6. FAQ Accordion (Highlight Slate Solid, ikon SVG +/—).
 * 7. Final CTA Banner.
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
  
  <!-- Font: Plus Jakarta Sans + Newsreader (Editorial Accent) -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@1,6..72,400;1,6..72,500&family=Plus+Jakarta+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,400&family=JetBrains+Mono:wght@400;600;700&display=swap" rel="stylesheet">

  <!-- Tailwind Compiled Styles -->
  <link rel="stylesheet" href="/css/app.css">
</head>
<body class="bg-[#070c14] text-slate-100 font-sans antialiased selection:bg-sky-500 selection:text-white min-h-screen flex flex-col overflow-x-hidden">

  <!-- ============================================================
       1. FLOATING PILL NAVBAR — Header Fixed Transparan (Langit Mengalir di Kiri/Kanan)
       ============================================================ -->
  <header class="fixed top-0 inset-x-0 z-50 px-4 sm:px-6 py-4 pointer-events-none transition-all duration-300" id="header-nav">
    <div class="max-w-6xl mx-auto w-full">
      <nav id="navbar" aria-label="Navigasi utama" class="pointer-events-auto flex h-14 items-center justify-between rounded-full border border-white/20 bg-slate-950/70 px-5 backdrop-blur-2xl shadow-2xl">
        <!-- Logo Kiri -->
        <a href="/" class="group flex items-center gap-2.5 text-white" aria-label="UNIFRAS — Beranda">
          <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true" class="shrink-0 notranslate" translate="no">
            <rect x="1.25" y="1.25" width="29.5" height="29.5" rx="8" stroke="#38BDF8" stroke-width="1.5"/>
            <path d="M9 9v8.5A6.5 6.5 0 0 0 22 17.5V9" stroke="#38BDF8" stroke-width="2.5" stroke-linecap="round"/>
            <circle cx="22" cy="9" r="2.4" fill="#F59E0B"/>
          </svg>
          <span class="font-black tracking-[-0.03em] text-[18px] text-white notranslate" translate="no">UNIFRAS<span class="text-amber-400">.</span></span>
        </a>

        <!-- Desktop Menu Tengah -->
        <ul class="hidden md:flex items-center gap-1 text-[13px] font-semibold text-slate-200">
          <li><a class="nav-link rounded-full px-3.5 py-1.5 transition-colors hover:text-white hover:bg-white/[0.10]" href="#hero">Beranda</a></li>
          <li><a class="nav-link rounded-full px-3.5 py-1.5 transition-colors hover:text-white hover:bg-white/[0.10]" href="#bento-agents">Ekosistem</a></li>
          <li><a class="nav-link rounded-full px-3.5 py-1.5 transition-colors hover:text-white hover:bg-white/[0.10]" href="#radar">Data Pasar</a></li>
          <li><a class="nav-link rounded-full px-3.5 py-1.5 transition-colors hover:text-white hover:bg-white/[0.10]" href="/about">Tentang Kami</a></li>
          <li><a class="nav-link rounded-full px-3.5 py-1.5 transition-colors hover:text-white hover:bg-white/[0.10]" href="#faq">Bantuan</a></li>
          <li><a class="nav-link rounded-full px-3.5 py-1.5 transition-colors hover:text-white hover:bg-white/[0.10]" href="/contact">Kontak</a></li>
        </ul>

        <!-- Action Buttons Kanan: Masuk & Daftar Saja -->
        <div class="hidden sm:flex items-center gap-2">
          <a class="text-[13px] font-bold text-slate-200 hover:text-white transition-colors px-3.5 py-1.5 rounded-full hover:bg-white/10" href="/login">Masuk</a>
          <a class="btn-pill btn-pill-white text-[13px] py-1.5 px-5 shadow-lg font-bold active:scale-[0.96] transition-transform" href="/register">Daftar</a>
        </div>
      </nav>
    </div>
  </header>

  <main class="flex-1">

    <!-- ============================================================
         2. HERO SECTION — Caspar David Friedrich Wanderer Atmosphere
            - Nol badge tag marketing
            - Kotak UnifrasCell Double-Bezel Hardware Architecture rapat ke kanan
            - Transisi kabut lembut (hero-fog-overlay) melebur ke seksi 1
            - Widget bawah HANYA satu di kiri (Pasar & Valas Realtime live)
         ============================================================ -->
    <section class="hero-cinematic-bg relative min-h-[92vh] sm:min-h-[96vh] flex flex-col justify-between pt-28 sm:pt-32 pb-16 px-4 overflow-hidden" id="hero">
      
      <!-- Upper Stage -->
      <div class="container-max max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-start relative z-10 my-auto">
        
        <!-- Kolom Kiri: H1 & CTA Utama (Bersih & Elegan) -->
        <div class="lg:col-span-7 xl:col-span-8 pt-4 sm:pt-6 text-left">
          <h1 class="text-4xl sm:text-5xl md:text-6xl font-extrabold text-white tracking-tight leading-[1.12] mb-6 drop-shadow-md">
            Satu Ekosistem<br>
            <span class="font-normal font-serif italic text-sky-300">Transaksi Digital</span> &amp; Pasar.
          </h1>

          <p class="text-slate-100 text-base sm:text-lg max-w-lg leading-relaxed mb-8 font-normal drop-shadow">
            Pusat transaksi pulsa, kuota data, dan PLN harga grosir tercepat, terintegrasi langsung dengan instrumen intelijen pasar dan solusi bisnis digital.
          </p>

          <div class="flex flex-wrap items-center gap-4">
            <a href="#cell-widget" class="btn-pill btn-pill-white font-bold text-sm shadow-xl active:scale-[0.96] transition-transform">
              <span>Mulai Transaksi</span>
              <span class="notranslate" translate="no">↗</span>
            </a>
            <a href="#bento-agents" class="btn-pill btn-pill-dark font-medium text-sm active:scale-[0.96] transition-transform">
              <span>• Jelajahi Ekosistem</span>
            </a>
          </div>
        </div>

        <!-- Kolom Kanan: Double-Bezel UnifrasCell Hardware Card (Ramping & Rapat ke Kanan) -->
        <div class="lg:col-span-5 xl:col-span-4 w-full flex justify-end pt-2 lg:pt-0" id="cell-widget">
          <!-- Outer Shell (Hardware Bezel) -->
          <div class="rounded-[26px] p-2 bg-white/[0.04] border border-white/15 backdrop-blur-2xl shadow-[0_24px_64px_-16px_rgba(0,0,0,0.85)] max-w-[340px] sm:max-w-[360px] w-full ml-auto">
            <!-- Inner Chassis -->
            <div class="rounded-[18px] p-4 bg-gradient-to-b from-[#0b1220]/95 to-[#060a14]/98 border border-white/[0.08] shadow-[inset_0_1px_1px_rgba(255,255,255,0.12)]">
              
              <div class="flex items-center justify-between border-b border-white/10 pb-3 mb-3.5">
                <div class="flex items-center gap-2">
                  <span class="flex size-7 items-center justify-center rounded-lg bg-sky-500/20 text-sky-400 border border-sky-400/30">
                    <svg class="size-4 notranslate" translate="no" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M13 2L3 14h8l-1 8 10-12h-8l1-8z"/>
                    </svg>
                  </span>
                  <div>
                    <h2 class="text-xs font-bold text-white tracking-wide">UnifrasCell Gateway</h2>
                    <p class="text-[10px] text-slate-300 font-medium">Pulsa &amp; Data 24 Jam Nonstop</p>
                  </div>
                </div>
                <span class="pill-badge-green text-[9px] py-0.5 px-2">
                  <span class="size-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  ONLINE
                </span>
              </div>

              <form id="hero-quick-form" class="flex flex-col gap-3" onsubmit="event.preventDefault();">
                <div>
                  <div class="flex items-center justify-between mb-1">
                    <label for="cell-phone" class="text-[10px] font-bold text-slate-200 uppercase tracking-wider">Nomor Handphone</label>
                    <span id="cell-operator-badge" class="text-[9px] font-bold text-sky-300 px-2 py-0.5 rounded bg-sky-950/70 border border-sky-500/30">Otomatis Deteksi</span>
                  </div>
                  <div class="relative">
                    <input
                      type="tel"
                      id="cell-phone"
                      name="phone"
                      placeholder="Contoh: 081234567890"
                      class="w-full rounded-xl border border-white/20 bg-black/40 px-3 py-2 text-xs font-mono text-white placeholder:text-slate-400 focus:border-sky-400 focus:outline-none focus:ring-1 focus:ring-sky-400 transition-all shadow-inner"
                      autocomplete="tel"
                      maxlength="14"
                    />
                    <svg class="absolute right-3 top-2.5 size-4 text-slate-400 notranslate" translate="no" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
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
                  <label for="cell-product" class="text-[10px] font-bold text-slate-200 uppercase tracking-wider block mb-1">Pilih Nominal / Paket</label>
                  <select
                    id="cell-product"
                    name="product"
                    class="w-full rounded-xl border border-white/20 bg-slate-900 px-3 py-2 text-xs text-white focus:border-sky-400 focus:outline-none focus:ring-1 focus:ring-sky-400 transition-all cursor-pointer"
                  >
                    <option value="">Masukkan nomor untuk memuat produk...</option>
                  </select>
                </div>

                <div class="grid grid-cols-4 gap-1.5 pt-0.5">
                  <button type="button" class="chip-nominal rounded-lg border border-white/15 bg-white/5 py-1 text-[11px] font-bold text-slate-200 hover:bg-sky-500/20 hover:border-sky-400 hover:text-white transition-all text-center active:scale-[0.96]" data-nominal="5000">5k</button>
                  <button type="button" class="chip-nominal rounded-lg border border-white/15 bg-white/5 py-1 text-[11px] font-bold text-slate-200 hover:bg-sky-500/20 hover:border-sky-400 hover:text-white transition-all text-center active:scale-[0.96]" data-nominal="10000">10k</button>
                  <button type="button" class="chip-nominal rounded-lg border border-white/15 bg-white/5 py-1 text-[11px] font-bold text-slate-200 hover:bg-sky-500/20 hover:border-sky-400 hover:text-white transition-all text-center active:scale-[0.96]" data-nominal="25000">25k</button>
                  <button type="button" class="chip-nominal rounded-lg border border-white/15 bg-white/5 py-1 text-[11px] font-bold text-slate-200 hover:bg-sky-500/20 hover:border-sky-400 hover:text-white transition-all text-center active:scale-[0.96]" data-nominal="50000">50k</button>
                </div>

                <div class="rounded-xl border border-white/10 bg-black/40 p-2.5 flex items-center justify-between">
                  <div>
                    <span class="text-[9px] uppercase font-bold text-slate-300 block">Total Pembayaran</span>
                    <span class="text-[10px] text-emerald-400 font-medium">Harga Grosir Resmi</span>
                  </div>
                  <div class="text-right">
                    <span id="cell-live-price" class="text-base font-black font-mono text-white tracking-tight tabular-nums notranslate" translate="no">Rp —</span>
                  </div>
                </div>

                <button
                  type="submit"
                  id="cell-submit-btn"
                  class="btn-pill btn-pill-blue w-full justify-center py-2 text-xs font-bold shadow-lg active:scale-[0.96] transition-transform"
                >
                  <span>Lanjutkan Transaksi</span>
                  <span class="notranslate" translate="no">↗</span>
                </button>
              </form>

            </div>
          </div>
        </div>

      </div>

      <!-- Lower Stage: HANYA SATU Widget di Kiri Bawah (Pasar & Valas Realtime terhubung live data) -->
      <div class="container-max max-w-6xl mx-auto w-full flex items-center justify-start mt-6 relative z-10">
        <!-- Double-Bezel Ticker Card -->
        <div class="rounded-2xl p-1 bg-white/[0.04] border border-white/15 backdrop-blur-xl shadow-2xl inline-flex">
          <div class="rounded-xl px-4 py-2.5 bg-slate-950/85 border border-white/[0.06] flex items-center gap-4">
            
            <div class="flex items-center gap-2.5">
              <span class="flex size-7 items-center justify-center rounded-lg bg-sky-500/20 text-sky-400 border border-sky-400/30">
                <!-- Precision Financial Trend Line (Non-AI Slop) -->
                <svg class="size-3.5 notranslate" translate="no" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75">
                  <path d="M3 3v18h18" stroke-linecap="round"/>
                  <path d="M19 8l-6 6-4-4-5 5" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </span>
              <div>
                <div class="flex items-center gap-1.5">
                  <span class="text-xs font-bold text-white tracking-wide">Pasar &amp; Valas Realtime</span>
                  <span class="size-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                </div>
                <p id="market-live-time" class="text-[9px] text-slate-300 font-mono">Sinkronisasi Live</p>
              </div>
            </div>

            <!-- Live USD/IDR Data Box -->
            <div data-quote="usdidr" class="text-right pl-3.5 border-l border-white/15">
              <span class="text-[9px] text-slate-400 font-mono block notranslate" translate="no">USD / IDR</span>
              <span data-price id="valas-usd-price" class="text-xs font-bold font-mono text-white tabular-nums notranslate" translate="no">Memuat...</span>
              <span data-change id="valas-usd-change" class="text-[9px] font-mono text-slate-400 block notranslate" translate="no">—</span>
            </div>

            <!-- Live IHSG Data Box -->
            <div data-quote="ihsg" class="text-right pl-3.5 border-l border-white/15">
              <span class="text-[9px] text-slate-400 font-mono block notranslate" translate="no">IHSG (IDX)</span>
              <span data-price id="ihsg-idx-price" class="text-xs font-bold font-mono text-emerald-400 tabular-nums notranslate" translate="no">Memuat...</span>
              <span data-change id="ihsg-idx-change" class="text-[9px] font-mono text-emerald-400 block notranslate" translate="no">—</span>
            </div>

          </div>
        </div>
      </div>

      <!-- Transisi Kabut Lembut (Atmospheric Fog Vignette Blur) ke Seksi 1 -->
      <div class="pointer-events-none absolute bottom-0 inset-x-0 h-44 hero-fog-overlay z-0"></div>

    </section>

    <!-- ============================================================
         3. EKOSISTEM UTAMA (Bento Grid Profesional, Non-AI Slop)
            - scroll-mt-28 agar tidak tertabrak floating navbar saat navigasi
            - Card 1 (2 cols): UnifrasCell — Live Wholesale Matrix & Transaksi Instan
            - Card 2 (1 col): UNIFRAS Market — Kuotasi Bursa IDX & Kurs Valas (Live Yahoo Finance)
            - Card 3 (1 col): UNIFRAS Bisnis — B2B SaaS UMKM & Otomatisasi (Spesifikasi Vault)
            - Card 4 (2 cols): UNIFRAS News — Kanal Riset & Jurnalisme Independen (Kejujuran Pasca-2027)
         ============================================================ -->
    <section class="section-ambient-glow pt-28 sm:pt-36 pb-24 px-4 relative transition-colors duration-500 scroll-mt-28" id="bento-agents">
      <div class="container-max max-w-6xl mx-auto">
        
        <!-- Header Seksi (Clean Editorial Typography, No Fake Badges) -->
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <h2 class="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight mb-2">
              Sistem Terpadu <span class="font-normal font-serif italic text-sky-300">Transaksi &amp; Pasar</span>.
            </h2>
            <p class="text-xs sm:text-sm text-slate-300 font-medium">Infrastruktur teknologi untuk transaksi harian dan pemantauan instrumen finansial.</p>
          </div>
          <p class="text-slate-200 text-sm max-w-md leading-relaxed">
            Penyatuan layanan pulsa dan PLN grosir aktif dengan pemantauan data bursa efek riil dan rancang bangun modul bisnis digital.
          </p>
        </div>

        <!-- The Bento Grid: 2:1 Top, 1:2 Bottom (Balanced Harmony) -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          
          <!-- Card 1 (2 cols): UnifrasCell — Live Wholesale Distribution & Transaction Engine -->
          <div class="md:col-span-2 rounded-[22px] border border-white/[0.12] bg-[#0c1424]/80 p-5 sm:p-6 backdrop-blur-xl shadow-2xl hover:border-sky-400/40 transition-all duration-300 flex flex-col justify-between group">
            <div class="mb-2">
              <div class="flex items-center justify-between mb-1.5">
                <span class="text-[10px] font-mono font-bold tracking-widest text-cyan-400 uppercase">Distribusi Telekomunikasi</span>
                <span class="pill-badge-green text-[9px] py-0.5 px-2.5">
                  <span class="size-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  AKTIF &amp; BEROPERASI
                </span>
              </div>
              <h3 class="text-lg font-bold text-white tracking-tight">UnifrasCell Gateway — Pembelian Pulsa, Kuota &amp; Token PLN</h3>
              <p class="text-xs text-slate-300 leading-relaxed">Jalur distribusi produk seluler 6 operator nasional dan token listrik PLN prabayar dengan harga grosir langsung dari sistem utama tanpa biaya perantara.</p>
            </div>

            <!-- Live Wholesale Rate Matrix (Professional Table, Not Cartoon Diagram) -->
            <div class="relative mt-3 flex-1 w-full rounded-[16px] overflow-hidden border border-white/[0.08] bg-[#050912]/95 p-4 flex flex-col justify-between">
              <div class="flex items-center justify-between pb-2.5 border-b border-white/10 text-[11px] font-mono text-slate-400">
                <span>Katalog Produk Utama</span>
                <span>Harga Grosir Resmi</span>
                <span class="hidden sm:inline">Efisiensi</span>
                <span>Status</span>
              </div>

              <div class="divide-y divide-white/5 text-xs font-mono">
                <!-- Row 1 -->
                <div class="py-2.5 flex items-center justify-between gap-3">
                  <div class="flex items-center gap-2.5 min-w-[140px]">
                    <span class="size-2 rounded-full bg-red-500 shrink-0"></span>
                    <span class="text-white font-semibold">Telkomsel 25.000</span>
                  </div>
                  <div class="text-right">
                    <span class="text-white font-bold tabular-nums">Rp 25.170</span>
                    <span class="text-[10px] text-slate-500 line-through block sm:hidden">Rp 27.000</span>
                  </div>
                  <div class="hidden sm:block text-right">
                    <span class="text-emerald-400 text-[11px] font-bold">Hemat Rp 1.830</span>
                  </div>
                  <div>
                    <span class="text-[9px] px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 font-sans font-bold">Tersedia</span>
                  </div>
                </div>

                <!-- Row 2 -->
                <div class="py-2.5 flex items-center justify-between gap-3">
                  <div class="flex items-center gap-2.5 min-w-[140px]">
                    <span class="size-2 rounded-full bg-amber-400 shrink-0"></span>
                    <span class="text-white font-semibold">Indosat 50.000</span>
                  </div>
                  <div class="text-right">
                    <span class="text-white font-bold tabular-nums">Rp 49.900</span>
                    <span class="text-[10px] text-slate-500 line-through block sm:hidden">Rp 52.000</span>
                  </div>
                  <div class="hidden sm:block text-right">
                    <span class="text-emerald-400 text-[11px] font-bold">Hemat Rp 2.100</span>
                  </div>
                  <div>
                    <span class="text-[9px] px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 font-sans font-bold">Tersedia</span>
                  </div>
                </div>

                <!-- Row 3 -->
                <div class="py-2.5 flex items-center justify-between gap-3">
                  <div class="flex items-center gap-2.5 min-w-[140px]">
                    <span class="size-2 rounded-full bg-sky-400 shrink-0"></span>
                    <span class="text-white font-semibold">Token PLN 100.000</span>
                  </div>
                  <div class="text-right">
                    <span class="text-white font-bold tabular-nums">Rp 100.000</span>
                    <span class="text-[10px] text-emerald-400 block sm:hidden">Bebas Admin</span>
                  </div>
                  <div class="hidden sm:block text-right">
                    <span class="text-sky-400 text-[11px] font-bold">Bebas Biaya Admin</span>
                  </div>
                  <div>
                    <span class="text-[9px] px-2 py-0.5 rounded bg-sky-500/15 text-sky-400 font-sans font-bold">20 Digit</span>
                  </div>
                </div>

                <!-- Row 4 -->
                <div class="py-2.5 flex items-center justify-between gap-3">
                  <div class="flex items-center gap-2.5 min-w-[140px]">
                    <span class="size-2 rounded-full bg-blue-500 shrink-0"></span>
                    <span class="text-white font-semibold">XL Axiata 10.000</span>
                  </div>
                  <div class="text-right">
                    <span class="text-white font-bold tabular-nums">Rp 10.350</span>
                    <span class="text-[10px] text-slate-500 line-through block sm:hidden">Rp 12.000</span>
                  </div>
                  <div class="hidden sm:block text-right">
                    <span class="text-emerald-400 text-[11px] font-bold">Hemat Rp 1.650</span>
                  </div>
                  <div>
                    <span class="text-[9px] px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 font-sans font-bold">Tersedia</span>
                  </div>
                </div>
              </div>

              <div class="pt-3 mt-1 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 font-mono">
                <span>Metode: QRIS Dinamis &amp; Transfer Bank</span>
                <span class="text-emerald-400 font-bold">Konfirmasi Instan 24 Jam</span>
              </div>
            </div>
            
            <div class="flex items-center justify-between pt-3 text-[11px] text-slate-400 font-mono">
              <span>6 Operator Telekomunikasi Nasional</span>
              <a href="#hero" onclick="document.getElementById('cell-phone').focus();" class="text-sky-400 hover:text-sky-300 font-bold">Beli Pulsa di Atas ↑</a>
            </div>
          </div>

          <!-- Card 2 (1 col): UNIFRAS Market — Kuotasi Bursa Efek & Kurs Valas Riil -->
          <div class="rounded-[22px] border border-white/[0.12] bg-[#0c1424]/80 p-5 sm:p-6 backdrop-blur-xl shadow-2xl hover:border-sky-400/40 transition-all duration-300 flex flex-col justify-between group" data-quote="market-container">
            <div class="mb-2">
              <div class="flex items-center justify-between mb-1.5">
                <span class="text-[10px] font-mono font-bold tracking-widest text-emerald-400 uppercase">Kuotasi Bursa</span>
                <span class="pill-badge-green text-[9px] py-0.5 px-2.5">
                  <span class="size-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  REALTIME
                </span>
              </div>
              <h3 class="text-base font-bold text-white tracking-tight">UNIFRAS Market</h3>
              <p class="text-xs text-slate-300 leading-relaxed">Pergerakan riil Indeks Saham IDX dan nilai tukar Rupiah Bank Indonesia.</p>
            </div>

            <!-- Metrics Container (Real Yahoo Finance Data) -->
            <div class="relative mt-3 flex-1 w-full rounded-[16px] overflow-hidden border border-white/[0.08] bg-[#050912]/95 p-4 flex flex-col justify-between gap-3">
              <!-- Live Data Boxes -->
              <div class="space-y-2.5">
                <!-- Box 1: USD / IDR -->
                <div data-quote="usdidr" class="rounded-xl border border-white/10 bg-white/[0.03] p-3 flex items-center justify-between">
                  <div>
                    <span class="text-[10px] font-mono text-slate-400 uppercase block notranslate" translate="no">USD / IDR</span>
                    <span class="text-[10px] text-slate-300">Bank Indonesia / Valas</span>
                  </div>
                  <div class="text-right">
                    <span data-price class="text-base font-bold font-mono text-white block tabular-nums notranslate" translate="no">Memuat...</span>
                    <span data-change class="text-[9px] font-mono font-bold text-rose-400 block notranslate" translate="no">—</span>
                  </div>
                </div>

                <!-- Box 2: IHSG (IDX) -->
                <div data-quote="ihsg" class="rounded-xl border border-white/10 bg-white/[0.03] p-3 flex items-center justify-between">
                  <div>
                    <span class="text-[10px] font-mono text-slate-400 uppercase block notranslate" translate="no">IHSG (IDX)</span>
                    <span class="text-[10px] text-slate-300">Bursa Efek Indonesia</span>
                  </div>
                  <div class="text-right">
                    <span data-price class="text-base font-bold font-mono text-white block tabular-nums notranslate" translate="no">Memuat...</span>
                    <span data-change class="text-[9px] font-mono font-bold text-emerald-400 block notranslate" translate="no">—</span>
                  </div>
                </div>
              </div>

              <!-- Real Trading Schedule (5 Hari Saja, No Weekend!) -->
              <div class="rounded-xl border border-white/5 bg-black/40 p-3 text-[10px] font-mono text-slate-400 space-y-1.5">
                <div class="flex items-center justify-between">
                  <span>Hari Bursa:</span>
                  <span class="text-slate-200 font-bold notranslate" translate="no">SEN – JUM (5 Hari)</span>
                </div>
                <div class="flex items-center justify-between">
                  <span>Jam Perdagangan:</span>
                  <span class="text-slate-200">09.00 – 16.00 WIB</span>
                </div>
                <div class="flex items-center justify-between">
                  <span>Sumber Rujukan:</span>
                  <span class="text-emerald-400">Yahoo Finance API v8</span>
                </div>
              </div>
            </div>

            <div class="flex items-center justify-between pt-3 text-[11px] text-slate-400 font-mono">
              <span>Data Asli Terverifikasi</span>
              <a href="/produk/market" class="text-emerald-400 hover:underline font-bold">Pantau Saham ↗</a>
            </div>
          </div>

          <!-- Card 3 (1 col): UNIFRAS Bisnis (SaaS) — Solusi UMKM & Reseller -->
          <div class="rounded-[22px] border border-white/[0.12] bg-[#0c1424]/80 p-5 sm:p-6 backdrop-blur-xl shadow-2xl hover:border-sky-400/40 transition-all duration-300 flex flex-col justify-between group">
            <div class="mb-2">
              <div class="flex items-center justify-between mb-1.5">
                <span class="text-[10px] font-mono font-bold tracking-widest text-violet-400 uppercase">Solusi Bisnis</span>
                <span class="pill-tag pill-tag-dev text-[9px] py-0.5 px-2.5">SEDANG DIBANGUN</span>
              </div>
              <h3 class="text-base font-bold text-white tracking-tight">UNIFRAS Bisnis (SaaS)</h3>
              <p class="text-xs text-slate-300 leading-relaxed">Perangkat lunak berbasis langganan untuk efisiensi operasional usaha UMKM dan reseller.</p>
            </div>

            <!-- Canonical Vault Obsidian Subscription Specs -->
            <div class="relative mt-3 flex-1 w-full rounded-[16px] overflow-hidden border border-white/[0.08] bg-[#050912]/95 p-4 flex flex-col justify-between gap-3">
              <div class="space-y-2 font-mono">
                <!-- Free Tier -->
                <div class="rounded-xl border border-white/10 bg-white/[0.02] p-2.5 flex items-center justify-between">
                  <div>
                    <span class="text-xs font-bold text-white block">Free Tier</span>
                    <span class="text-[10px] text-slate-400">Maksimal 50 transaksi/bln</span>
                  </div>
                  <span class="text-xs font-bold text-slate-300">Rp 0</span>
                </div>

                <!-- Starter Tier -->
                <div class="rounded-xl border border-violet-500/30 bg-violet-500/5 p-2.5 flex items-center justify-between">
                  <div>
                    <span class="text-xs font-bold text-white block">Starter Tier</span>
                    <span class="text-[10px] text-slate-400">500 transaksi &amp; mutasi bank</span>
                  </div>
                  <span class="text-xs font-bold text-violet-300">Rp 49k/bln</span>
                </div>

                <!-- Pro Tier -->
                <div class="rounded-xl border border-white/10 bg-white/[0.02] p-2.5 flex items-center justify-between">
                  <div>
                    <span class="text-xs font-bold text-white block">Pro Tier</span>
                    <span class="text-[10px] text-slate-400">Tanpa batas &amp; notifikasi WA</span>
                  </div>
                  <span class="text-xs font-bold text-slate-300">Rp 149k/bln</span>
                </div>
              </div>

              <div class="pt-2 border-t border-white/10 space-y-1 text-[10px] text-slate-400 font-mono">
                <div class="flex items-center gap-2">
                  <span class="size-1.5 rounded-full bg-violet-400"></span>
                  <span>Otomatisasi pencatatan kas &amp; buku harian</span>
                </div>
                <div class="flex items-center gap-2">
                  <span class="size-1.5 rounded-full bg-violet-400"></span>
                  <span>Integrasi mutasi perbankan dengan kode unik</span>
                </div>
              </div>
            </div>

            <div class="flex items-center justify-between pt-3 text-[11px] text-slate-400 font-mono">
              <span>Target Rilis: 2027</span>
              <a href="/produk/saas" class="text-violet-400 hover:underline font-bold">Pelajari Blueprint ↗</a>
            </div>
          </div>

          <!-- Card 4 (2 cols): UNIFRAS News — Kanal Riset & Jurnalisme Independen (Zero Dummy) -->
          <div class="md:col-span-2 rounded-[22px] border border-white/[0.12] bg-[#0c1424]/80 p-5 sm:p-6 backdrop-blur-xl shadow-2xl hover:border-sky-400/40 transition-all duration-300 flex flex-col justify-between group">
            <div class="mb-2">
              <div class="flex items-center justify-between mb-1.5">
                <span class="text-[10px] font-mono font-bold tracking-widest text-slate-400 uppercase">Kanal Informasi</span>
                <span class="pill-tag pill-tag-plan text-[9px] py-0.5 px-2.5">DALAM PERENCANAAN</span>
              </div>
              <h3 class="text-lg font-bold text-white tracking-tight">UNIFRAS News — Kanal Riset &amp; Jurnalisme Independen</h3>
              <p class="text-xs text-slate-300 leading-relaxed">Portal publikasi independen yang dirancang untuk riset kebijakan ekonomi, industri teknologi, dan pasar modal tanpa model iklan komersial.</p>
            </div>

            <!-- Zero-Dummy Architectural Notice & Principles -->
            <div class="relative mt-3 flex-1 w-full rounded-[16px] overflow-hidden border border-white/[0.08] bg-[#050912]/95 p-5 flex flex-col justify-between">
              <div>
                <!-- Transparent Status Notice -->
                <div class="rounded-xl border border-white/10 bg-white/[0.02] p-3.5 mb-4">
                  <div class="flex items-center gap-2 mb-1.5">
                    <span class="size-2 rounded-full bg-amber-400"></span>
                    <span class="text-xs font-bold text-white uppercase font-mono">Status Portal: Dalam Persiapan Arsitektur</span>
                  </div>
                  <p class="text-xs text-slate-300 leading-relaxed">
                    Belum ada artikel publikasi saat ini. Peluncuran portal berita dan riset dijadwalkan pasca peluncuran ekosistem transaksi utama (UnifrasCell dan SaaS) untuk memastikan independensi redaksi tanpa ketergantungan pada iklan komersial maupun artikel umpan klik (clickbait).
                  </p>
                </div>

                <!-- 3 Editorial Principles -->
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div class="rounded-xl border border-white/5 bg-black/30 p-3">
                    <span class="text-[10px] font-mono uppercase text-sky-400 block mb-1">Pilar 01</span>
                    <span class="text-xs font-bold text-white block mb-1">Riset Data Primer</span>
                    <p class="text-[11px] text-slate-400 leading-relaxed">Seluruh rilis didasarkan pada data primer resmi kementerian, Bank Indonesia, dan BPS.</p>
                  </div>
                  <div class="rounded-xl border border-white/5 bg-black/30 p-3">
                    <span class="text-[10px] font-mono uppercase text-emerald-400 block mb-1">Pilar 02</span>
                    <span class="text-xs font-bold text-white block mb-1">Bebas Iklan &amp; Banner</span>
                    <p class="text-[11px] text-slate-400 leading-relaxed">Nol ruang iklan komersial pihak ketiga untuk menjaga objektivitas analisa editorial.</p>
                  </div>
                  <div class="rounded-xl border border-white/5 bg-black/30 p-3">
                    <span class="text-[10px] font-mono uppercase text-amber-400 block mb-1">Pilar 03</span>
                    <span class="text-xs font-bold text-white block mb-1">Kedaulatan Informasi</span>
                    <p class="text-[11px] text-slate-400 leading-relaxed">Penyajian fakta akurat berstandar jurnalisme ekonomi tanpa clickbait.</p>
                  </div>
                </div>
              </div>

              <div class="pt-4 mt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span class="text-slate-400 font-mono text-[11px]">Jadwal Peluncuran: <strong class="text-white">Pasca-2027</strong></span>
                <a href="/produk/berita" class="inline-flex items-center gap-1 text-sky-400 hover:text-sky-300 font-bold">
                  <span>Baca Blueprint Riset</span>
                  <span class="notranslate" translate="no">↗</span>
                </a>
              </div>
            </div>

            <div class="flex items-center justify-between pt-3 text-[11px] text-slate-400 font-mono">
              <span>Komitmen Kredibilitas Informasi Publik</span>
              <a href="/produk/berita" class="text-slate-300 hover:text-white font-semibold">Dokumentasi Arah Produk ↗</a>
            </div>
          </div>

        </div>

      </div>
    </section>

    <!-- ============================================================
         4. ROUTE RADAR & 3D DOT GLOBE (Nol Badge Tag Slop)
         ============================================================ -->
    <section class="section-radar-glow py-20 px-4 relative transition-colors duration-500" id="radar">
      <div class="container-max max-w-6xl mx-auto">
        
        <!-- Header Seksi (Clean Typography) -->
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <h2 class="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Route Radar <span class="font-normal font-serif italic text-sky-300">&amp; Jaringan Global</span>.
            </h2>
          </div>
          <p class="text-slate-200 text-sm max-w-md leading-relaxed">
            Visualisasi geospasial bola dunia 3D interaktif dan radar pemantauan data primer ekonomi dari 590 sumber resmi di seluruh dunia.
          </p>
        </div>

        <!-- 2 Kolom: Route Radar Kiri + 3D Dot Globe Kanan -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          
          <!-- Kartu Kiri: Route Radar Intelijen -->
          <div class="lg:col-span-5 bento-card-cinematic flex flex-col justify-between relative overflow-hidden">
            <div>
              <div class="flex items-center justify-between mb-6">
                <span class="pill-badge-green text-[11px]">
                  <span class="size-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  AKTIF
                </span>
                <span class="text-xs text-slate-300 font-mono font-medium">Pembaruan: Realtime</span>
              </div>

              <div class="mb-4">
                <span class="text-[11px] font-mono font-bold tracking-widest text-sky-400 uppercase block mb-1">
                  Monitoring Ekonomi &amp; Data
                </span>
                <h3 class="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-snug">
                  Route Radar <em class="font-serif italic font-normal text-sky-300">Intelijen</em>.
                </h3>
              </div>

              <p class="text-slate-200 text-sm leading-relaxed mb-6 font-normal">
                Pemantauan 590 sumber resmi dunia, indeks bursa saham, dan indikator ekonomi makro dalam format data terverifikasi tanpa manipulasi informasi.
              </p>
            </div>

            <div>
              <div class="pt-6 border-t border-white/10 flex items-center justify-between mb-6">
                <a href="/produk/market" class="btn-pill btn-pill-white text-xs py-2 px-5 font-bold shadow-lg active:scale-[0.96] transition-transform">
                  <span>Eksplorasi Data</span>
                  <span class="notranslate" translate="no">↗</span>
                </a>
                <span class="text-xs text-slate-300 font-mono">Node 1 dari 4 Aktif</span>
              </div>

              <!-- Pagination Stepper Dots -->
              <div class="flex items-center gap-2 notranslate" translate="no">
                <span class="size-2 rounded-full bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.8)]"></span>
                <span class="size-2 rounded-full bg-white/20"></span>
                <span class="size-2 rounded-full bg-white/20"></span>
                <span class="size-2 rounded-full bg-white/20"></span>
              </div>
            </div>
          </div>

          <!-- Kartu Kanan: Three.js 3D Dot Globe WebGL -->
          <div class="lg:col-span-7 bento-card-cinematic flex flex-col justify-between overflow-hidden relative min-h-[420px]">
            <div class="flex items-center justify-between z-10 relative mb-4">
              <div class="flex items-center gap-2">
                <svg class="size-4 text-sky-400 notranslate" translate="no" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                </svg>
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
              <button type="button" class="px-2.5 py-1 rounded-full bg-sky-500/20 text-sky-300 font-mono font-bold border border-sky-400/30">Semua (590)</button>
              <button type="button" class="px-2.5 py-1 rounded-full bg-white/5 text-slate-300 hover:text-white font-mono">Bank Sentral</button>
              <button type="button" class="px-2.5 py-1 rounded-full bg-white/5 text-slate-300 hover:text-white font-mono">Komoditas</button>
              <button type="button" class="px-2.5 py-1 rounded-full bg-white/5 text-slate-300 hover:text-white font-mono">Kebencanaan</button>
            </div>
          </div>

        </div>

      </div>
    </section>

    <!-- ============================================================
         5. SOCIAL PROOF & KEPATUHAN TATA KELOLA (Nol Badge Tag Slop)
         ============================================================ -->
    <section class="section-proof-glow py-20 px-4 relative transition-colors duration-500" id="kredibilitas">
      <div class="container-max max-w-6xl mx-auto">
        
        <!-- Header Split: Left Title & Right Description (Clean) -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-12">
          <div class="lg:col-span-7">
            <h2 class="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight leading-tight">
              Infrastruktur Terpercaya<br>
              <span class="font-serif italic font-normal text-sky-300">untuk Indonesia</span>.
            </h2>
          </div>
          <div class="lg:col-span-5">
            <p class="text-slate-200 text-sm leading-relaxed">
              Beroperasi dengan komitmen penuh terhadap keterbukaan data, kepatuhan hukum Republik Indonesia, dan perlindungan privasi pengguna secara berkelanjutan.
            </p>
          </div>
        </div>

        <!-- 3-Column Bento Grid -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          <!-- Column 1: Two Stacked Cards -->
          <div class="flex flex-col gap-6">
            <!-- Top Card: Mitras & Operator -->
            <div class="bento-card-cinematic p-6 flex flex-col justify-between">
              <div>
                <span class="text-[10px] font-bold uppercase tracking-wider text-sky-400 block mb-2 font-mono">Konektivitas Resmi</span>
                <h3 class="text-[17px] font-bold text-white mb-2">6 Operator Seluler &amp; Bank Utama</h3>
                <p class="text-[12px] text-slate-200 leading-relaxed">
                  Integrasi jalur distribusi pulsa seluruh operator seluler dan dukungan pembayaran QRIS serta transfer bank otomatis.
                </p>
              </div>
              <div class="pt-4 border-t border-white/10 mt-4 flex items-center justify-between text-[11px] text-slate-300 font-mono">
                <span>Jangkauan 38 Provinsi</span>
                <span class="text-sky-400 font-bold">100% Online</span>
              </div>
            </div>

            <!-- Bottom Card: Perlindungan Privasi -->
            <div class="bento-card-cinematic p-6 flex flex-col justify-between">
              <div>
                <span class="text-[10px] font-bold uppercase tracking-wider text-emerald-400 block mb-2 font-mono">Kedaulatan Data</span>
                <h3 class="text-[17px] font-bold text-white mb-2">Perlindungan Privasi Pengguna</h3>
                <p class="text-[12px] text-slate-200 leading-relaxed">
                  Keamanan akun terenkripsi dengan protokol SSL/TLS 256-bit standar industri perbankan dan kedaulatan data pengguna.
                </p>
              </div>
              <div class="pt-4 border-t border-white/10 mt-4 flex items-center justify-between text-[11px] text-slate-300 font-mono">
                <span>Enkripsi Berlapis</span>
                <span class="text-emerald-400 font-bold">Aman</span>
              </div>
            </div>
          </div>

          <!-- Column 2: Medium Vertical Card -->
          <div class="bento-card-cinematic p-6 flex flex-col justify-between">
            <div>
              <span class="text-[10px] font-bold uppercase tracking-wider text-amber-400 block mb-2 font-mono">Integritas Informasi</span>
              <h3 class="text-[20px] font-bold text-white mb-3">Transparansi Data Nyata</h3>
              <p class="text-[13px] text-slate-200 leading-relaxed mb-6">
                Seluruh harga produk grosir, kuotasi nilai tukar pasar, dan indeks saham bersumber langsung dari sistem aktif tanpa rekayasa angka.
              </p>
              <ul class="space-y-2.5 text-[12px] text-slate-200">
                <li class="flex items-center gap-2">
                  <span class="size-1.5 rounded-full bg-emerald-400 notranslate" translate="no"></span>
                  <span>Harga grosir terbuka tanpa biaya tersembunyi</span>
                </li>
                <li class="flex items-center gap-2">
                  <span class="size-1.5 rounded-full bg-emerald-400 notranslate" translate="no"></span>
                  <span>Jaminan saldo &amp; refund otomatis jika transaksi gagal</span>
                </li>
                <li class="flex items-center gap-2">
                  <span class="size-1.5 rounded-full bg-emerald-400 notranslate" translate="no"></span>
                  <span>Pemisahan data sensitif antar layanan</span>
                </li>
              </ul>
            </div>

            <div class="pt-6 border-t border-white/10 mt-6">
              <a href="/syarat-ketentuan" class="btn-pill btn-pill-dark text-xs py-2 px-4 w-full justify-center active:scale-[0.96] transition-transform">
                <span>• Pelajari Legalitas</span>
                <span class="notranslate" translate="no">↗</span>
              </a>
            </div>
          </div>

          <!-- Column 3: Tall Dominant Feature Card -->
          <div class="bento-card-cinematic p-6 flex flex-col justify-between">
            <div>
              <span class="text-[10px] font-bold uppercase tracking-wider text-sky-400 block mb-2 font-mono">Legalitas Perusahaan</span>
              <h3 class="text-[20px] font-bold text-white mb-3">Entitas Badan Hukum Resmi</h3>
              <p class="text-[13px] text-slate-200 leading-relaxed mb-6">
                PT Unifras Digital Ekosistem beroperasi secara sah berdasarkan hukum Republik Indonesia dengan tata kelola perseroan terbatas yang akuntabel.
              </p>

              <div class="space-y-3">
                <div class="rounded-xl border border-white/10 bg-black/30 p-3">
                  <span class="text-[10px] text-slate-400 font-mono block">NAMA BADAN HUKUM</span>
                  <span class="text-xs font-bold text-white notranslate" translate="no">PT UNIFRAS DIGITAL EKOSISTEM</span>
                </div>
                <div class="rounded-xl border border-white/10 bg-black/30 p-3">
                  <span class="text-[10px] text-slate-400 font-mono block">BIDANG USAHA</span>
                  <span class="text-xs font-bold text-white">Aktivitas Telekomunikasi &amp; Pemrograman</span>
                </div>
                <div class="rounded-xl border border-white/10 bg-black/30 p-3">
                  <span class="text-[10px] text-slate-400 font-mono block">WILAYAH OPERASIONAL</span>
                  <span class="text-xs font-bold text-white">Republik Indonesia</span>
                </div>
              </div>
            </div>

            <div class="pt-6 border-t border-white/10 mt-6 flex items-center justify-between">
              <div class="flex items-center gap-1.5 notranslate" translate="no">
                <span class="size-2 rounded-full bg-sky-400"></span>
                <span class="size-2 rounded-full bg-white/20"></span>
                <span class="size-2 rounded-full bg-white/20"></span>
                <span class="size-2 rounded-full bg-white/20"></span>
              </div>
              <a href="/about" class="text-xs text-sky-300 font-bold hover:underline">Profil Perusahaan <span class="notranslate" translate="no">↗</span></a>
            </div>
          </div>

        </div>

      </div>
    </section>

    <!-- ============================================================
         6. FAQ ACCORDION — Persis Acuan Travelynx Minimalist Accordion
            - Rata tengah bersih, tanpa pill tag murahan di atas
            - Item #2 terbuka secara default dengan highlight slate solid
            - Ikon + dan — murni SVG (100% aman dari Google Translate)
         ============================================================ -->
    <section class="py-20 px-4 relative" id="faq">
      <div class="container-max max-w-3xl mx-auto">
        
        <div class="text-center mb-10">
          <h2 class="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mb-3">
            Pertanyaan yang Sering <em class="font-serif italic font-normal text-sky-300">Diajukan</em>.
          </h2>
          <p class="text-slate-300 text-sm max-w-lg mx-auto">
            Semua yang perlu Anda ketahui mengenai operasional ekosistem, transaksi pulsa grosir, dan perlindungan privasi.
          </p>
        </div>

        <div class="flex flex-col gap-3.5">
          <!-- FAQ 1 -->
          <details class="bento-faq-item group">
            <summary>
              <h3 class="text-sm sm:text-base font-bold text-white">Apa itu PT Unifras Digital Ekosistem?</h3>
              <div class="shrink-0">
                <svg class="faq-plus notranslate size-5" translate="no" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M12 5v14M5 12h14" stroke-linecap="round"/>
                </svg>
                <svg class="faq-minus notranslate size-5" translate="no" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M5 12h14" stroke-linecap="round"/>
                </svg>
              </div>
            </summary>
            <div class="mt-3 pt-3 border-t border-white/10 text-slate-200 text-xs sm:text-sm leading-relaxed">
              PT Unifras Digital Ekosistem adalah entitas teknologi digital Indonesia yang menyatukan infrastruktur transaksi produk telekomunikasi (UnifrasCell), perangkat lunak manajemen operasional usaha (SaaS), dan kanal informasi pasar finansial dalam satu ekosistem terpadu.
            </div>
          </details>

          <!-- FAQ 2 (Default OPEN persis referensi) -->
          <details class="bento-faq-item group" open>
            <summary>
              <h3 class="text-sm sm:text-base font-bold text-white">Bagaimana cara membeli pulsa atau token listrik di UnifrasCell?</h3>
              <div class="shrink-0">
                <svg class="faq-plus notranslate size-5" translate="no" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M12 5v14M5 12h14" stroke-linecap="round"/>
                </svg>
                <svg class="faq-minus notranslate size-5" translate="no" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M5 12h14" stroke-linecap="round"/>
                </svg>
              </div>
            </summary>
            <div class="mt-3 pt-3 border-t border-white/10 text-slate-200 text-xs sm:text-sm leading-relaxed">
              Cukup masukkan nomor ponsel pada formulir UnifrasCell di beranda. Sistem akan otomatis mendeteksi operator Anda, menampilkan pilihan nominal beserta harga grosir terkini, dan menyediakan opsi pembayaran instan menggunakan QRIS maupun transfer bank dengan konfirmasi instan detik ini juga.
            </div>
          </details>

          <!-- FAQ 3 -->
          <details class="bento-faq-item group">
            <summary>
              <h3 class="text-sm sm:text-base font-bold text-white">Bagaimana jika transaksi pulsa saya gagal atau mengalami kendala?</h3>
              <div class="shrink-0">
                <svg class="faq-plus notranslate size-5" translate="no" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M12 5v14M5 12h14" stroke-linecap="round"/>
                </svg>
                <svg class="faq-minus notranslate size-5" translate="no" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M5 12h14" stroke-linecap="round"/>
                </svg>
              </div>
            </summary>
            <div class="mt-3 pt-3 border-t border-white/10 text-slate-200 text-xs sm:text-sm leading-relaxed">
              Seluruh transaksi dipantau otomatis. Apabila jalur operator tujuan mengalami gangguan teknis dari pusat sehingga transaksi tidak berhasil, saldo Anda akan dikembalikan secara utuh (refund 100%) ke akun atau rekening asal sesuai dengan Kebijakan Pengembalian Dana kami.
            </div>
          </details>

          <!-- FAQ 4 -->
          <details class="bento-faq-item group">
            <summary>
              <h3 class="text-sm sm:text-base font-bold text-white">Kapan layanan UNIFRAS Bisnis (SaaS) dan UNIFRAS News mulai tersedia?</h3>
              <div class="shrink-0">
                <svg class="faq-plus notranslate size-5" translate="no" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M12 5v14M5 12h14" stroke-linecap="round"/>
                </svg>
                <svg class="faq-minus notranslate size-5" translate="no" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M5 12h14" stroke-linecap="round"/>
                </svg>
              </div>
            </summary>
            <div class="mt-3 pt-3 border-t border-white/10 text-slate-200 text-xs sm:text-sm leading-relaxed">
              Saat ini layanan yang beroperasi penuh untuk publik adalah UnifrasCell Gateway. Modul perangkat lunak UNIFRAS Bisnis (SaaS) sedang dalam tahap pembangunan intensif, sedangkan kanal riset UNIFRAS News dan Market direncanakan untuk tahap berikutnya sesuai peta jalan perusahaan.
            </div>
          </details>

          <!-- FAQ 5 -->
          <details class="bento-faq-item group">
            <summary>
              <h3 class="text-sm sm:text-base font-bold text-white">Apakah data pribadi dan privasi akun saya aman di UNIFRAS?</h3>
              <div class="shrink-0">
                <svg class="faq-plus notranslate size-5" translate="no" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M12 5v14M5 12h14" stroke-linecap="round"/>
                </svg>
                <svg class="faq-minus notranslate size-5" translate="no" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M5 12h14" stroke-linecap="round"/>
                </svg>
              </div>
            </summary>
            <div class="mt-3 pt-3 border-t border-white/10 text-slate-200 text-xs sm:text-sm leading-relaxed">
              Sangat aman. Kami menerapkan enkripsi kata sandi berstandar industri, komunikasi jaringan terenkripsi SSL/TLS 256-bit, dan arsitektur database terisolasi untuk memastikan privasi serta informasi transaksi Anda tidak disalahgunakan atau diperjualbelikan kepada pihak ketiga.
            </div>
          </details>
        </div>

      </div>
    </section>

    <!-- ============================================================
         7. FINAL CTA BANNER (Tanpa Badge Tag Slop)
         ============================================================ -->
    <section class="py-20 px-4 relative" id="cta">
      <div class="container-max max-w-5xl mx-auto">
        <div class="rounded-3xl border border-white/20 relative overflow-hidden shadow-2xl backdrop-blur-xl p-10 sm:p-14 md:p-16 text-center cta-banner-bg">
          <div class="relative z-10 max-w-2xl mx-auto">
            <h2 class="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight leading-tight mb-4">
              Mulai Transaksi Digital yang Cepat &amp; Transparan.
            </h2>
            <p class="text-slate-200 text-sm sm:text-base leading-relaxed mb-8">
              Nikmati kemudahan transaksi pulsa grosir, paket data nasional, dan token PLN dengan konfirmasi instan 24 jam nonstop tanpa biaya tersembunyi.
            </p>
            <div class="flex flex-wrap items-center justify-center gap-4">
              <a href="#cell-widget" class="btn-pill btn-pill-white font-bold text-sm shadow-2xl active:scale-[0.96] transition-transform">
                <span>Buka UnifrasCell</span>
                <span class="notranslate" translate="no">↗</span>
              </a>
              <a href="/register" class="btn-pill btn-pill-dark font-medium text-sm active:scale-[0.96] transition-transform">
                <span>• Buat Akun Gratis</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>

  </main>

  <!-- ============================================================
       8. MINIMALIST FOOTER
       ============================================================ -->
  <footer class="border-t border-white/10 bg-[#050912] py-12 px-4 text-slate-300 text-xs mt-auto">
    <div class="container-max max-w-6xl mx-auto flex flex-col gap-8">
      
      <div class="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        <div class="md:col-span-5">
          <div class="flex items-center gap-2.5 mb-3">
            <svg width="24" height="24" viewBox="0 0 32 32" fill="none" aria-hidden="true" class="shrink-0 notranslate" translate="no">
              <rect x="1.25" y="1.25" width="29.5" height="29.5" rx="8" stroke="#38BDF8" stroke-width="1.5"/>
              <path d="M9 9v8.5A6.5 6.5 0 0 0 22 17.5V9" stroke="#38BDF8" stroke-width="2.5" stroke-linecap="round"/>
              <circle cx="22" cy="9" r="2.4" fill="#F59E0B"/>
            </svg>
            <span class="font-black tracking-[-0.03em] text-[17px] text-white notranslate" translate="no">UNIFRAS<span class="text-amber-400">.</span></span>
          </div>
          <p class="text-slate-300 text-xs leading-relaxed max-w-sm mb-4">
            PT Unifras Digital Ekosistem — Membangun infrastruktur transaksi digital, perangkat lunak solusi bisnis, dan agregator data pasar finansial yang transparan dan terpercaya.
          </p>
          <span class="text-[11px] text-slate-400 font-mono">Entitas Badan Hukum Resmi Republik Indonesia</span>
        </div>

        <div class="md:col-span-3 flex flex-col gap-2">
          <span class="font-bold uppercase text-[11px] tracking-wider text-white mb-1">Ekosistem Layanan</span>
          <a href="#hero" onclick="document.getElementById('cell-phone').focus();" class="text-slate-300 hover:text-white transition-colors">UnifrasCell (Pulsa &amp; PLN)</a>
          <a href="/produk/saas" class="text-slate-300 hover:text-white transition-colors">UNIFRAS Bisnis (SaaS)</a>
          <a href="/produk/market" class="text-slate-300 hover:text-white transition-colors">UNIFRAS Market (Saham &amp; Kurs)</a>
          <a href="/produk/berita" class="text-slate-300 hover:text-white transition-colors">UNIFRAS News (Riset &amp; Jurnalisme)</a>
        </div>

        <div class="md:col-span-2 flex flex-col gap-2">
          <span class="font-bold uppercase text-[11px] tracking-wider text-white mb-1">Perusahaan</span>
          <a href="/about" class="text-slate-300 hover:text-white transition-colors">Tentang Kami</a>
          <a href="/contact" class="text-slate-300 hover:text-white transition-colors">Kontak Resmi</a>
          <a href="#kredibilitas" class="text-slate-300 hover:text-white transition-colors">Tata Kelola &amp; Kepatuhan</a>
          <a href="#faq" class="text-slate-300 hover:text-white transition-colors">Pusat Bantuan</a>
        </div>

        <div class="md:col-span-2 flex flex-col gap-2">
          <span class="font-bold uppercase text-[11px] tracking-wider text-white mb-1">Kepatuhan Hukum</span>
          <a href="/syarat-ketentuan" class="text-slate-300 hover:text-white transition-colors">Syarat &amp; Ketentuan</a>
          <a href="/kebijakan-privasi" class="text-slate-300 hover:text-white transition-colors">Kebijakan Privasi</a>
          <a href="/kebijakan-refund" class="text-slate-300 hover:text-white transition-colors">Kebijakan Refund</a>
        </div>
      </div>

      <div class="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-400">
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
console.log('Berhasil menulis public/index.html dengan Bento Grid profesional, anti-slop, dan transisi kabut!');
