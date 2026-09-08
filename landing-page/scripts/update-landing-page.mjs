/**
 * scripts/update-landing-page.mjs
 *
 * Full Cinematic Dark Bento & Pill Redesign for PT Unifras Digital Ekosistem.
 * Inspired by Route Radar / Travelynx UI (Modern Neo-SaaS Bento, Pill navigation,
 * Editorial Italic Serif pairing, and clean dark glassmorphism).
 */
import fs from 'node:fs';
import path from 'node:path';

const AKAR = path.resolve(import.meta.dirname, '..');
const INDEX_PATH = path.join(AKAR, 'public', 'index.html');

console.log('Menyusun Cinematic Dark Bento Landing Page...');

// SVG Diagram Arsitektur Ekosistem SuperApp untuk ScrollExpand
const ARCHITECTURE_SVG = `
<svg viewBox="0 0 1200 700" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-full h-full max-w-5xl object-contain select-none">
  <defs>
    <pattern id="archGrid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(59,69,116,0.22)" stroke-width="0.75"/>
    </pattern>
    <linearGradient id="coreGlow" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#3B4574"/>
      <stop offset="100%" stop-color="#141C38"/>
    </linearGradient>
    <linearGradient id="activeNodeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#1A284A"/>
      <stop offset="100%" stop-color="#0E162B"/>
    </linearGradient>
  </defs>

  <rect width="1200" height="700" fill="#0A1128"/>
  <rect width="1200" height="700" fill="url(#archGrid)"/>

  <!-- Radial Guide Rings -->
  <circle cx="600" cy="350" r="160" stroke="rgba(59,69,116,0.3)" stroke-dasharray="4 4" fill="none"/>
  <circle cx="600" cy="350" r="280" stroke="rgba(59,69,116,0.2)" stroke-dasharray="6 6" fill="none"/>

  <!-- Connection Lines with Data Streams -->
  <path d="M 600 350 C 450 350 350 260 260 210" stroke="#3B4574" stroke-width="2.5" stroke-dasharray="8 6" fill="none"/>
  <path d="M 600 350 C 750 350 850 260 940 210" stroke="#3B4574" stroke-width="2.5" stroke-dasharray="8 6" fill="none"/>
  <path d="M 600 350 C 450 350 350 440 260 490" stroke="rgba(59,69,116,0.6)" stroke-width="2" stroke-dasharray="6 6" fill="none"/>
  <path d="M 600 350 C 750 350 850 440 940 490" stroke="rgba(59,69,116,0.6)" stroke-width="2" stroke-dasharray="6 6" fill="none"/>

  <!-- Data Packets -->
  <circle r="4" fill="#FFBF00">
    <animateMotion path="M 600 350 C 450 350 350 260 260 210" dur="2.4s" repeatCount="indefinite"/>
  </circle>
  <circle r="3.5" fill="#96A0C6">
    <animateMotion path="M 600 350 C 750 350 850 260 940 210" dur="3.2s" repeatCount="indefinite"/>
  </circle>
  <circle r="3" fill="#6D79A8">
    <animateMotion path="M 600 350 C 450 350 350 440 260 490" dur="4s" repeatCount="indefinite"/>
  </circle>
  <circle r="3" fill="#6D79A8">
    <animateMotion path="M 600 350 C 750 350 850 440 940 490" dur="3.6s" repeatCount="indefinite"/>
  </circle>

  <!-- NODE 1: UNIFRASCELL (Top Left) -->
  <g transform="translate(100, 140)">
    <rect width="320" height="140" rx="16" fill="url(#activeNodeGrad)" stroke="#3B4574" stroke-width="1.5"/>
    <rect x="20" y="20" width="40" height="40" rx="10" fill="rgba(59,69,116,0.4)" stroke="#96A0C6" stroke-width="1"/>
    <path d="M 35 28 h 10 a 2 2 0 0 1 2 2 v 20 a 2 2 0 0 1 -2 2 h -10 a 2 2 0 0 1 -2 -2 v -20 a 2 2 0 0 1 2 -2 z" stroke="#FFFFFF" stroke-width="1.5" fill="none"/>
    <circle cx="40" cy="48" r="1" fill="#FFFFFF"/>
    
    <text x="72" y="36" fill="#FFFFFF" font-family="Inter, sans-serif" font-size="16" font-weight="700">UnifrasCell</text>
    <rect x="72" y="44" width="104" height="20" rx="10" fill="rgba(21,128,61,0.2)" stroke="#15803D" stroke-width="1"/>
    <text x="82" y="58" fill="#4ADE80" font-family="Inter, sans-serif" font-size="10" font-weight="600">AKTIF · TERSERVE</text>

    <text x="20" y="92" fill="#C2C9DF" font-family="Inter, sans-serif" font-size="12">Transaksi digital harian &amp; utilitas</text>
    <text x="20" y="114" fill="#96A0C6" font-family="Inter, sans-serif" font-size="11" font-weight="500">Pulsa · Data · Listrik · QRIS · Multi-PG</text>
  </g>

  <!-- NODE 2: UNIFRAS BISNIS (Top Right) -->
  <g transform="translate(780, 140)">
    <rect width="320" height="140" rx="16" fill="#141C38" stroke="rgba(59,69,116,0.6)" stroke-width="1"/>
    <rect x="20" y="20" width="40" height="40" rx="10" fill="rgba(59,69,116,0.25)" stroke="#6D79A8" stroke-width="1"/>
    <path d="M 28 32 h 24 l -2 16 h -20 z M 26 32 l 4 -6 h 20 l 4 6" stroke="#96A0C6" stroke-width="1.5" fill="none"/>
    
    <text x="72" y="36" fill="#FFFFFF" font-family="Inter, sans-serif" font-size="16" font-weight="700">Unifras Bisnis</text>
    <rect x="72" y="44" width="132" height="20" rx="10" fill="rgba(180,83,9,0.18)" stroke="#B45309" stroke-width="1"/>
    <text x="82" y="58" fill="#FBBF24" font-family="Inter, sans-serif" font-size="10" font-weight="600">SEDANG DIBANGUN</text>

    <text x="20" y="92" fill="#C2C9DF" font-family="Inter, sans-serif" font-size="12">SaaS manajemen operasional usaha UMKM</text>
    <text x="20" y="114" fill="#96A0C6" font-family="Inter, sans-serif" font-size="11" font-weight="500">Kasir Digital · Pembukuan · Multi-Cabang</text>
  </g>

  <!-- NODE 3: UNIFRAS NEWS (Bottom Left) -->
  <g transform="translate(100, 420)">
    <rect width="320" height="140" rx="16" fill="#101833" stroke="rgba(59,69,116,0.4)" stroke-width="1"/>
    <rect x="20" y="20" width="40" height="40" rx="10" fill="rgba(59,69,116,0.2)" stroke="#4F5A8C" stroke-width="1"/>
    <path d="M 28 30 h 20 a 2 2 0 0 1 2 2 v 16 a 2 2 0 0 1 -2 2 h -24 a 2 2 0 0 1 -2 -2 v -14 a 2 2 0 0 1 2 -2 h 4" stroke="#6D79A8" stroke-width="1.5" fill="none"/>
    <line x1="33" y1="36" x2="45" y2="36" stroke="#6D79A8" stroke-width="1.5"/>
    <line x1="33" y1="41" x2="42" y2="41" stroke="#6D79A8" stroke-width="1.5"/>
    
    <text x="72" y="36" fill="#E1E5F0" font-family="Inter, sans-serif" font-size="16" font-weight="700">Unifras News</text>
    <rect x="72" y="44" width="144" height="20" rx="10" fill="rgba(71,85,105,0.25)" stroke="#475569" stroke-width="1"/>
    <text x="82" y="58" fill="#94A3B8" font-family="Inter, sans-serif" font-size="10" font-weight="600">DALAM PERENCANAAN</text>

    <text x="20" y="92" fill="#C2C9DF" font-family="Inter, sans-serif" font-size="12">Kurasi informasi &amp; jurnalisme ekonomi</text>
    <text x="20" y="114" fill="#96A0C6" font-family="Inter, sans-serif" font-size="11" font-weight="500">Riset Terverifikasi · Analisis Industri</text>
  </g>

  <!-- NODE 4: UNIFRAS MARKET (Bottom Right) -->
  <g transform="translate(780, 420)">
    <rect width="320" height="140" rx="16" fill="#101833" stroke="rgba(59,69,116,0.4)" stroke-width="1"/>
    <rect x="20" y="20" width="40" height="40" rx="10" fill="rgba(59,69,116,0.2)" stroke="#4F5A8C" stroke-width="1"/>
    <circle cx="40" cy="40" r="11" stroke="#6D79A8" stroke-width="1.5" fill="none"/>
    <path d="M 29 40 h 22 M 40 29 c 3 3 5 7 5 11 s -2 8 -5 11 c -3 -3 -5 -7 -5 -11 s 2 -8 5 -11" stroke="#6D79A8" stroke-width="1.2" fill="none"/>
    
    <text x="72" y="36" fill="#E1E5F0" font-family="Inter, sans-serif" font-size="16" font-weight="700">Unifras Market</text>
    <rect x="72" y="44" width="144" height="20" rx="10" fill="rgba(71,85,105,0.25)" stroke="#475569" stroke-width="1"/>
    <text x="82" y="58" fill="#94A3B8" font-family="Inter, sans-serif" font-size="10" font-weight="600">DALAM PERENCANAAN</text>

    <text x="20" y="92" fill="#C2C9DF" font-family="Inter, sans-serif" font-size="12">Makroekonomi &amp; data pasar global</text>
    <text x="20" y="114" fill="#96A0C6" font-family="Inter, sans-serif" font-size="11" font-weight="500">590+ Sumber Resmi · Saham IDX</text>
  </g>

  <!-- CENTER HUB: CENTRAL BRAIN -->
  <g transform="translate(460, 270)">
    <rect width="280" height="160" rx="20" fill="url(#coreGlow)" stroke="#3B4574" stroke-width="2"/>
    <circle cx="140" cy="48" r="26" fill="#141C38" stroke="#96A0C6" stroke-width="1.5"/>
    <circle cx="152" cy="38" r="3.5" fill="#FFBF00"/>
    <path d="M 140 34 l 12 7 -12 7 -12 -7 z M 140 44 l 12 7 -12 7 -12 -7 z" stroke="#FFFFFF" stroke-width="1.5" fill="none"/>
    
    <text x="140" y="96" text-anchor="middle" fill="#FFFFFF" font-family="Inter, sans-serif" font-size="15" font-weight="800" letter-spacing="0.02em">UNIFRAS CENTRAL BRAIN</text>
    <text x="140" y="116" text-anchor="middle" fill="#96A0C6" font-family="Inter, sans-serif" font-size="11" font-weight="500">Single Sign-On · Enkripsi Terisolasi</text>
    <text x="140" y="134" text-anchor="middle" fill="#C2C9DF" font-family="Inter, sans-serif" font-size="10">Multi-Schema PostgreSQL · Central Engine</text>
  </g>
</svg>
`;

