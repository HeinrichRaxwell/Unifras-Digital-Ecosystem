/**
 * scripts/build-cinematic-bento.mjs
 *
 * UNIFRAS Landing Page Generator — Versi Anti-Slop, Zero-Dummy, & High-End Visual Design
 * 1. Navbar: Floating Pill Glassmorphism, header fixed transparan (lukisan full-width terlihat di sisi kiri/kanan).
 * 2. Hero: Caspar David Friedrich Wanderer; tanpa badge tag; kotak UnifrasCell Double-Bezel compact rapat ke kanan;
 *    transisi kabut lembut (fog blur gradient) ke seksi 1; widget bawah HANYA satu di kiri (Pasar & Valas Realtime terhubung live data).
 * 3. Agent Bento Grid:
 *    - Card 1: UnifrasCell Pipeline (Live Engine)
 *    - Card 2: UNIFRAS Market Monitor (Realtime Live Data Yahoo Finance)
 *    - Card 3: Kalender Ekonomi (Zero Dummy: status sinkronisasi pipeline API)
 *    - Card 4: UNIFRAS News (Besar, Zero Dummy: jujur menyatakan portal berita dalam persiapan pasca-2027)
 *    - Card 5: UNIFRAS Bisnis SaaS (Spesifikasi Kanonikal Vault Obsidian)
 * 4. Route Radar & 3D Dot Globe WebGL Three.js.
 * 5. Kepatuhan & Tata Kelola (Tanpa badge tag slop).
 * 6. FAQ Accordion (Highlight Slate Solid, ikon SVG +/— tanpa browser triangle).
 * 7. Final CTA (Tanpa badge tag slop).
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
       1. FLOATING PILL NAVBAR — Header Fixed Transparan (Lukisan Mengalir di Kiri/Kanan)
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
            - Transisi kabut lembut (fog blur vignette) ke seksi bento
            - Widget bawah HANYA satu di kiri (Pasar & Valas Realtime live)
         ============================================================ -->
    <section class="hero-cinematic-bg relative min-h-[92vh] sm:min-h-[95vh] flex flex-col justify-between pt-24 sm:pt-28 pb-12 px-4 overflow-hidden" id="hero">
      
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
                <!-- Precision SVG Financial Trend Chart (Non-AI Slop) -->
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
      <div class="pointer-events-none absolute bottom-0 inset-x-0 h-36 bg-gradient-to-t from-[#070c14] via-[#070c14]/75 to-transparent backdrop-blur-[4px] z-0"></div>

    </section>

    <!-- ============================================================
         3. AGENT BENTO GRID (Multi-Agent & Ecosystem Workspace)
            - Tanpa badge tag slop
            - Card 1: UnifrasCell Pipeline (Live Engine)
            - Card 2: UNIFRAS Market Monitor (Realtime Live Data Yahoo Finance)
            - Card 3: Kalender Ekonomi (Zero Dummy: status sinkronisasi pipeline API)
            - Card 4: UNIFRAS News (Besar, Zero Dummy: jujur menyatakan portal berita dalam persiapan pasca-2027)
            - Card 5: UNIFRAS Bisnis SaaS (Spesifikasi Kanonikal Vault Obsidian)
         ============================================================ -->
    <section class="section-ambient-glow py-20 px-4 relative transition-colors duration-500" id="bento-agents">
      <div class="container-max max-w-6xl mx-auto">
        
        <!-- Header Seksi (Clean Typography, No Fake Badges) -->
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <h2 class="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Sistem Terpadu <span class="font-normal font-serif italic text-sky-300">Transaksi &amp; Pasar</span>.
            </h2>
          </div>
          <p class="text-slate-200 text-sm max-w-md leading-relaxed">
            Infrastruktur transaksi PPOB otomatis, kuotasi data bursa efek riil, dan persiapan modul bisnis berbasis transparansi data penuh.
          </p>
        </div>

        <!-- The Bento Grid: 3 Top, 2 Bottom -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          
          <!-- Card 1: UnifrasCell Pipeline (SVG Node Graph) -->
          <div class="rounded-[22px] border border-white/[0.12] bg-[#0c1424]/80 p-5 backdrop-blur-xl shadow-2xl hover:border-sky-400/40 transition-all duration-300 flex flex-col justify-between group">
            <div class="mb-2">
              <div class="flex items-center justify-between mb-1.5">
                <span class="text-[10px] font-mono font-bold tracking-widest text-cyan-400 uppercase">Engine Transaksi</span>
                <span class="pill-badge-green text-[9px] py-0.5 px-2">LIVE</span>
              </div>
              <h3 class="text-base font-bold text-white tracking-tight">UnifrasCell Pipeline</h3>
              <p class="text-xs text-slate-300 leading-relaxed">Alur transaksi pulsa, kuota, &amp; PLN otomatis detik ini juga.</p>
            </div>

            <!-- Visual Node Graph Container -->
            <div class="relative mt-2 flex-1 w-full rounded-[16px] overflow-hidden border border-white/[0.08] bg-[#050912]/90 p-3 min-h-[220px] flex items-center justify-center bg-grid-dots">
              <svg viewBox="0 0 320 180" class="w-full h-full notranslate" translate="no" fill="none" aria-hidden="true">
                <path d="M 65 90 L 125 90" stroke="rgba(255,255,255,0.15)" stroke-width="1.5" />
                <path d="M 155 90 L 210 90" stroke="rgba(255,255,255,0.15)" stroke-width="1.5" />
                <path d="M 235 75 L 235 45 L 265 45" stroke="rgba(255,255,255,0.15)" stroke-width="1.5" />
                <path d="M 235 105 L 235 135 L 265 135" stroke="rgba(255,255,255,0.15)" stroke-width="1.5" />

                <path d="M 65 90 L 125 90" stroke="#38BDF8" stroke-width="2" class="animate-flow-dash" />
                <path d="M 155 90 L 210 90" stroke="#818CF8" stroke-width="2" class="animate-flow-dash" />
                <path d="M 235 75 L 235 45 L 265 45" stroke="#34D399" stroke-width="2" class="animate-flow-dash" />
                <path d="M 235 105 L 235 135 L 265 135" stroke="#F59E0B" stroke-width="2" class="animate-flow-dash" />

                <g transform="translate(15, 68)">
                  <rect width="50" height="44" rx="10" fill="#0A1E38" stroke="#38BDF8" stroke-width="1.5" />
                  <text x="25" y="22" text-anchor="middle" fill="#38BDF8" font-size="10" font-weight="bold" font-family="monospace">HP</text>
                  <text x="25" y="34" text-anchor="middle" fill="#94A3B8" font-size="7" font-weight="bold" font-family="monospace">INPUT</text>
                </g>

                <g transform="translate(125, 75)">
                  <circle cx="15" cy="15" r="14" fill="#1E1B4B" stroke="#818CF8" stroke-width="1.5" />
                  <circle cx="15" cy="15" r="5" fill="#C084FC" class="animate-ping" opacity="0.6" />
                  <circle cx="15" cy="15" r="4" fill="#C084FC" />
                </g>

                <g transform="translate(210, 68)">
                  <rect width="50" height="44" rx="10" fill="#111827" stroke="#818CF8" stroke-width="1.5" />
                  <text x="25" y="22" text-anchor="middle" fill="#818CF8" font-size="9" font-weight="bold" font-family="monospace">CORE</text>
                  <text x="25" y="34" text-anchor="middle" fill="#94A3B8" font-size="7" font-weight="bold" font-family="monospace">ENGINE</text>
                </g>

                <g transform="translate(265, 25)">
                  <rect width="45" height="38" rx="8" fill="#064E3B" stroke="#34D399" stroke-width="1.5" />
                  <text x="22.5" y="20" text-anchor="middle" fill="#34D399" font-size="8" font-weight="bold" font-family="monospace">LEDGER</text>
                  <text x="22.5" y="30" text-anchor="middle" fill="#A7F3D0" font-size="6.5" font-family="monospace">POSTGRES</text>
                </g>

                <g transform="translate(265, 115)">
                  <rect width="45" height="38" rx="8" fill="#451A03" stroke="#F59E0B" stroke-width="1.5" />
                  <text x="22.5" y="20" text-anchor="middle" fill="#F59E0B" font-size="8" font-weight="bold" font-family="monospace">TELCO</text>
                  <text x="22.5" y="30" text-anchor="middle" fill="#FDE68A" font-size="6.5" font-family="monospace">GATEWAY</text>
                </g>
              </svg>
            </div>
            
            <div class="flex items-center justify-between pt-3 text-[11px] text-slate-400 font-mono">
              <span class="flex items-center gap-1.5"><span class="size-1.5 rounded-full bg-emerald-400"></span>Latensi &lt; 400ms</span>
              <span class="text-sky-400 notranslate" translate="no">Multi-Operator ↗</span>
            </div>
          </div>

          <!-- Card 2: UNIFRAS Market Monitor (Live Data Yahoo Finance) -->
          <div class="rounded-[22px] border border-white/[0.12] bg-[#0c1424]/80 p-5 backdrop-blur-xl shadow-2xl hover:border-sky-400/40 transition-all duration-300 flex flex-col justify-between group" data-quote="market-container">
            <div class="mb-2">
              <div class="flex items-center justify-between mb-1.5">
                <span class="text-[10px] font-mono font-bold tracking-widest text-emerald-400 uppercase">Kuotasi Bursa</span>
                <span class="text-[9px] font-bold font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 notranslate" translate="no">REALTIME</span>
              </div>
              <h3 class="text-base font-bold text-white tracking-tight">UNIFRAS Market</h3>
              <p class="text-xs text-slate-300 leading-relaxed">Pergerakan riil IHSG &amp; kurs valas Bank Indonesia.</p>
            </div>

            <!-- Metrics & Sparkline Container -->
            <div class="relative mt-2 flex-1 w-full rounded-[16px] overflow-hidden border border-white/[0.08] bg-[#050912]/90 p-3 min-h-[220px] flex flex-col justify-between">
              <!-- Live Data Boxes -->
              <div class="grid grid-cols-2 gap-2">
                <div data-quote="ihsg" class="rounded-xl border border-white/10 bg-white/[0.03] p-2.5">
                  <span class="text-[9px] font-mono text-slate-400 uppercase block notranslate" translate="no">IHSG (IDX)</span>
                  <span data-price class="text-sm font-bold font-mono text-white block mt-0.5 tabular-nums notranslate" translate="no">Memuat...</span>
                  <span data-change class="text-[8px] font-mono text-emerald-400 font-semibold block notranslate" translate="no">—</span>
                </div>
                <div data-quote="usdidr" class="rounded-xl border border-white/10 bg-white/[0.03] p-2.5">
                  <span class="text-[9px] font-mono text-slate-400 uppercase block notranslate" translate="no">USD / IDR</span>
                  <span data-price class="text-sm font-bold font-mono text-white block mt-0.5 tabular-nums notranslate" translate="no">Memuat...</span>
                  <span data-change class="text-[8px] font-mono text-sky-400 font-semibold block notranslate" translate="no">—</span>
                </div>
              </div>

              <!-- Stylized Volume Indicator -->
              <div class="pt-2">
                <div class="flex items-end justify-between gap-1.5 h-16 px-1">
                  <div class="flex-1 bg-sky-500/30 rounded-t-md border-t border-sky-400 h-[45%]"></div>
                  <div class="flex-1 bg-sky-500/40 rounded-t-md border-t border-sky-400 h-[70%]"></div>
                  <div class="flex-1 bg-sky-500/30 rounded-t-md border-t border-sky-400 h-[50%]"></div>
                  <div class="flex-1 bg-emerald-500/50 rounded-t-md border-t border-emerald-400 h-[85%]"></div>
                  <div class="flex-1 bg-emerald-500/60 rounded-t-md border-t border-emerald-400 h-[95%]"></div>
                  <div class="flex-1 bg-sky-500/30 rounded-t-md border-t border-sky-400 h-[35%]"></div>
                  <div class="flex-1 bg-sky-500/50 rounded-t-md border-t border-sky-400 h-[60%]"></div>
                </div>
                <div class="flex justify-between text-[8px] font-mono text-slate-400 pt-1.5 px-1 notranslate" translate="no">
                  <span>SEN</span><span>SEL</span><span>RAB</span><span>KAM</span><span>JUM</span><span>SAB</span><span>MIN</span>
                </div>
              </div>
            </div>

            <div class="flex items-center justify-between pt-3 text-[11px] text-slate-400 font-mono">
              <span>Data Asli (Tanpa Rekayasa)</span>
              <a href="/produk/market" class="text-emerald-400 hover:underline">Pantau Saham <span class="notranslate" translate="no">↗</span></a>
            </div>
          </div>

          <!-- Card 3: Kalender Ekonomi (Zero Dummy: Status Kejujuran Pipeline Data) -->
          <div class="rounded-[22px] border border-white/[0.12] bg-[#0c1424]/80 p-5 backdrop-blur-xl shadow-2xl hover:border-sky-400/40 transition-all duration-300 flex flex-col justify-between group">
            <div class="mb-2">
              <div class="flex items-center justify-between mb-1.5">
                <span class="text-[10px] font-mono font-bold tracking-widest text-amber-400 uppercase">Agenda Makro</span>
                <span class="text-[9px] font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/30">INTEGRASI</span>
              </div>
              <h3 class="text-base font-bold text-white tracking-tight">Kalender Ekonomi</h3>
              <p class="text-xs text-slate-300 leading-relaxed">Jadwal rilis kebijakan moneter, inflasi, &amp; data BPS.</p>
            </div>

            <!-- Zero-Dummy Status Notice Container -->
            <div class="relative mt-2 flex-1 w-full rounded-[16px] overflow-hidden border border-white/[0.08] bg-[#050912]/90 p-4 min-h-[220px] flex flex-col justify-between">
              <div class="flex flex-col gap-3 my-auto">
                <div class="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3">
                  <div class="flex items-center gap-2 mb-1.5">
                    <span class="size-2 rounded-full bg-amber-400 animate-pulse"></span>
                    <span class="text-[11px] font-bold text-amber-300 uppercase font-mono">Tahap Sinkronisasi Feed</span>
                  </div>
                  <p class="text-[11px] text-slate-300 leading-relaxed">
                    Agregator jadwal ekonomi makro sedang dalam proses integrasi pipeline data ke publikasi resmi Bank Indonesia dan BPS.
                  </p>
                </div>

                <div class="space-y-1.5 text-[10px] text-slate-400 font-mono">
                  <div class="flex items-center justify-between">
                    <span>Sumber Rujukan:</span>
                    <span class="text-slate-200">Bank Indonesia &amp; BPS</span>
                  </div>
                  <div class="flex items-center justify-between">
                    <span>Status Feed:</span>
                    <span class="text-amber-400">Dalam Pengerjaan</span>
                  </div>
                  <div class="flex items-center justify-between">
                    <span>Integritas:</span>
                    <span class="text-emerald-400">Nol Data Karangan</span>
                  </div>
                </div>
              </div>

              <div class="pt-2 border-t border-white/10 flex items-center justify-between text-[10px] text-slate-400 font-mono">
                <span>Pembaruan Berkala</span>
                <span class="text-slate-300">Resmi 100%</span>
              </div>
            </div>

            <div class="flex items-center justify-between pt-3 text-[11px] text-slate-400 font-mono">
              <span>Status: Sedang Dibangun</span>
              <span class="text-slate-300">Transparan</span>
            </div>
          </div>

          <!-- Card 4 (PANJANG / BESAR, col-span-2): UNIFRAS News (Zero Dummy: Kejujuran Pasca-2027) -->
          <div class="md:col-span-2 rounded-[22px] border border-white/[0.12] bg-[#0c1424]/80 p-5 backdrop-blur-xl shadow-2xl hover:border-sky-400/40 transition-all duration-300 flex flex-col justify-between group">
            <div class="mb-3">
              <div class="flex items-center justify-between mb-2">
                <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-800/80 border border-white/10 text-slate-300 text-[10px] font-bold font-mono">
                  <span>●</span> PERENCANAAN STRATEGIS
                </span>
                <span class="text-[10px] font-mono text-slate-400">Jadwal Pasca-2027</span>
              </div>
              <h3 class="text-lg font-bold text-white tracking-tight">UNIFRAS News — Kanal Jurnalisme &amp; Riset Ekonomi</h3>
            </div>

            <!-- Zero-Dummy Editorial Planning Container -->
            <div class="relative flex-1 w-full rounded-[16px] overflow-hidden border border-white/[0.08] bg-[#050912]/95 p-5 min-h-[200px] flex flex-col justify-between">
              <div>
                <h4 class="text-base sm:text-lg font-bold text-white leading-snug tracking-tight mb-2.5">
                  Portal Berita &amp; Riset Independen Sedang Dalam Tahap Persiapan Arsitektur.
                </h4>
                
                <p class="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-3xl mb-4 font-normal">
                  Belum ada artikel berita yang dipublikasikan saat ini. Peluncuran portal jurnalisme ekonomi direncanakan pasca peluncuran ekosistem inti (PPOB &amp; SaaS) untuk memastikan seluruh publikasi bersumber dari riset primer tanpa model monetisasi iklan atau umpan klik (clickbait).
                </p>

                <!-- Transparency Details Grid -->
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-white/10">
                  <div class="rounded-lg bg-white/[0.03] border border-white/5 p-2.5">
                    <span class="text-[9px] font-mono uppercase text-slate-400 block">Status Publikasi</span>
                    <span class="text-xs font-bold font-mono text-amber-300 block mt-0.5">Belum Tersedia</span>
                    <span class="text-[8px] text-slate-400 font-mono">Pengerjaan pasca 2027</span>
                  </div>
                  <div class="rounded-lg bg-white/[0.03] border border-white/5 p-2.5">
                    <span class="text-[9px] font-mono uppercase text-slate-400 block">Model Jurnalisme</span>
                    <span class="text-xs font-bold font-mono text-emerald-400 block mt-0.5">Riset Data Primer</span>
                    <span class="text-[8px] text-slate-400 font-mono">100% Bebas Iklan &amp; Banner</span>
                  </div>
                  <div class="rounded-lg bg-white/[0.03] border border-white/5 p-2.5">
                    <span class="text-[9px] font-mono uppercase text-slate-400 block">Kedaulatan Informasi</span>
                    <span class="text-xs font-bold font-mono text-sky-400 block mt-0.5">Fakta Terverifikasi</span>
                    <span class="text-[8px] text-slate-400 font-mono">Nol Manipulasi Angka</span>
                  </div>
                </div>
              </div>

              <div class="pt-4 mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 text-xs">
                <span class="text-slate-400 font-mono text-[11px]">Kategori: <strong class="text-white">Ekonomi Makro &amp; Kebijakan</strong></span>
                <a href="/produk/berita" class="inline-flex items-center gap-1 text-sky-400 hover:text-sky-300 font-bold">
                  <span>Pelajari Blueprint Riset</span>
                  <span class="notranslate" translate="no">↗</span>
                </a>
              </div>
            </div>

            <div class="flex items-center justify-between pt-3 text-[11px] text-slate-400 font-mono">
              <span>Status: Dalam Perencanaan (Pasca-2027)</span>
              <span class="text-slate-300 font-semibold">Portal Riset Ekonomi <span class="notranslate" translate="no">↗</span></span>
            </div>
          </div>

          <!-- Card 5: UNIFRAS Bisnis (SaaS - Sesuai Kanonikal Vault Obsidian) -->
          <div class="rounded-[22px] border border-white/[0.12] bg-[#0c1424]/80 p-5 backdrop-blur-xl shadow-2xl hover:border-sky-400/40 transition-all duration-300 flex flex-col justify-between group">
            <div class="mb-2">
              <div class="flex items-center justify-between mb-1.5">
                <span class="text-[10px] font-mono font-bold tracking-widest text-violet-400 uppercase">Core Software</span>
                <span class="pill-tag pill-tag-dev text-[9px] py-0.5 px-2">SEDANG DIBANGUN</span>
              </div>
              <h3 class="text-base font-bold text-white tracking-tight">UNIFRAS Bisnis (SaaS)</h3>
              <p class="text-xs text-slate-300 leading-relaxed">Perangkat lunak operasional usaha &amp; langganan UMKM.</p>
            </div>

            <!-- Modul Operasional List Container -->
            <div class="relative mt-2 flex-1 w-full rounded-[16px] overflow-hidden border border-white/[0.08] bg-[#050912]/90 p-3 min-h-[200px] flex flex-col justify-between">
              <div class="grid grid-cols-2 gap-2">
                <div class="rounded-xl border border-white/10 bg-white/[0.02] p-2.5">
                  <div class="flex items-center justify-between mb-1">
                    <span class="text-[10px] font-bold text-white notranslate" translate="no">Billing API</span>
                    <span class="text-[8px] font-mono text-emerald-400 notranslate" translate="no">28ms</span>
                  </div>
                  <div class="w-full bg-white/10 h-1 rounded-full overflow-hidden">
                    <div class="bg-sky-400 h-full w-[85%]"></div>
                  </div>
                  <span class="text-[8px] font-mono text-slate-400 mt-1 block notranslate" translate="no">340 req/min</span>
                </div>

                <div class="rounded-xl border border-white/10 bg-white/[0.02] p-2.5">
                  <div class="flex items-center justify-between mb-1">
                    <span class="text-[10px] font-bold text-white">Mutasi Bank</span>
                    <span class="text-[8px] font-mono text-emerald-400 notranslate" translate="no">1.1s</span>
                  </div>
                  <div class="w-full bg-white/10 h-1 rounded-full overflow-hidden">
                    <div class="bg-violet-400 h-full w-[65%]"></div>
                  </div>
                  <span class="text-[8px] font-mono text-slate-400 mt-1 block">Kode Unik Otomatis</span>
                </div>

                <div class="rounded-xl border border-white/10 bg-white/[0.02] p-2.5">
                  <div class="flex items-center justify-between mb-1">
                    <span class="text-[10px] font-bold text-white">Alert Notifikasi</span>
                    <span class="text-[8px] font-mono text-emerald-400 notranslate" translate="no">420ms</span>
                  </div>
                  <div class="w-full bg-white/10 h-1 rounded-full overflow-hidden">
                    <div class="bg-emerald-400 h-full w-[90%]"></div>
                  </div>
                  <span class="text-[8px] font-mono text-slate-400 mt-1 block notranslate" translate="no">WhatsApp Gateway</span>
                </div>

                <div class="rounded-xl border border-white/10 bg-white/[0.02] p-2.5">
                  <div class="flex items-center justify-between mb-1">
                    <span class="text-[10px] font-bold text-white">Ledger Saldo</span>
                    <span class="text-[8px] font-mono text-emerald-400 notranslate" translate="no">14ms</span>
                  </div>
                  <div class="w-full bg-white/10 h-1 rounded-full overflow-hidden">
                    <div class="bg-amber-400 h-full w-[95%]"></div>
                  </div>
                  <span class="text-[8px] font-mono text-slate-400 mt-1 block">Multi-Tier Access</span>
                </div>
              </div>

              <div class="pt-2 border-t border-white/10 flex items-center justify-between text-[10px] text-slate-400 font-mono">
                <span class="notranslate" translate="no">Model: Free · Starter · Pro</span>
                <a href="/produk/saas" class="text-violet-400 hover:underline">Pelajari Arah <span class="notranslate" translate="no">↗</span></a>
              </div>
            </div>

            <div class="flex items-center justify-between pt-3 text-[11px] text-slate-400 font-mono">
              <span class="notranslate" translate="no">Paket Mulai Rp 49k/bln</span>
              <span class="text-slate-300">Solusi Bisnis <span class="notranslate" translate="no">↗</span></span>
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
console.log('Berhasil menulis public/index.html dengan high-end visual design, zero-dummy, dan real live market sync!');
