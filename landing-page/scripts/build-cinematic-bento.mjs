/**
 * scripts/build-cinematic-bento.mjs
 *
 * UNIFRAS Landing Page Generator — 1:1 Tokenforge Modern Architecture:
 * 1. Hero: Deep Midnight Navy (#000036), centered editorial headline, dual action buttons,
 *    and a high-fidelity UnifrasCell Web Console Dashboard Mockup partially peeking at the fold.
 * 2. Scroll Scale-up: Dashboard smoothly zooms from scale(0.93) to scale(1.0) on scroll.
 * 3. Logo Loop Marquee: Infinite horizontal ticker of 6 telco operators & national banks under the dashboard.
 * 4. Pinned Scroll Showcase: 3 pillars (UnifrasCell, UNIFRAS Market, UNIFRAS Bisnis SaaS) with smooth crossfade.
 * 5. Staggered Scroll-Reveal Animations: Sections glide in as user scrolls down.
 * 6. Momentum Smooth Scrolling: Powered by Lenis for that luxurious, weighted inertia feel.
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

        <!-- Action Buttons Kanan -->
        <div class="hidden sm:flex items-center gap-2">
          <a class="text-[13px] font-medium text-slate-200 hover:text-white transition-colors px-3 py-1.5" href="/login">Masuk</a>
          <a class="inline-flex items-center justify-center rounded-[8px] bg-[#075AD2] text-white hover:bg-[#064cb3] text-[13px] font-medium px-4 py-2 shadow-sm transition-all duration-200 active:scale-[0.98]" href="#hero-quick-form">Mulai Transaksi ↗</a>
        </div>
      </nav>
    </div>
  </header>

  <main class="flex-1">

    <!-- ============================================================
         2. HERO SECTION — 1:1 Tokenforge Style Hero
            Deep Midnight Blue gradient, centered headline, dual buttons,
            and UnifrasCell Dashboard Mockup peeking at the bottom fold.
         ============================================================ -->
    <section class="hero-tokenforge-bg relative pt-32 sm:pt-36 pb-12 px-4 overflow-hidden" id="hero">
      
      <!-- Ambient Line Art & Radial Light Accents (Tokenforge Style) -->
      <div class="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div class="absolute -top-24 left-1/2 -translate-x-1/2 w-[900px] h-[500px] bg-[#075AD2]/20 rounded-full blur-[140px]"></div>
        <svg class="absolute inset-0 w-full h-full opacity-15" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="hero-grid" width="48" height="48" patternUnits="userSpaceOnUse">
              <path d="M 48 0 L 0 0 0 48" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="0.5"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#hero-grid)"/>
        </svg>
      </div>

      <!-- Hero Center Content -->
      <div class="container-max max-w-5xl mx-auto w-full text-center relative z-10 pt-4 pb-8">
        
        <h1 class="text-4xl sm:text-5xl lg:text-6xl font-medium text-white tracking-tight leading-[1.14] mb-6 max-w-4xl mx-auto drop-shadow-md">
          Satu Ekosistem Transaksi Digital dan Pasar Finansial.
        </h1>

        <p class="text-slate-300 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed mb-8 font-normal">
          Pusat transaksi pulsa, kuota data, dan PLN harga grosir tercepat dengan konfirmasi instan, terintegrasi langsung dengan instrumen intelijen pasar dan solusi bisnis digital.
        </p>

        <!-- Dual CTA Buttons (Centered, Tokenforge Archetype) -->
        <div class="flex flex-wrap items-center justify-center gap-3.5 mb-12 sm:mb-16">
          <a href="#hero-quick-form" class="inline-flex items-center justify-center rounded-[8px] bg-white text-[#000036] hover:bg-slate-100 text-sm font-semibold px-6 py-3 shadow-lg transition-all active:scale-[0.98]">
            <span>Mulai Transaksi</span>
            <span class="ml-1.5 notranslate" translate="no">↗</span>
          </a>
          <a href="#ekosistem" class="inline-flex items-center justify-center rounded-[8px] bg-white/10 text-white border border-white/20 hover:bg-white/20 text-sm font-medium px-6 py-3 transition-all active:scale-[0.98]">
            <span>Jelajahi Ekosistem</span>
            <span class="ml-1.5 notranslate" translate="no">↗</span>
          </a>
        </div>

        <!-- ============================================================
             DASHBOARD PREVIEW CARD (UnifrasCell Enterprise Console)
             Menggantikan mockup dashboard Tokenforge di Screenshot_1066.
             Saat scroll, membesar secara halus (scale-up 0.93 -> 1.0).
             ============================================================ -->
        <div class="dashboard-preview-card max-w-5xl mx-auto w-full rounded-[16px] sm:rounded-[22px] bg-white border border-[#E5E7EB] text-[#000036] overflow-hidden text-left relative" id="dashboard-preview">
          
          <!-- Top App Header Bar -->
          <div class="h-14 bg-[#F8FAFC] border-b border-[#E5E7EB] px-4 sm:px-6 flex items-center justify-between gap-4">
            <!-- Left: App Logo & Status -->
            <div class="flex items-center gap-3 shrink-0">
              <div class="flex items-center gap-2">
                <span class="flex size-7 items-center justify-center rounded-[6px] bg-[#075AD2] text-white shadow-sm">
                  <svg class="size-4 notranslate" translate="no" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M13 2L3 14h8l-1 8 10-12h-8l1-8z"/>
                  </svg>
                </span>
                <span class="font-bold text-xs sm:text-sm text-[#000036] tracking-tight">UnifrasCell Console</span>
              </div>
              <span class="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#12805C]/10 text-[#12805C] border border-[#12805C]/20">
                <span class="size-1.5 rounded-full bg-[#12805C] animate-pulse"></span>
                Gateway Online
              </span>
            </div>

            <!-- Center: Interactive Quick Search Form -->
            <form id="hero-quick-form" class="flex-1 max-w-md relative hidden md:block" onsubmit="event.preventDefault();">
              <div class="relative flex items-center">
                <input
                  type="tel"
                  id="cell-phone"
                  name="phone"
                  placeholder="Masukkan nomor handphone (08xx) untuk cek harga..."
                  class="w-full rounded-[6px] border border-[#E5E7EB] bg-white pl-9 pr-24 py-1.5 text-xs font-mono text-[#000036] placeholder:text-slate-400 focus:border-[#075AD2] focus:outline-none focus:ring-2 focus:ring-[#075AD2]/15 transition-all shadow-inner"
                  autocomplete="tel"
                  maxlength="14"
                />
                <svg class="absolute left-2.5 size-4 text-[#5B6B84] notranslate" translate="no" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="11" cy="11" r="8"/>
                  <path d="M21 21l-4.35-4.35"/>
                </svg>
                <span id="cell-operator-badge" class="absolute right-2 text-[10px] font-medium text-[#075AD2] px-2 py-0.5 rounded bg-[#EAF1FF]">Otomatis</span>
              </div>
            </form>

            <!-- Right: Utilities & Profile -->
            <div class="flex items-center gap-3 shrink-0">
              <span class="hidden lg:flex items-center gap-1.5 text-[11px] font-mono text-[#5B6B84] bg-white px-2.5 py-1 rounded-[6px] border border-[#E5E7EB]">
                <span class="text-[#075AD2] font-semibold">IDR</span>
                <span>•</span>
                <span id="valas-usd-price" class="tabular-nums font-bold text-[#000036]">USD 17.595</span>
              </span>
              <div class="size-8 rounded-full bg-[#000036] text-white text-xs font-bold flex items-center justify-center shadow-sm">
                <span>HR</span>
              </div>
            </div>
          </div>

          <!-- Main App Workspace (Sidebar + Dynamic Content) -->
          <div class="grid grid-cols-12 min-h-[460px]">
            
            <!-- Sidebar Kiri -->
            <div class="hidden sm:flex col-span-3 sm:col-span-3 lg:col-span-3 border-r border-[#E5E7EB] bg-[#F8FAFC] p-4 flex-col justify-between">
              <div class="space-y-1 text-xs font-medium text-[#5B6B84]">
                <div class="text-[10px] font-mono uppercase tracking-wider text-slate-400 px-3 py-1 mb-1">Navigasi Utama</div>
                
                <a href="#hero" class="flex items-center gap-2.5 px-3 py-2 rounded-[6px] bg-[#EAF1FF] text-[#075AD2] font-semibold">
                  <svg class="size-4" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z"/>
                  </svg>
                  <span>Ringkasan Layanan</span>
                </a>

                <a href="#hero" onclick="document.getElementById('cell-phone').focus();" class="flex items-center gap-2.5 px-3 py-2 rounded-[6px] hover:bg-white hover:text-[#000036] transition-colors">
                  <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="5" y="2" width="14" height="20" rx="2"/>
                    <line x1="12" y1="18" x2="12" y2="18.01"/>
                  </svg>
                  <span>Pulsa &amp; Data</span>
                </a>

                <a href="#hero" onclick="document.getElementById('cell-phone').focus();" class="flex items-center gap-2.5 px-3 py-2 rounded-[6px] hover:bg-white hover:text-[#000036] transition-colors">
                  <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M13 2L3 14h8l-1 8 10-12h-8l1-8z"/>
                  </svg>
                  <span>Token Listrik PLN</span>
                </a>

                <a href="/produk/saas" class="flex items-center gap-2.5 px-3 py-2 rounded-[6px] hover:bg-white hover:text-[#000036] transition-colors">
                  <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
                  </svg>
                  <span>Mutasi &amp; Kasir SaaS</span>
                </a>

                <a href="/produk/market" class="flex items-center gap-2.5 px-3 py-2 rounded-[6px] hover:bg-white hover:text-[#000036] transition-colors">
                  <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M18 20V10M12 20V4M6 20v-6"/>
                  </svg>
                  <span>Data Saham &amp; Pasar</span>
                </a>
              </div>

              <!-- Sidebar Footer Info -->
              <div class="pt-4 border-t border-[#E5E7EB] text-[10px] text-[#5B6B84] font-mono">
                <p class="font-bold text-[#000036]">PT UNIFRAS DIGITAL EKOSISTEM</p>
                <p>Status: Production Engine</p>
              </div>
            </div>

            <!-- Content Area Kanan (Cards + Realtime Transaction Table) -->
            <div class="col-span-12 sm:col-span-9 lg:col-span-9 p-5 sm:p-6 bg-white flex flex-col justify-between gap-5">
              
              <!-- Top Metrics (2 Cards: Gateway Channels & Volume Growth) -->
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                <!-- Card 1: Channel Status -->
                <div class="rounded-[10px] border border-[#E5E7EB] bg-[#F8FAFC] p-4 flex flex-col justify-between">
                  <div class="flex items-center justify-between mb-2">
                    <span class="text-[11px] font-semibold text-[#000036]">Status Jalur Operator Seluler</span>
                    <span class="text-[10px] font-mono text-[#12805C] bg-[#12805C]/10 px-2 py-0.5 rounded font-bold">99.8% Sukses</span>
                  </div>
                  <div class="grid grid-cols-2 gap-2 text-xs font-mono">
                    <div class="bg-white p-2 rounded border border-[#E5E7EB]">
                      <span class="text-[10px] text-[#5B6B84] block">Telkomsel</span>
                      <span class="font-bold text-[#000036]">280ms • Online</span>
                    </div>
                    <div class="bg-white p-2 rounded border border-[#E5E7EB]">
                      <span class="text-[10px] text-[#5B6B84] block">Indosat</span>
                      <span class="font-bold text-[#000036]">310ms • Online</span>
                    </div>
                    <div class="bg-white p-2 rounded border border-[#E5E7EB]">
                      <span class="text-[10px] text-[#5B6B84] block">XL Axiata</span>
                      <span class="font-bold text-[#000036]">295ms • Online</span>
                    </div>
                    <div class="bg-white p-2 rounded border border-[#E5E7EB]">
                      <span class="text-[10px] text-[#5B6B84] block">PLN Prabayar</span>
                      <span class="font-bold text-[#000036]">420ms • Online</span>
                    </div>
                  </div>
                </div>

                <!-- Card 2: Growth Volume -->
                <div class="rounded-[10px] border border-[#E5E7EB] bg-[#F8FAFC] p-4 flex flex-col justify-between">
                  <div class="flex items-center justify-between mb-2">
                    <span class="text-[11px] font-semibold text-[#000036]">Volume Transaksi Harian</span>
                    <span class="text-[10px] font-mono text-[#075AD2] bg-[#EAF1FF] px-2 py-0.5 rounded font-bold">+18.4% Hari Ini</span>
                  </div>
                  <!-- Volume Bar Chart Indicator -->
                  <div class="pt-2">
                    <div class="flex items-end justify-between gap-2 h-14 px-1">
                      <div class="flex-1 bg-[#075AD2]/25 rounded-t h-[50%]"></div>
                      <div class="flex-1 bg-[#075AD2]/40 rounded-t h-[70%]"></div>
                      <div class="flex-1 bg-[#075AD2]/30 rounded-t h-[55%]"></div>
                      <div class="flex-1 bg-[#075AD2]/60 rounded-t h-[85%]"></div>
                      <div class="flex-1 bg-[#075AD2] rounded-t h-[95%]"></div>
                    </div>
                    <div class="flex justify-between text-[9px] font-mono text-[#5B6B84] pt-1.5 px-1">
                      <span>SEN</span><span>SEL</span><span>RAB</span><span>KAM</span><span>JUM</span>
                    </div>
                  </div>
                </div>

              </div>

              <!-- Lower Section: Realtime Live Settlement Table -->
              <div class="rounded-[10px] border border-[#E5E7EB] overflow-hidden">
                <div class="bg-[#F8FAFC] px-4 py-2.5 border-b border-[#E5E7EB] flex items-center justify-between">
                  <div class="flex items-center gap-2">
                    <span class="size-2 rounded-full bg-[#12805C] animate-pulse"></span>
                    <span class="text-xs font-semibold text-[#000036]">Daftar Transaksi Terbaru (Live Settlement)</span>
                  </div>
                  <span class="text-[10px] font-mono text-[#5B6B84]">Konfirmasi Instan 24 Jam</span>
                </div>

                <div class="divide-y divide-[#E5E7EB] text-xs font-mono">
                  <!-- Row 1 -->
                  <div class="px-4 py-2.5 flex items-center justify-between hover:bg-[#F8FAFC] transition-colors">
                    <div class="flex items-center gap-3">
                      <span class="text-[10px] text-[#5B6B84] w-14">2 dtk lalu</span>
                      <span class="text-[#000036] font-semibold">0812-8891-xxxx</span>
                      <span class="text-[#5B6B84] hidden sm:inline">Telkomsel 25.000</span>
                    </div>
                    <div class="flex items-center gap-3">
                      <span class="font-bold text-[#000036]">Rp 25.170</span>
                      <span class="text-[9px] px-2 py-0.5 rounded bg-[#12805C]/15 text-[#12805C] font-sans font-bold">Approved</span>
                    </div>
                  </div>

                  <!-- Row 2 -->
                  <div class="px-4 py-2.5 flex items-center justify-between hover:bg-[#F8FAFC] transition-colors">
                    <div class="flex items-center gap-3">
                      <span class="text-[10px] text-[#5B6B84] w-14">14 dtk lalu</span>
                      <span class="text-[#000036] font-semibold">0857-1920-xxxx</span>
                      <span class="text-[#5B6B84] hidden sm:inline">Indosat 50.000</span>
                    </div>
                    <div class="flex items-center gap-3">
                      <span class="font-bold text-[#000036]">Rp 49.900</span>
                      <span class="text-[9px] px-2 py-0.5 rounded bg-[#12805C]/15 text-[#12805C] font-sans font-bold">Approved</span>
                    </div>
                  </div>

                  <!-- Row 3 -->
                  <div class="px-4 py-2.5 flex items-center justify-between hover:bg-[#F8FAFC] transition-colors">
                    <div class="flex items-center gap-3">
                      <span class="text-[10px] text-[#5B6B84] w-14">42 dtk lalu</span>
                      <span class="text-[#000036] font-semibold">1402-9912-xxxx</span>
                      <span class="text-[#5B6B84] hidden sm:inline">Token PLN 100k</span>
                    </div>
                    <div class="flex items-center gap-3">
                      <span class="font-bold text-[#000036]">Rp 100.000</span>
                      <span class="text-[9px] px-2 py-0.5 rounded bg-[#12805C]/15 text-[#12805C] font-sans font-bold">Approved</span>
                    </div>
                  </div>

                  <!-- Row 4 -->
                  <div class="px-4 py-2.5 flex items-center justify-between hover:bg-[#F8FAFC] transition-colors">
                    <div class="flex items-center gap-3">
                      <span class="text-[10px] text-[#5B6B84] w-14">1 mnt lalu</span>
                      <span class="text-[#000036] font-semibold">0878-3310-xxxx</span>
                      <span class="text-[#5B6B84] hidden sm:inline">XL Axiata 10.000</span>
                    </div>
                    <div class="flex items-center gap-3">
                      <span class="font-bold text-[#000036]">Rp 10.350</span>
                      <span class="text-[9px] px-2 py-0.5 rounded bg-[#12805C]/15 text-[#12805C] font-sans font-bold">Approved</span>
                    </div>
                  </div>
                </div>
              </div>

            </div>

          </div>

        </div>

      </div>

    </section>

    <!-- ============================================================
         3. SOCIAL PROOF LOGO STRIP (Infinite Marquee Ticker)
            Persis di bawah dashboard seperti di Screenshot Tokenforge!
            Menampilkan logo telco & bank utama berputar horizontal halus.
         ============================================================ -->
    <section class="bg-white py-12 px-4 border-b border-[#E5E7EB] overflow-hidden relative">
      <div class="max-w-6xl mx-auto text-center mb-6">
        <span class="text-[11px] font-semibold uppercase tracking-widest text-[#5B6B84]">
          Mendukung Seluruh Operator Telekomunikasi dan Jalur Pembayaran Nasional
        </span>
      </div>

      <!-- Infinite Marquee Track with Left & Right Gradient Mask -->
      <div class="relative w-full overflow-hidden">
        <div class="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-white to-transparent z-10"></div>
        <div class="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-white to-transparent z-10"></div>

        <div class="marquee-track flex items-center gap-12 sm:gap-16 select-none py-2 text-slate-400 font-semibold text-sm">
          <!-- Loop Group 1 -->
          <span class="hover:text-[#000036] transition-colors tracking-tight flex items-center gap-2">
            <span class="size-2 rounded-full bg-red-500"></span> Telkomsel
          </span>
          <span class="hover:text-[#000036] transition-colors tracking-tight flex items-center gap-2">
            <span class="size-2 rounded-full bg-amber-500"></span> Indosat Ooredoo
          </span>
          <span class="hover:text-[#000036] transition-colors tracking-tight flex items-center gap-2">
            <span class="size-2 rounded-full bg-blue-600"></span> XL Axiata
          </span>
          <span class="hover:text-[#000036] transition-colors tracking-tight flex items-center gap-2">
            <span class="size-2 rounded-full bg-sky-500"></span> PLN Persero
          </span>
          <span class="hover:text-[#000036] transition-colors tracking-tight flex items-center gap-2">
            <span class="size-2 rounded-full bg-pink-500"></span> Smartfren
          </span>
          <span class="hover:text-[#000036] transition-colors tracking-tight flex items-center gap-2">
            <span class="size-2 rounded-full bg-purple-600"></span> Tri Indonesia
          </span>
          <span class="hover:text-[#000036] transition-colors tracking-tight flex items-center gap-2 font-bold text-[#000036]">
            QRIS (Bank Indonesia)
          </span>
          <span class="hover:text-[#000036] transition-colors tracking-tight">Bank Central Asia (BCA)</span>
          <span class="hover:text-[#000036] transition-colors tracking-tight">Bank Mandiri</span>
          <span class="hover:text-[#000036] transition-colors tracking-tight">Bank Rakyat Indonesia (BRI)</span>
          <span class="hover:text-[#000036] transition-colors tracking-tight">Bank Negara Indonesia (BNI)</span>

          <!-- Loop Group 2 (Duplicate for Seamless Loop) -->
          <span class="hover:text-[#000036] transition-colors tracking-tight flex items-center gap-2">
            <span class="size-2 rounded-full bg-red-500"></span> Telkomsel
          </span>
          <span class="hover:text-[#000036] transition-colors tracking-tight flex items-center gap-2">
            <span class="size-2 rounded-full bg-amber-500"></span> Indosat Ooredoo
          </span>
          <span class="hover:text-[#000036] transition-colors tracking-tight flex items-center gap-2">
            <span class="size-2 rounded-full bg-blue-600"></span> XL Axiata
          </span>
          <span class="hover:text-[#000036] transition-colors tracking-tight flex items-center gap-2">
            <span class="size-2 rounded-full bg-sky-500"></span> PLN Persero
          </span>
          <span class="hover:text-[#000036] transition-colors tracking-tight flex items-center gap-2">
            <span class="size-2 rounded-full bg-pink-500"></span> Smartfren
          </span>
          <span class="hover:text-[#000036] transition-colors tracking-tight flex items-center gap-2">
            <span class="size-2 rounded-full bg-purple-600"></span> Tri Indonesia
          </span>
          <span class="hover:text-[#000036] transition-colors tracking-tight flex items-center gap-2 font-bold text-[#000036]">
            QRIS (Bank Indonesia)
          </span>
          <span class="hover:text-[#000036] transition-colors tracking-tight">Bank Central Asia (BCA)</span>
          <span class="hover:text-[#000036] transition-colors tracking-tight">Bank Mandiri</span>
          <span class="hover:text-[#000036] transition-colors tracking-tight">Bank Rakyat Indonesia (BRI)</span>
          <span class="hover:text-[#000036] transition-colors tracking-tight">Bank Negara Indonesia (BNI)</span>
        </div>
      </div>
    </section>

    <!-- ============================================================
         4. EKOSISTEM UTAMA — Pinned Scroll Showcase (Sticky-Scroll Lock)
            Section mengunci (pin) saat discroll, menampilkan 3 pilar ekosistem
            bergantian dengan transisi cross-fade lembut, lalu membuka scroll ke bawah!
         ============================================================ -->
    <section id="ekosistem" class="scroll-showcase-container relative bg-[#F2F4F8] text-[#000036] py-12">
      
      <!-- Sticky Container yang terkunci di tengah layar saat di-scroll -->
      <div class="sticky top-20 sm:top-24 max-w-6xl mx-auto px-4 sm:px-6 h-[calc(100vh-6rem)] max-h-[780px] flex flex-col justify-between" id="pinned-showcase">
        
        <!-- Section Header (Generous Room, Clean Typography) -->
        <div class="mb-8 pt-2 reveal-on-scroll">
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
        <div class="flex-1 flex flex-col md:flex-row gap-8 items-center min-h-0 pb-6 reveal-on-scroll">
          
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
                  <a href="#hero-quick-form" onclick="document.getElementById('cell-phone').focus();" class="inline-flex items-center rounded-[6px] bg-[#075AD2] text-white hover:bg-[#064cb3] text-xs font-medium px-3.5 py-1.5 transition-colors">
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
         5. ROUTE RADAR & 3D DOT GLOBE (Tokenforge Light Surface)
         ============================================================ -->
    <section class="bg-[#F2F4F8] py-24 px-4 relative border-t border-[#E5E7EB]" id="radar">
      <div class="container-max max-w-6xl mx-auto">
        
        <div class="mb-12 reveal-on-scroll">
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
         6. TATA KELOLA & KEPATUHAN (Crisp White Surface)
         ============================================================ -->
    <section class="bg-white py-24 px-4 relative border-t border-[#E5E7EB]" id="kredibilitas">
      <div class="container-max max-w-6xl mx-auto">
        
        <div class="mb-14 max-w-2xl reveal-on-scroll">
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
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 reveal-on-scroll">
          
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
         7. FAQ ACCORDION (Minimalist White Cards on #F2F4F8)
         ============================================================ -->
    <section class="bg-[#F2F4F8] py-24 px-4 relative border-t border-[#E5E7EB]" id="faq">
      <div class="container-max max-w-3xl mx-auto">
        
        <div class="text-center mb-12 reveal-on-scroll">
          <h2 class="text-2xl sm:text-3xl font-medium text-[#000036] tracking-tight mb-2">
            Pertanyaan yang Sering Diajukan
          </h2>
          <p class="text-[#5B6B84] text-xs sm:text-sm max-w-lg mx-auto">
            Semua yang perlu Anda ketahui mengenai operasional ekosistem, transaksi pulsa grosir, dan perlindungan privasi.
          </p>
        </div>

        <div class="flex flex-col gap-3 reveal-on-scroll">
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
              Cukup masukkan nomor ponsel pada kolom pencarian di dashboard UnifrasCell. Sistem akan otomatis mendeteksi operator Anda, menampilkan pilihan nominal beserta harga grosir terkini, dan menyediakan opsi pembayaran instan menggunakan QRIS maupun transfer bank dengan konfirmasi instan detik ini juga.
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
         8. FINAL CTA BANNER (Deep Midnight Navy #000036)
         ============================================================ -->
    <section class="py-20 px-4 bg-[#F2F4F8]" id="cta">
      <div class="container-max max-w-5xl mx-auto reveal-on-scroll">
        <div class="rounded-[16px] bg-[#000036] text-white p-12 sm:p-16 text-center shadow-2xl">
          <div class="max-w-2xl mx-auto">
            <h2 class="text-2xl sm:text-3xl md:text-4xl font-medium tracking-tight leading-tight mb-3">
              Mulai Transaksi Digital yang Cepat &amp; Transparan.
            </h2>
            <p class="text-slate-300 text-xs sm:text-sm leading-relaxed mb-8">
              Nikmati kemudahan transaksi pulsa grosir, paket data nasional, dan token PLN dengan konfirmasi instan 24 jam nonstop tanpa biaya tersembunyi.
            </p>
            <div class="flex flex-wrap items-center justify-center gap-3.5">
              <a href="#hero-quick-form" class="inline-flex items-center justify-center rounded-[8px] bg-white text-[#075AD2] hover:bg-slate-100 text-xs font-semibold px-5 py-2.5 shadow-md transition-all active:scale-[0.98]">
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
  <script src="/js/lenis.min.js"></script>
  <script type="module" src="/js/globe.js" defer></script>
  <script src="/js/app.js" defer></script>
</body>
</html>`;

fs.writeFileSync(INDEX_PATH, HTML_CONTENT, 'utf8');
console.log('Berhasil menulis public/index.html dengan Tokenforge Hero 1:1, UnifrasCell Dashboard Mockup, Marquee Loop, dan Lenis Smooth Momentum Scroll!');