const COMPLETE_HTML = `<!DOCTYPE html>
<html class="dark" lang="id">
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
<body class="bg-brand-navy min-h-screen text-on-surface font-sans antialiased selection:bg-brand-600 selection:text-white">

  <!-- Top Scroll Progress Bar -->
  <div id="scroll-progress-bar" aria-hidden="true"></div>

  <!-- Skip link untuk navigasi keyboard -->
  <a href="#main" class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-white focus:px-5 focus:py-2.5 focus:text-brand-navy focus:font-bold shadow-2xl">
    Lompat ke konten utama
  </a>

  <!-- Subtle tactile noise -->
  <div class="bg-noise" aria-hidden="true"></div>

  <!-- Indikator scroll navigasi cepat -->
  <nav class="scroll-dots" aria-label="Navigasi cepat antar bagian">
    <a class="dot" href="#hero"><span class="dot-label">Beranda</span></a>
    <a class="dot" href="#showcase"><span class="dot-label">Arsitektur</span></a>
    <a class="dot" href="#ekosistem"><span class="dot-label">Ekosistem</span></a>
    <a class="dot" href="#tentang"><span class="dot-label">Perusahaan</span></a>
    <a class="dot" href="#worldmap"><span class="dot-label">Intelijen</span></a>
    <a class="dot" href="#keamanan"><span class="dot-label">Keamanan</span></a>
    <a class="dot" href="#faq"><span class="dot-label">FAQ</span></a>
    <a class="dot" href="#kontak"><span class="dot-label">Kontak</span></a>
  </nav>

  <!-- Stage banner (status pengembangan) -->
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
    <div class="container-max">
      <nav id="navbar" aria-label="Navigasi utama" class="mx-auto flex h-16 max-w-5xl items-center justify-between rounded-full border border-white/[0.08] bg-brand-900/80 px-6 backdrop-blur-xl shadow-2xl">
        <!-- Brand Logo -->
        <a href="/" class="group flex items-center gap-2.5 text-white" aria-label="UNIFRAS — Beranda">
          <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <rect x="1.25" y="1.25" width="29.5" height="29.5" rx="8" stroke="#96A0C6" stroke-width="1.5"/>
            <path d="M9 9v8.5A6.5 6.5 0 0 0 22 17.5V9" stroke="#96A0C6" stroke-width="2.5" stroke-linecap="round"/>
            <circle cx="22" cy="9" r="2.4" fill="#FFBF00"/>
          </svg>
          <span class="font-extrabold tracking-[-0.03em] text-[19px] text-white">UNIFRAS<span class="text-brand-amber">.</span></span>
        </a>

        <!-- Desktop Menu Pills -->
        <ul class="hidden md:flex items-center gap-1 text-[13px] font-medium text-slate-300">
          <li><a class="nav-link rounded-full px-3.5 py-1.5 transition-colors hover:text-white hover:bg-white/[0.06]" href="#ekosistem">Ekosistem</a></li>
          <li><a class="nav-link rounded-full px-3.5 py-1.5 transition-colors hover:text-white hover:bg-white/[0.06]" href="#showcase">Arsitektur</a></li>
          <li><a class="nav-link rounded-full px-3.5 py-1.5 transition-colors hover:text-white hover:bg-white/[0.06]" href="#tentang">Perusahaan</a></li>
          <li><a class="nav-link rounded-full px-3.5 py-1.5 transition-colors hover:text-white hover:bg-white/[0.06]" href="#worldmap">Intelijen</a></li>
          <li><a class="nav-link rounded-full px-3.5 py-1.5 transition-colors hover:text-white hover:bg-white/[0.06]" href="#faq">FAQ</a></li>
        </ul>

        <!-- Action Pills -->
        <div class="hidden sm:flex items-center gap-2.5">
          <a class="btn-pill btn-pill-ghost text-[13px] py-1.5 px-4" href="/login">Masuk</a>
          <a class="btn-pill btn-pill-primary text-[13px] py-1.5 px-4" data-link="ppob" data-label-pending="Status UnifrasCell" href="#cell-widget">
            <span>Buka UnifrasCell</span>
            <span class="text-[14px]">↗</span>
          </a>
        </div>

        <!-- Mobile Menu Toggle -->
        <button id="nav-toggle" type="button" aria-label="Buka menu navigasi" aria-expanded="false" class="flex size-10 items-center justify-center rounded-full border border-white/[0.1] bg-white/[0.04] text-white md:hidden">
          <span class="material-symbols-outlined text-[20px]" aria-hidden="true">menu</span>
        </button>
      </nav>
    </div>

    <!-- Mobile Drawer -->
    <div id="nav-drawer" class="hidden md:hidden fixed inset-x-4 top-20 z-50 rounded-3xl border border-white/[0.12] bg-brand-900/95 p-6 backdrop-blur-2xl shadow-2xl">
      <ul class="flex flex-col gap-3 text-body-md font-medium text-slate-200">
        <li><a class="nav-drawer-link block py-2 px-3 rounded-xl hover:bg-white/[0.06]" href="#ekosistem">Ekosistem Layanan</a></li>
        <li><a class="nav-drawer-link block py-2 px-3 rounded-xl hover:bg-white/[0.06]" href="#showcase">Arsitektur Platform</a></li>
        <li><a class="nav-drawer-link block py-2 px-3 rounded-xl hover:bg-white/[0.06]" href="#tentang">Tentang Perusahaan</a></li>
        <li><a class="nav-drawer-link block py-2 px-3 rounded-xl hover:bg-white/[0.06]" href="#worldmap">World Intelligence Map</a></li>
        <li><a class="nav-drawer-link block py-2 px-3 rounded-xl hover:bg-white/[0.06]" href="#keamanan">Keamanan &amp; Regulasi</a></li>
        <li><a class="nav-drawer-link block py-2 px-3 rounded-xl hover:bg-white/[0.06]" href="#faq">Pertanyaan Umum (FAQ)</a></li>
        <li><a class="nav-drawer-link block py-2 px-3 rounded-xl hover:bg-white/[0.06]" href="#kontak">Hubungi Kami</a></li>
      </ul>
      <div class="mt-6 pt-5 border-t border-white/[0.08] flex flex-col gap-3">
        <a class="btn-pill btn-pill-ghost w-full justify-center" href="/login">Masuk Akun</a>
        <a class="btn-pill btn-pill-primary w-full justify-center" data-link="ppob" data-label-pending="Status UnifrasCell" href="#cell-widget">
          Buka UnifrasCell ↗
        </a>
      </div>
    </div>
  </header>

  <main id="main">

    <!-- ============================================================
         2. CINEMATIC BENTO HERO
         ============================================================ -->
    <section id="hero" class="relative overflow-hidden px-4 pt-12 pb-20 md:pt-16 md:pb-28">
      <div class="container-max max-w-5xl">
        <!-- Hero Header -->
        <div class="text-center max-w-3xl mx-auto flex flex-col items-center gap-5">
          <div class="pill-tag pill-tag-plan text-[11px] uppercase tracking-wider text-brand-300 border-brand-600/40 bg-brand-900/60">
            <span class="size-1.5 rounded-full bg-brand-amber animate-pulse"></span>
            PT UNIFRAS DIGITAL EKOSISTEM
          </div>

          <h1 id="hero-title" class="text-white text-[32px] sm:text-[44px] md:text-[56px] font-bold tracking-[-0.025em] leading-[1.12]">
            Satu Ekosistem Digital <em class="font-serif italic font-normal text-brand-300">Terpadu</em>.<br class="hidden sm:inline">
            Menghubungkan Transaksi &amp; <em class="font-serif italic font-normal text-brand-amber">Bisnis</em>.
          </h1>

          <p class="text-slate-300 text-body-md md:text-body-lg max-w-2xl leading-relaxed">
            UNIFRAS membangun infrastruktur teknologi terpadu untuk kebutuhan utilitas masyarakat dan efisiensi operasional usaha di Indonesia. Dilayani langsung oleh <strong class="text-white">UnifrasCell</strong> hari ini.
          </p>

          <!-- Interactive Search / Gateway Bar (Inspired by Screenshot 4) -->
          <div class="w-full max-w-xl mt-3">
            <div class="relative flex items-center rounded-full border border-white/[0.14] bg-brand-900/80 p-1.5 backdrop-blur-xl shadow-2xl focus-within:border-brand-300">
              <span class="material-symbols-outlined ml-3 text-brand-300 text-[20px]" aria-hidden="true">search</span>
              <input
                id="hero-quick-search"
                type="text"
                placeholder="Cari layanan: Pulsa, Token PLN, Kasir UMKM, Data Pasar..."
                class="w-full bg-transparent px-3 py-2 text-[14px] text-white placeholder:text-slate-400 focus:outline-none"
              />
              <a href="#cell-widget" class="btn-pill btn-pill-brand text-[12px] py-1.5 px-4 shrink-0">
                Eksplorasi ↗
              </a>
            </div>

            <!-- Quick Suggestion Pills -->
            <div class="mt-3 flex flex-wrap items-center justify-center gap-2">
              <span class="text-[12px] text-slate-400">Saran:</span>
              <button type="button" class="pill-filter text-[11px] py-1 px-3" onclick="document.getElementById('cell-phone').focus(); window.location.hash='cell-widget';">
                ✦ Isi Pulsa &amp; Data
              </button>
              <button type="button" class="pill-filter text-[11px] py-1 px-3" onclick="document.getElementById('cell-phone').focus(); window.location.hash='cell-widget';">
                ✦ Token Listrik PLN
              </button>
              <a href="/produk/saas" class="pill-filter text-[11px] py-1 px-3">
                ✦ Unifras Bisnis (POS)
              </a>
              <a href="#worldmap" class="pill-filter text-[11px] py-1 px-3">
                ✦ WorldMap Intelijen
              </a>
            </div>
          </div>
        </div>

        <!-- Hero Bento Grid (3 Modules) -->
        <div class="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
          
          <!-- Card 1: Interactive Live UnifrasCell Gateway (7 cols) -->
          <div class="lg:col-span-7 bento-card bento-card-featured" id="cell-widget">
            <div>
              <div class="flex items-center justify-between border-b border-white/[0.08] pb-4 mb-6">
                <div class="flex items-center gap-3">
                  <div class="flex size-10 items-center justify-center rounded-2xl bg-brand-600/40 text-brand-300 border border-brand-600/60">
                    <span class="material-symbols-outlined text-[20px]" aria-hidden="true">payments</span>
                  </div>
                  <div>
                    <h2 class="text-title-md font-bold text-white leading-tight">UnifrasCell</h2>
                    <p class="text-[12px] text-slate-300">Gateway Transaksi Digital Harian</p>
                  </div>
                </div>
                <span id="cell-badge" class="pill-tag pill-tag-live text-[11px]">
                  <span class="size-1.5 rounded-full bg-green-400"></span>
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
                      class="w-full rounded-2xl border border-white/[0.12] bg-brand-950/70 px-4 py-3 text-body-md text-white placeholder:text-slate-500 focus:border-brand-blue focus:outline-none"
                    />
                    <span id="cell-operator" class="hidden absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/[0.08] border border-white/[0.1] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-brand-300">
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
                      class="w-full rounded-2xl border border-white/[0.12] bg-brand-950/70 px-4 py-3 text-body-md text-white focus:border-brand-blue focus:outline-none disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <option value="">Masukkan nomor lebih dulu</option>
                    </select>
                  </div>
                </div>

                <div class="mt-1 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-3.5 flex items-center justify-between">
                  <div class="text-[13px] text-slate-300">
                    <span>Harga Final Transparan:</span>
                    <p class="text-[11px] text-slate-400">Tanpa biaya admin siluman</p>
                  </div>
                  <span id="cell-price-preview" class="text-title-md font-bold text-brand-amber">Rp —</span>
                </div>

                <button
                  id="cell-submit"
                  type="submit"
                  disabled
                  class="btn-pill btn-pill-primary w-full py-3 text-body-md font-bold"
                >
                  Lanjutkan Transaksi ↗
                </button>

                <p id="cell-msg" class="text-center text-[12px] text-slate-400 min-h-[18px]" aria-live="polite">
                  Memuat katalog produk aktif…
                </p>
              </form>
            </div>
          </div>

          <!-- Card 2: Central Brain & Live Telemetry Bento Stack (5 cols) -->
          <div class="lg:col-span-5 flex flex-col gap-6 justify-between">
            
            <!-- Sub-card: Central Brain SSO & Security -->
            <div class="bento-card">
              <div>
                <div class="flex items-center justify-between mb-3">
                  <div class="flex size-9 items-center justify-center rounded-xl bg-brand-600/30 text-brand-300 border border-brand-600/50">
                    <span class="material-symbols-outlined text-[18px]" aria-hidden="true">hub</span>
                  </div>
                  <span class="pill-tag pill-tag-live text-[10px]">TERISOLASI</span>
                </div>
                <h3 class="text-title-md font-bold text-white mb-1">Central Brain Core</h3>
                <p class="text-[13px] text-slate-300 leading-relaxed">
                  Single Sign-On (SSO) terpadu dengan enkripsi Bcrypt dan multi-schema PostgreSQL. Pengguna cukup satu kali mendaftar untuk seluruh ekosistem.
                </p>
              </div>
              <div class="mt-4 pt-3 border-t border-white/[0.08] flex items-center justify-between text-[11px] text-slate-400">
                <span>Multi-Schema PG</span>
                <span class="text-brand-300 font-mono">users · ppob · news · saas</span>
              </div>
            </div>

            <!-- Sub-card: Live Operating Metrics -->
            <div class="bento-card">
              <div>
                <div class="flex items-center justify-between mb-3">
                  <div class="flex size-9 items-center justify-center rounded-xl bg-brand-600/30 text-brand-300 border border-brand-600/50">
                    <span class="material-symbols-outlined text-[18px]" aria-hidden="true">insights</span>
                  </div>
                  <span class="pill-tag pill-tag-live text-[10px]">● LIVE TELEMETRI</span>
                </div>
                <h3 class="text-title-md font-bold text-white mb-1">Keandalan Operasional</h3>
                <p class="text-[13px] text-slate-300 leading-relaxed">
                  Semua data bersumber dari telemetri database riil tanpa metrik palsu (Prinsip Zero Dummy).
                </p>
              </div>
              <div class="mt-4 grid grid-cols-2 gap-2 pt-3 border-t border-white/[0.08]">
                <div>
                  <span class="block text-[11px] text-slate-400">Produk Terverifikasi</span>
                  <span class="text-title-md font-bold text-white" id="cell-produk">60</span>
                </div>
                <div>
                  <span class="block text-[11px] text-slate-400">Jalur Pembayaran</span>
                  <span class="text-title-md font-bold text-brand-amber">Multi-PG &amp; Bank</span>
                </div>
              </div>
            </div>

          </div>

        </div>
      </div>
    </section>

    <!-- ============================================================
         3. SCROLLEXPAND SHOWCASE (React-Bits Port)
         Transisi arsitektur platform dari kartu terpusat ke panggung penuh.
         ============================================================ -->
    <section id="showcase" class="scroll-expand-root relative w-full" data-scroll-expand>
      <div class="scroll-expand-track relative w-full" data-se-track>
        <div class="scroll-expand-stage sticky top-0 w-full overflow-hidden" data-se-stage>
          <div class="scroll-expand-frame absolute inset-0 will-change-[clip-path]" data-se-frame>
            <div class="scroll-expand-media absolute inset-0 w-full h-full will-change-transform" data-se-media>
              ${ARCHITECTURE_SVG}
            </div>
            <div class="scroll-expand-scrim absolute inset-0 pointer-events-none" data-se-scrim></div>
            <div class="scroll-expand-overlay absolute inset-0 flex flex-col items-center justify-center text-center p-6 will-change-[opacity,transform]" data-se-overlay>
              <span class="pill-tag pill-tag-plan text-[11px] text-brand-300 mb-3 border-brand-600/40">INFRASTRUKTUR TEKNOLOGI TERPADU</span>
              <h2 class="text-headline-xl font-bold text-white mb-3">
                Satu Identitas. <em class="font-serif italic font-normal text-brand-300">Seluruh</em> Layanan.
              </h2>
              <p class="max-w-2xl text-body-lg text-slate-200 mb-6">
                Dihubungkan oleh UNIFRAS Central Brain dengan standar enkripsi terisolasi untuk transaksi utilitas, operasional bisnis, dan keterbukaan informasi.
              </p>
              <a href="#ekosistem" class="btn-pill btn-pill-primary text-[14px]">Jelajahi Portofolio Layanan ↗</a>
            </div>
          </div>
          <div class="scroll-expand-title absolute inset-0 flex items-center justify-center px-6 text-center font-bold text-white pointer-events-none will-change-[opacity,transform]" data-se-title>
            Arsitektur Ekosistem Terpadu
          </div>
          <div class="scroll-expand-hint absolute inset-x-0 bottom-8 text-center text-label-sm text-white/70 pointer-events-none will-change-[opacity,transform]" data-se-hint>
            <span class="material-symbols-outlined text-[18px] align-middle" aria-hidden="true">arrow_downward</span>
            Gulir untuk membuka arsitektur platform
          </div>
        </div>
      </div>
    </section>

    <!-- ============================================================
         4. EKOSISTEM BENTO GRID (Portofolio Layanan Terpadu)
         ============================================================ -->
    <section id="ekosistem" class="section relative px-4 py-20 md:py-28">
      <div class="container-max max-w-5xl">
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <span class="pill-tag pill-tag-plan text-[11px] text-brand-300 mb-3 border-brand-600/40">PORTOFOLIO LAYANAN</span>
            <h2 class="text-[28px] sm:text-[38px] font-bold text-white tracking-[-0.02em]">
              Layanan yang <em class="font-serif italic font-normal text-brand-300">Saling Terhubung</em>.<br class="hidden sm:inline">
              Dibangun Bertahap.
            </h2>
          </div>
          <p class="text-slate-300 text-body-md max-w-md">
            UNIFRAS mengembangkan empat pilar digital di atas arsitektur akun tunggal. Dibuka ke publik satu per satu setelah teruji keandalannya.
          </p>
        </div>

        <!-- Bento Grid 4 Modul -->
        <div class="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
          
          <!-- BENTO 1: UNIFRASCELL (8 cols) -->
          <div class="lg:col-span-8 bento-card bento-card-featured">
            <div>
              <div class="flex items-center justify-between mb-4">
                <div class="flex size-11 items-center justify-center rounded-2xl bg-brand-600/40 text-brand-300 border border-brand-600/60">
                  <span class="material-symbols-outlined text-[22px]" aria-hidden="true">payments</span>
                </div>
                <span class="pill-tag pill-tag-live">
                  <span class="size-1.5 rounded-full bg-green-400"></span>
                  Tersedia Sekarang
                </span>
              </div>

              <h3 class="text-[22px] md:text-[26px] font-bold text-white mb-2">UnifrasCell</h3>
              <p class="text-slate-300 text-body-md mb-6 leading-relaxed">
                Infrastruktur transaksi harian: pengisian pulsa, kuota internet semua operator, token listrik PLN, dan pembayaran tagihan multi-biller. Harga final transparan terlihat sebelum konfirmasi pembayaran.
              </p>

              <div class="grid grid-cols-3 gap-3 mb-6 p-4 rounded-2xl bg-brand-950/60 border border-white/[0.06]">
                <div>
                  <span class="block text-[11px] text-slate-400">Katalog Produk</span>
                  <span class="text-title-md font-bold text-white">60 Item</span>
                </div>
                <div>
                  <span class="block text-[11px] text-slate-400">Operator Nasional</span>
                  <span class="text-title-md font-bold text-white">6 Provider</span>
                </div>
                <div>
                  <span class="block text-[11px] text-slate-400">Kanal Bayar</span>
                  <span class="text-[13px] font-semibold text-brand-amber">Multi-PG &amp; Bank</span>
                </div>
              </div>
            </div>

            <div class="pt-4 border-t border-white/[0.08] flex items-center justify-between">
              <a href="#cell-widget" class="btn-pill btn-pill-primary text-[13px]">
                Buka UnifrasCell ↗
              </a>
              <span class="text-[12px] text-slate-400">Tersedia via web &amp; bot WhatsApp</span>
            </div>
          </div>

          <!-- BENTO 2: UNIFRAS BISNIS (4 cols) -->
          <div class="lg:col-span-4 bento-card">
            <div>
              <div class="flex items-center justify-between mb-4">
                <div class="flex size-11 items-center justify-center rounded-2xl bg-brand-600/30 text-brand-300 border border-brand-600/50">
                  <span class="material-symbols-outlined text-[22px]" aria-hidden="true">storefront</span>
                </div>
                <span class="pill-tag pill-tag-building">Sedang Dibangun</span>
              </div>

              <h3 class="text-[20px] font-bold text-white mb-2">Unifras Bisnis</h3>
              <p class="text-slate-300 text-[13px] mb-4 leading-relaxed">
                Sistem manajemen operasional UMKM: kasir digital (POS), pembukuan otomatis tersinkronisasi mutasi QRIS, dan inventaris barang multi-cabang.
              </p>

              <ul class="flex flex-col gap-2 text-[12px] text-slate-300 mb-6">
                <li class="flex items-center gap-2">
                  <span class="material-symbols-outlined text-[16px] text-brand-blue" aria-hidden="true">check</span>
                  Kasir digital web &amp; mobile
                </li>
                <li class="flex items-center gap-2">
                  <span class="material-symbols-outlined text-[16px] text-brand-blue" aria-hidden="true">check</span>
                  Pembukuan arus kas otomatis
                </li>
                <li class="flex items-center gap-2">
                  <span class="material-symbols-outlined text-[16px] text-brand-blue" aria-hidden="true">check</span>
                  Laporan laba rugi terstandar
                </li>
              </ul>
            </div>

            <div class="pt-4 border-t border-white/[0.08]">
              <a href="/produk/saas" class="btn-pill btn-pill-ghost w-full justify-center text-[13px]">
                Pelajari Arah Produk ↗
              </a>
            </div>
          </div>

          <!-- BENTO 3: UNIFRAS NEWS (4 cols) -->
          <div class="lg:col-span-4 bento-card">
            <div>
              <div class="flex items-center justify-between mb-4">
                <div class="flex size-11 items-center justify-center rounded-2xl bg-brand-600/20 text-brand-300 border border-brand-600/40">
                  <span class="material-symbols-outlined text-[22px]" aria-hidden="true">newspaper</span>
                </div>
                <span class="pill-tag pill-tag-plan">Dalam Perencanaan</span>
              </div>

              <h3 class="text-[20px] font-bold text-white mb-2">Unifras News</h3>
              <p class="text-slate-300 text-[13px] mb-6 leading-relaxed">
                Kanal kurasi jurnalisme ekonomi dan perkembangan industri yang independen. Terverifikasi tanpa clickbait dan terintegrasi dengan transaksi utilitas.
              </p>
            </div>

            <div class="pt-4 border-t border-white/[0.08]">
              <a href="/produk/berita" class="btn-pill btn-pill-ghost w-full justify-center text-[13px]">
                Pelajari Visi ↗
              </a>
            </div>
          </div>

          <!-- BENTO 4: WORLD INTELLIGENCE & MARKET (8 cols) -->
          <div class="lg:col-span-8 bento-card">
            <div>
              <div class="flex items-center justify-between mb-4">
                <div class="flex size-11 items-center justify-center rounded-2xl bg-brand-600/30 text-brand-300 border border-brand-600/50">
                  <span class="material-symbols-outlined text-[22px]" aria-hidden="true">public</span>
                </div>
                <span class="pill-tag pill-tag-plan">Dalam Perencanaan</span>
              </div>

              <h3 class="text-[22px] md:text-[24px] font-bold text-white mb-2">Unifras Market &amp; World Intelligence</h3>
              <p class="text-slate-300 text-body-md mb-6 leading-relaxed">
                Platform intelijen pasar global dan bursa saham IDX. Mengagregasi 590+ sumber data resmi dunia (bank sentral, lembaga multilateral, cuaca, energi, dan penerbangan) dalam representasi visual terpadu.
              </p>

              <div class="flex flex-wrap gap-2 mb-6">
                <span class="pill-tag pill-tag-plan text-[11px]">590 Sumber Terverifikasi</span>
                <span class="pill-tag pill-tag-plan text-[11px]">Bursa Efek Indonesia</span>
                <span class="pill-tag pill-tag-plan text-[11px]">Peta Makroekonomi 3D</span>
              </div>
            </div>

            <div class="pt-4 border-t border-white/[0.08] flex items-center justify-between">
              <a href="/produk/market" class="btn-pill btn-pill-ghost text-[13px]">
                Pelajari Visi ↗
              </a>
              <a href="#worldmap" class="text-[13px] font-semibold text-brand-blue hover:underline">
                Lihat Globe Interaktif ↓
              </a>
            </div>
          </div>

        </div>
      </div>
    </section>

    <!-- ============================================================
         5. TENTANG KAMI & TATA KELOLA (COMPANY PROFILE)
         ============================================================ -->
    <section id="tentang" class="section relative px-4 py-20 md:py-28 border-t border-white/[0.06]">
      <div class="container-max max-w-5xl">
        <div class="grid grid-cols-1 gap-12 lg:grid-cols-12 items-start">
          
          <!-- Corporate Profile Info (7 cols) -->
          <div class="lg:col-span-7">
            <span class="pill-tag pill-tag-plan text-[11px] text-brand-300 mb-3 border-brand-600/40">PROFIL PERUSAHAAN</span>
            <h2 class="text-[28px] sm:text-[38px] font-bold text-white tracking-[-0.02em] mb-6">
              Mengenal PT Unifras Digital <em class="font-serif italic font-normal text-brand-300">Ekosistem</em>
            </h2>

            <div class="flex flex-col gap-4 text-slate-300 text-body-md leading-relaxed">
              <p>
                <strong>PT Unifras Digital Ekosistem</strong> adalah perseroan teknologi Indonesia yang berfokus pada pembangunan infrastruktur digital terpadu. Kami meyakini bahwa masyarakat dan pelaku usaha membutuhkan platform yang transparan, tanpa perantara berlapis, dan dapat dipertanggungjawabkan secara operasional.
              </p>
              <p>
                Filosofi rekayasa kami berakar pada <strong>kejujuran teknis (Zero Dummy)</strong>: kami tidak mempublikasikan metrik fiktif atau menjanjikan fitur yang belum siap. Layanan dibuka bertahap melalui pengujian ketat demi menjamin stabilitas setiap transaksi.
              </p>
            </div>

            <!-- Corporate Credentials Table -->
            <div class="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4 p-5 rounded-2xl bg-brand-900/60 border border-white/[0.08]">
              <div>
                <span class="block text-[11px] uppercase tracking-wider text-slate-400">Badan Hukum</span>
                <span class="text-body-md font-bold text-white">PT Unifras Digital Ekosistem</span>
              </div>
              <div>
                <span class="block text-[11px] uppercase tracking-wider text-slate-400">Domisili Resmi</span>
                <span class="text-body-md font-bold text-white">Jakarta Selatan, DKI Jakarta</span>
              </div>
              <div>
                <span class="block text-[11px] uppercase tracking-wider text-slate-400">Arsitektur Inti</span>
                <span class="text-body-md font-bold text-white">Central Brain SSO Terisolasi</span>
              </div>
              <div>
                <span class="block text-[11px] uppercase tracking-wider text-slate-400">Regulasi &amp; Izin</span>
                <span class="text-body-md font-bold text-white">Pendaftaran Komdigi PSE (Proses)</span>
              </div>
            </div>
          </div>

          <!-- 3 Value Pillars (5 cols) -->
          <div class="lg:col-span-5 flex flex-col gap-4">
            <div class="bento-card p-5">
              <div class="flex items-center gap-3 mb-2">
                <div class="flex size-8 items-center justify-center rounded-xl bg-brand-600/30 text-brand-300">
                  <span class="material-symbols-outlined text-[18px]" aria-hidden="true">verified_user</span>
                </div>
                <h3 class="text-body-md font-bold text-white">Keandalan Operasional Nyata</h3>
              </div>
              <p class="text-[13px] text-slate-300 leading-relaxed">
                Setiap status layanan didasarkan pada telemetri sistem riil. Kami tidak menggunakan data palsu untuk menciptakan kesan skala.
              </p>
            </div>

            <div class="bento-card p-5">
              <div class="flex items-center gap-3 mb-2">
                <div class="flex size-8 items-center justify-center rounded-xl bg-brand-600/30 text-brand-300">
                  <span class="material-symbols-outlined text-[18px]" aria-hidden="true">lock</span>
                </div>
                <h3 class="text-body-md font-bold text-white">Privasi &amp; Isolasi Skema Data</h3>
              </div>
              <p class="text-[13px] text-slate-300 leading-relaxed">
                Penyimpanan data dipisahkan per domain (multi-schema PostgreSQL) dan dilindungi protokol enkripsi modern sesuai UU PDP.
              </p>
            </div>

            <div class="bento-card p-5">
              <div class="flex items-center gap-3 mb-2">
                <div class="flex size-8 items-center justify-center rounded-xl bg-brand-600/30 text-brand-300">
                  <span class="material-symbols-outlined text-[18px]" aria-hidden="true">receipt_long</span>
                </div>
                <h3 class="text-body-md font-bold text-white">Transparansi Tanpa Biaya Siluman</h3>
              </div>
              <p class="text-[13px] text-slate-300 leading-relaxed">
                Biaya transaksi diumumkan secara final sebelum pembayaran. Nomor referensi instan memudahkan pelacakan status setiap saat.
              </p>
            </div>
          </div>

        </div>
      </div>
    </section>

    <!-- ============================================================
         6. WORLD INTELLIGENCE 3D GLOBE
         ============================================================ -->
    <section id="worldmap" class="section relative px-4 py-20 md:py-28 border-t border-white/[0.06]">
      <div class="container-max max-w-5xl">
        <div class="bento-card p-6 md:p-10">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            
            <div class="lg:col-span-5">
              <span class="pill-tag pill-tag-plan text-[11px] text-brand-300 mb-3 border-brand-600/40">GLOBAL INTELLIGENCE LAYER</span>
              <h2 class="text-[28px] sm:text-[36px] font-bold text-white tracking-[-0.02em] mb-4">
                World Intelligence <em class="font-serif italic font-normal text-brand-300">Map</em>
              </h2>
              <p class="text-slate-300 text-body-md mb-6 leading-relaxed">
                Visualisasi 3D yang menghubungkan 590+ sumber data resmi dunia (USGS, NOAA, NASA FIRMS, OpenSky, UNHCR, WHO). Memberikan konteks geopolitik dan rantai pasok global secara terpadu.
              </p>

              <div class="flex flex-wrap gap-2 mb-8">
                <button type="button" class="pill-filter active text-[12px]">Semua Sumber (590)</button>
                <button type="button" class="pill-filter text-[12px]">Bank Sentral</button>
                <button type="button" class="pill-filter text-[12px]">Komoditas</button>
                <button type="button" class="pill-filter text-[12px]">Kebencanaan</button>
              </div>

              <a class="btn-pill btn-pill-primary text-[13px]" data-link="market" data-label-pending="WorldMap sedang dibangun" href="/produk/market">
                <span data-label-slot>Eksplorasi WorldMap ↗</span>
              </a>
            </div>

            <!-- 3D Three.js Globe Container -->
            <div class="lg:col-span-7 flex flex-col items-center justify-center">
              <div class="globe-wrap relative size-[340px] sm:size-[420px] md:size-[460px] mx-auto" id="globe-wrap">
                <canvas class="globe-canvas size-full rounded-full" id="globe-canvas" aria-hidden="true"></canvas>
              </div>
              <p class="globe-note mt-3 text-center text-label-sm text-slate-400" id="globe-note">
                Memuat peta cakupan 590 sumber intelijen resmi…
              </p>
            </div>

          </div>
        </div>
      </div>
    </section>

    <!-- ============================================================
         7. STANDAR KEAMANAN & REGULASI
         ============================================================ -->
    <section id="keamanan" class="section relative px-4 py-20 md:py-28 border-t border-white/[0.06]">
      <div class="container-max max-w-5xl">
        <div class="text-center max-w-2xl mx-auto mb-14">
          <span class="pill-tag pill-tag-plan text-[11px] text-brand-300 mb-3 border-brand-600/40">STANDAR KEPATUHAN</span>
          <h2 class="text-[28px] sm:text-[38px] font-bold text-white tracking-[-0.02em] mb-3">
            Keamanan Data &amp; <em class="font-serif italic font-normal text-brand-300">Privasi Pengguna</em>
          </h2>
          <p class="text-slate-300 text-body-md">
            Infrastruktur teknologi UNIFRAS dirancang dengan protokol keamanan berlapis demi melindungi integritas akun dan data transaksi.
          </p>
        </div>

        <div class="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div class="bento-card">
            <div>
              <div class="flex size-10 items-center justify-center rounded-2xl bg-brand-600/30 text-brand-300 mb-4">
                <span class="material-symbols-outlined text-[20px]" aria-hidden="true">key</span>
              </div>
              <h3 class="text-title-md font-bold text-white mb-2">Hashing &amp; Enkripsi</h3>
              <p class="text-[13px] text-slate-300 leading-relaxed">
                Kata sandi diproses dengan algoritma Bcrypt dan salt unik. Sesi pengguna dilindungi token JWT aman dengan cookie beratribut HttpOnly.
              </p>
            </div>
            <div class="mt-6 pt-3 border-t border-white/[0.08] text-[11px] text-slate-400">
              Rate limiting &amp; proteksi brute force aktif
            </div>
          </div>

          <div class="bento-card">
            <div>
              <div class="flex size-10 items-center justify-center rounded-2xl bg-brand-600/30 text-brand-300 mb-4">
                <span class="material-symbols-outlined text-[20px]" aria-hidden="true">database</span>
              </div>
              <h3 class="text-title-md font-bold text-white mb-2">Isolasi Basis Data</h3>
              <p class="text-[13px] text-slate-300 leading-relaxed">
                Penyimpanan data dipisahkan secara ketat menggunakan multi-schema PostgreSQL (<code class="text-brand-300 font-mono">users</code>, <code class="text-brand-300 font-mono">ppob</code>, <code class="text-brand-300 font-mono">news</code>, <code class="text-brand-300 font-mono">saas</code>).
              </p>
            </div>
            <div class="mt-6 pt-3 border-t border-white/[0.08] text-[11px] text-slate-400">
              Pemisahan wewenang &amp; hak akses terisolasi
            </div>
          </div>

          <div class="bento-card">
            <div>
              <div class="flex size-10 items-center justify-center rounded-2xl bg-brand-600/30 text-brand-300 mb-4">
                <span class="material-symbols-outlined text-[20px]" aria-hidden="true">gavel</span>
              </div>
              <h3 class="text-title-md font-bold text-white mb-2">Kepatuhan UU PDP</h3>
              <p class="text-[13px] text-slate-300 leading-relaxed">
                Seluruh pemrosesan data pribadi tunduk pada Undang-Undang Pelindungan Data Pribadi (UU PDP). Data tidak diperjualbelikan kepada pihak luar.
              </p>
            </div>
            <div class="mt-6 pt-3 border-t border-white/[0.08] text-[11px] text-slate-400">
              Hak akses, koreksi, &amp; privasi terjamin
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ============================================================
         8. FAQ ACCORDION (Exact Inspired by Screenshot 2)
         ============================================================ -->
    <section id="faq" class="section relative px-4 py-20 md:py-28 border-t border-white/[0.06]">
      <div class="container-max max-w-4xl">
        <div class="text-center max-w-2xl mx-auto mb-14">
          <span class="pill-tag pill-tag-plan text-[11px] text-brand-300 mb-3 border-brand-600/40">PERTANYAAN UMUM</span>
          <h2 class="text-[28px] sm:text-[38px] font-bold text-white tracking-[-0.02em] mb-3">
            Pertanyaan dari Calon Mitra &amp; <em class="font-serif italic font-normal text-brand-300">Pengguna</em>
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
                <span class="material-symbols-outlined text-[18px]" aria-hidden="true">add</span>
              </div>
            </summary>
            <p class="mt-3 pt-3 border-t border-white/[0.08] text-body-md text-slate-300 leading-relaxed">
              UNIFRAS adalah ekosistem digital Indonesia yang dioperasikan oleh PT Unifras Digital Ekosistem. UNIFRAS menyatukan layanan utilitas harian (UnifrasCell), solusi manajemen usaha (Unifras Bisnis), portal informasi terverifikasi, dan intelijen pasar global dalam satu identitas akun terpadu.
            </p>
          </details>

          <details class="bento-faq-item group">
            <summary>
              <h3 class="text-body-lg font-semibold text-white">Siapa yang mengelola UNIFRAS?</h3>
              <div class="bento-faq-toggle">
                <span class="material-symbols-outlined text-[18px]" aria-hidden="true">add</span>
              </div>
            </summary>
            <p class="mt-3 pt-3 border-t border-white/[0.08] text-body-md text-slate-300 leading-relaxed">
              Platform ini dikelola langsung secara berbadan hukum oleh PT Unifras Digital Ekosistem, perseroan terbatas yang berdomisili resmi di Jakarta Selatan, DKI Jakarta.
            </p>
          </details>

          <details class="bento-faq-item group" open>
            <summary>
              <h3 class="text-body-lg font-semibold text-white">Layanan apa saja yang sudah bisa digunakan hari ini?</h3>
              <div class="bento-faq-toggle">
                <span class="material-symbols-outlined text-[18px]" aria-hidden="true">add</span>
              </div>
            </summary>
            <p class="mt-3 pt-3 border-t border-white/[0.08] text-body-md text-slate-300 leading-relaxed">
              Layanan yang sudah aktif beroperasi adalah <strong>UnifrasCell</strong> untuk pengisian pulsa, paket data, dan token listrik PLN. Layanan Unifras Bisnis (SaaS UMKM) sedang dalam tahap pengembangan aktif, sedangkan News dan Market berada dalam perencanaan bertahap.
            </p>
          </details>

          <details class="bento-faq-item group">
            <summary>
              <h3 class="text-body-lg font-semibold text-white">Apakah harga di UnifrasCell transparan?</h3>
              <div class="bento-faq-toggle">
                <span class="material-symbols-outlined text-[18px]" aria-hidden="true">add</span>
              </div>
            </summary>
            <p class="mt-3 pt-3 border-t border-white/[0.08] text-body-md text-slate-300 leading-relaxed">
              Ya, seluruh harga yang ditampilkan adalah harga final tanpa biaya tambahan terselubung. Pengguna dapat melihat nominal pasti sebelum melakukan pembayaran.
            </p>
          </details>

          <details class="bento-faq-item group">
            <summary>
              <h3 class="text-body-lg font-semibold text-white">Bagaimana jika terjadi kegagalan transaksi?</h3>
              <div class="bento-faq-toggle">
                <span class="material-symbols-outlined text-[18px]" aria-hidden="true">add</span>
              </div>
            </summary>
            <p class="mt-3 pt-3 border-t border-white/[0.08] text-body-md text-slate-300 leading-relaxed">
              Setiap transaksi memiliki nomor referensi unik. Jika transaksi dinyatakan gagal oleh mitra agregator, sistem kami akan memproses pengembalian dana (refund) secara transparan sesuai Kebijakan Refund yang berlaku.
            </p>
          </details>

          <details class="bento-faq-item group">
            <summary>
              <h3 class="text-body-lg font-semibold text-white">Apakah satu akun berlaku untuk semua produk?</h3>
              <div class="bento-faq-toggle">
                <span class="material-symbols-outlined text-[18px]" aria-hidden="true">add</span>
              </div>
            </summary>
            <p class="mt-3 pt-3 border-t border-white/[0.08] text-body-md text-slate-300 leading-relaxed">
              Benar. Arsitektur Single Sign-On (SSO) Central Brain memungkinkan satu akun pengguna digunakan di UnifrasCell, Unifras Bisnis, dan seluruh layanan yang akan dibuka di masa mendatang.
            </p>
          </details>

        </div>
      </div>
    </section>

    <!-- ============================================================
         9. FULL-WIDTH CTA BANNER (Exact Inspired by Screenshot 2)
         ============================================================ -->
    <section class="section relative px-4 py-16 md:py-24">
      <div class="container-max max-w-5xl">
        <div class="bento-card bento-card-featured p-8 sm:p-12 md:p-16 flex flex-col md:flex-row items-center justify-between gap-8 text-center md:text-left">
          <div class="max-w-2xl">
            <span class="pill-tag pill-tag-live text-[11px] mb-3">MULAI SEKARANG</span>
            <h2 class="text-[28px] sm:text-[38px] font-bold text-white tracking-[-0.02em] leading-tight mb-3">
              Bergabung dalam Ekosistem Digital Indonesia yang <em class="font-serif italic font-normal text-brand-300">Transparan</em>.
            </h2>
            <p class="text-slate-300 text-body-md">
              Selesaikan transaksi digital harian tanpa biaya siluman, atau daftarkan akun terpadu untuk mengakses layanan bisnis UNIFRAS.
            </p>
          </div>

          <div class="flex flex-col sm:flex-row items-center gap-3 shrink-0">
            <a class="btn-pill btn-pill-primary text-[14px] px-7 py-3.5" data-link="ppob" data-label-pending="Status UnifrasCell" href="#cell-widget">
              Buka UnifrasCell ↗
            </a>
            <a class="btn-pill btn-pill-ghost text-[14px] px-6 py-3.5" href="/register">
              Daftar Akun
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- ============================================================
         10. KONTAK & SALURAN KOMUNIKASI
         ============================================================ -->
    <section id="kontak" class="section relative px-4 py-16 md:py-24 border-t border-white/[0.06]">
      <div class="container-max max-w-5xl">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          <div>
            <span class="pill-tag pill-tag-plan text-[11px] text-brand-300 mb-3 border-brand-600/40">HUBUNGI KAMI</span>
            <h2 class="text-[28px] sm:text-[36px] font-bold text-white tracking-[-0.02em] mb-4">
              Saluran Resmi PT Unifras Digital Ekosistem
            </h2>
            <p class="text-slate-300 text-body-md leading-relaxed mb-6">
              Untuk pertanyaan kemitraan, kendala teknis layanan, atau pertanyaan seputar tata kelola data, silakan hubungi tim kami melalui saluran resmi berikut.
            </p>
          </div>

          <div class="bento-card p-6 flex flex-col gap-4">
            <div class="flex items-start gap-4">
              <div class="flex size-10 items-center justify-center rounded-2xl bg-brand-600/30 text-brand-300 border border-brand-600/50 shrink-0">
                <span class="material-symbols-outlined text-[20px]" aria-hidden="true">mail</span>
              </div>
              <div>
                <span class="block text-[12px] text-slate-400">Email Resmi Bantuan &amp; Kemitraan</span>
                <a href="mailto:support@unifras.com" class="text-body-md font-bold text-white hover:text-brand-300 transition-colors">
                  support@unifras.com
                </a>
              </div>
            </div>

            <div class="flex items-start gap-4 pt-4 border-t border-white/[0.08]">
              <div class="flex size-10 items-center justify-center rounded-2xl bg-brand-600/30 text-brand-300 border border-brand-600/50 shrink-0">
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
       11. MINIMALIST CINEMATIC FOOTER
       ============================================================ -->
  <footer class="border-t border-white/[0.08] bg-brand-950 py-16 px-4">
    <div class="container-max max-w-5xl">
      <div class="grid grid-cols-1 gap-10 md:grid-cols-12 mb-12">
        <!-- Brand Info -->
        <div class="md:col-span-5">
          <div class="flex items-center gap-2 mb-4">
            <svg width="24" height="24" viewBox="0 0 32 32" fill="none" aria-hidden="true">
              <rect x="1.25" y="1.25" width="29.5" height="29.5" rx="8" stroke="#96A0C6" stroke-width="1.5"/>
              <path d="M9 9v8.5A6.5 6.5 0 0 0 22 17.5V9" stroke="#96A0C6" stroke-width="2.5" stroke-linecap="round"/>
              <circle cx="22" cy="9" r="2.4" fill="#FFBF00"/>
            </svg>
            <span class="font-extrabold tracking-[-0.03em] text-[18px] text-white">UNIFRAS<span class="text-brand-amber">.</span></span>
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
            <li><a href="#cell-widget" class="hover:text-white transition-colors">UnifrasCell <span class="text-[11px] text-green-400 font-mono">(Aktif)</span></a></li>
            <li><a href="/produk/saas" class="hover:text-white transition-colors">Unifras Bisnis <span class="text-[11px] text-amber-400 font-mono">(SaaS)</span></a></li>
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

      <div class="pt-8 border-t border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-4 text-[12px] text-slate-500">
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
console.log('Berhasil memperbarui public/index.html dengan format Cinematic Dark Bento!');
