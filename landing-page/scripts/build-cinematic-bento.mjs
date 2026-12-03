/**
 * scripts/build-cinematic-bento.mjs
 *
 * UNIFRAS Landing Page Generator — v3 "Perusahaan Induk".
 * Menggantikan v2 (landing = toko pulsa). Mengikuti LANDING_PAGE_V3_SPEC_LENGKAP.
 * Urutan: Navbar → Hero (peta ekosistem) → Legenda Status → Portofolio bento (6)
 *         → Sorotan Cell → Satu Akun → Market+Globe → Prinsip → Peta Jalan
 *         → Kemitraan → FAQ → CTA → Footer.
 * Prinsip guardrail: tanpa klaim tanpa bukti, tanpa nama mitra, zero-dummy.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const INDEX_PATH = path.join(PUBLIC_DIR, 'index.html');

function renderHtml() {
  const HTML_CONTENT = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>UNIFRAS — Produk Digital Indonesia dalam Satu Akun</title>
  <meta name="description" content="PT Unifras Digital Ekosistem membangun produk digital: transaksi (UnifrasCell), informasi pasar, dan produk lain dalam satu akun.">

  <!-- Favicon -->
  <link rel="icon" type="image/svg+xml" href="/assets/favicon.svg">

  <!-- Tailwind Compiled Styles (Including Self-Hosted Switzer Fonts) -->
  <link rel="stylesheet" href="/css/app.css">
</head>
<body class="bg-[#F2F4F8] text-[#000036] font-sans antialiased selection:bg-[#075AD2] selection:text-white min-h-screen flex flex-col">

  <!-- ============================================================
       1. NAVBAR
       Tautan: Produk · Satu Akun · Tentang · Kemitraan · Kontak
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
          <li><a class="nav-link rounded-full px-3.5 py-1.5 transition-colors hover:text-white hover:bg-white/10" href="#produk">Produk</a></li>
          <li><a class="nav-link rounded-full px-3.5 py-1.5 transition-colors hover:text-white hover:bg-white/10" href="#akun">Satu Akun</a></li>
          <li><a class="nav-link rounded-full px-3.5 py-1.5 transition-colors hover:text-white hover:bg-white/10" href="/about">Tentang</a></li>
          <li><a class="nav-link rounded-full px-3.5 py-1.5 transition-colors hover:text-white hover:bg-white/10" href="#kemitraan">Kemitraan</a></li>
          <li><a class="nav-link rounded-full px-3.5 py-1.5 transition-colors hover:text-white hover:bg-white/10" href="/contact">Kontak</a></li>
        </ul>

        <!-- Action Buttons Kanan (Desktop) -->
        <div class="hidden sm:flex items-center gap-2">
          <a id="nav-login-btn" class="text-[13px] font-medium text-slate-200 hover:text-white transition-colors px-3 py-1.5" href="/login">Masuk</a>
          <a class="inline-flex items-center justify-center rounded-[8px] bg-[#075AD2] text-white hover:bg-[#064cb3] text-[13px] font-medium px-4 py-2 shadow-sm transition-all duration-200 active:scale-[0.98]" href="#produk">Jelajahi Produk</a>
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
          <svg id="close-icon" class="size-5 notranslate hidden" translate="no" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <line x1="6" x2="18" y1="6" y2="18"/><line x1="18" x2="6" y1="6" y2="18"/>
          </svg>
        </button>

        <!-- Mobile Menu Drawer -->
        <div id="mobile-menu" class="mobile-menu hidden absolute top-full left-0 right-0 mt-2 rounded-2xl border border-white/10 bg-[#000036]/98 backdrop-blur-2xl shadow-[0_16px_40px_rgba(0,0,54,0.5)] p-4 md:!hidden">
          <ul class="flex flex-col gap-1 text-[14px] font-medium text-slate-300">
            <li><a class="mobile-nav-link block py-2.5 px-4 rounded-xl hover:bg-white/10 hover:text-white transition-colors" href="#produk">Produk</a></li>
            <li><a class="mobile-nav-link block py-2.5 px-4 rounded-xl hover:bg-white/10 hover:text-white transition-colors" href="#akun">Satu Akun</a></li>
            <li><a class="mobile-nav-link block py-2.5 px-4 rounded-xl hover:bg-white/10 hover:text-white transition-colors" href="/about">Tentang</a></li>
            <li><a class="mobile-nav-link block py-2.5 px-4 rounded-xl hover:bg-white/10 hover:text-white transition-colors" href="#kemitraan">Kemitraan</a></li>
            <li><a class="mobile-nav-link block py-2.5 px-4 rounded-xl hover:bg-white/10 hover:text-white transition-colors" href="/contact">Kontak</a></li>
          </ul>
          <div class="flex flex-col gap-2 mt-3 pt-3 border-t border-white/10">
            <a class="block text-center rounded-xl border border-white/15 px-4 py-2.5 text-[14px] font-medium text-white hover:bg-white/10 transition-colors" href="/login">Masuk</a>
            <a class="block text-center rounded-xl bg-[#075AD2] px-4 py-2.5 text-[14px] font-medium text-white hover:bg-[#064cb3] transition-colors" href="#produk">Jelajahi Produk</a>
          </div>
        </div>
      </nav>
    </div>
  </header>

  <main class="flex-1 flex flex-col">

    <!-- ============================================================
         2. HERO — peta ekosistem, tanpa mockup QRIS
         ============================================================ -->
    <section class="section_home-hero relative pt-32 sm:pt-36 pb-16 overflow-hidden" id="hero">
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

      <div class="container-large relative z-10 max-w-[80rem] mx-auto px-4 sm:px-6">
        <div class="max-w-4xl mx-auto text-center pt-2 pb-6">
          <span class="inline-block mb-5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-[11px] font-medium uppercase tracking-widest text-slate-300 notranslate" translate="no">
            PT UNIFRAS DIGITAL EKOSISTEM
          </span>
          <h1 id="hero-title" class="text-4xl sm:text-5xl lg:text-6xl font-medium text-white tracking-tight leading-[1.14] mb-6 drop-shadow-md">
            <span data-words>Produk digital Indonesia, dalam satu akun.</span>
          </h1>
          <p class="text-slate-300 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed mb-8 font-normal reveal-on-scroll">
            UNIFRAS mengembangkan layanan transaksi, informasi pasar, media, perangkat lunak usaha, game, dan aplikasi keluarga. Sebagian sudah berjalan, sebagian sedang kami bangun, dan kami selalu terbuka soal statusnya.
          </p>
          <div class="flex flex-wrap items-center justify-center gap-3.5 mb-4 reveal-on-scroll" id="hero-dashboard-anchor">
            <a href="#produk" class="inline-flex items-center justify-center rounded-[8px] bg-white text-[#000036] hover:bg-slate-100 text-sm font-semibold px-6 py-3 shadow-lg transition-all active:scale-[0.98]">
              <span>Jelajahi Produk</span>
              <span class="ml-1.5 notranslate" translate="no">→</span>
            </a>
            <a href="/contact" class="inline-flex items-center justify-center rounded-[8px] bg-white/10 text-white border border-white/20 hover:bg-white/20 text-sm font-medium px-6 py-3 transition-all active:scale-[0.98]">
              <span>Hubungi Kami</span>
            </a>
          </div>
          <p class="text-slate-400 text-xs reveal-on-scroll">Satu akun untuk semua produk yang sudah terhubung.</p>
        </div>

        <!-- Peta ekosistem SVG -->
        <div class="max-w-[920px] mx-auto reveal-on-scroll" id="peta-ekosistem">
          <svg viewBox="0 0 920 440" class="w-full h-auto" role="img" aria-label="Peta ekosistem UNIFRAS: enam produk mengorbit satu akun">
            <!-- orbit -->
            <ellipse cx="460" cy="220" rx="360" ry="150" fill="none" stroke="#38BDF8" stroke-opacity="0.22" stroke-width="1.5"/>
            <ellipse cx="460" cy="220" rx="230" ry="95" fill="none" stroke="#38BDF8" stroke-opacity="0.12" stroke-width="1"/>

            <!-- garis penghubung pusat ke node -->
            <g stroke="#38BDF8" stroke-opacity="0.35" stroke-width="1">
              <line x1="460" y1="220" x2="100" y2="220"/>
              <line x1="460" y1="220" x2="820" y2="220"/>
              <line x1="460" y1="220" x2="230" y2="100"/>
              <line x1="460" y1="220" x2="690" y2="100"/>
              <line x1="460" y1="220" x2="230" y2="340"/>
              <line x1="460" y1="220" x2="690" y2="340"/>
            </g>

            <!-- node pusat -->
            <g class="ekos-node" data-target="#produk">
              <circle cx="460" cy="220" r="58" fill="#075AD2"/>
              <text x="460" y="216" text-anchor="middle" fill="#fff" font-size="18" font-weight="600" letter-spacing="0.5">UNIFRAS</text>
              <text x="460" y="238" text-anchor="middle" fill="#BFD6FF" font-size="11">satu akun</text>
            </g>

            <!-- node satelit. status dot: Live hijau, Beta biru, Dev amber, Segera abu -->
            <g class="ekos-node" data-target="#cell">
              <circle cx="100" cy="220" r="46" fill="#07142B" stroke="#38BDF8" stroke-opacity="0.5"/>
              <text x="100" y="214" text-anchor="middle" fill="#fff" font-size="13" font-weight="600">UnifrasCell</text>
              <text x="100" y="232" text-anchor="middle" fill="#94A3B8" font-size="10">Transaksi</text>
              <circle cx="136" cy="186" r="6" fill="#16A34A"/>
            </g>
            <g class="ekos-node" data-target="#market">
              <circle cx="820" cy="220" r="46" fill="#07142B" stroke="#38BDF8" stroke-opacity="0.5"/>
              <text x="820" y="214" text-anchor="middle" fill="#fff" font-size="13" font-weight="600">Market</text>
              <text x="820" y="232" text-anchor="middle" fill="#94A3B8" font-size="10">Data &amp; Pasar</text>
              <circle cx="856" cy="186" r="6" fill="#075AD2"/>
            </g>
            <g class="ekos-node" data-target="#produk">
              <circle cx="230" cy="100" r="44" fill="#07142B" stroke="#38BDF8" stroke-opacity="0.35"/>
              <text x="230" y="94" text-anchor="middle" fill="#fff" font-size="13" font-weight="600">News</text>
              <text x="230" y="112" text-anchor="middle" fill="#94A3B8" font-size="10">Media</text>
              <circle cx="264" cy="68" r="6" fill="#FFBF00"/>
            </g>
            <g class="ekos-node" data-target="#produk">
              <circle cx="690" cy="100" r="44" fill="#07142B" stroke="#38BDF8" stroke-opacity="0.35"/>
              <text x="690" y="94" text-anchor="middle" fill="#fff" font-size="13" font-weight="600">Bisnis</text>
              <text x="690" y="112" text-anchor="middle" fill="#94A3B8" font-size="10">Perangkat Lunak</text>
              <circle cx="724" cy="68" r="6" fill="#FFBF00"/>
            </g>
            <g class="ekos-node" data-target="#produk">
              <circle cx="230" cy="340" r="44" fill="#07142B" stroke="#38BDF8" stroke-opacity="0.35"/>
              <text x="230" y="334" text-anchor="middle" fill="#fff" font-size="13" font-weight="600">Pediatrika</text>
              <text x="230" y="352" text-anchor="middle" fill="#94A3B8" font-size="10">Keluarga</text>
              <circle cx="264" cy="308" r="6" fill="#FFBF00"/>
            </g>
            <g class="ekos-node" data-target="#produk">
              <circle cx="690" cy="340" r="44" fill="#07142B" stroke="#38BDF8" stroke-opacity="0.35"/>
              <text x="690" y="334" text-anchor="middle" fill="#fff" font-size="13" font-weight="600">Unifable</text>
              <text x="690" y="352" text-anchor="middle" fill="#94A3B8" font-size="10">Hiburan</text>
              <circle cx="724" cy="308" r="6" fill="#64748B"/>
            </g>
          </svg>
          <p class="text-center text-slate-500 text-[11px] mt-2">Klik node untuk melihat produk.</p>
        </div>
      </div>
    </section>

    <!-- ============================================================
         3. LEGENDA STATUS (pengganti marquee logo)
         ============================================================ -->
    <section id="status" class="bg-white py-10 px-4 border-b border-[#E5E7EB]">
      <div class="max-w-5xl mx-auto">
        <div class="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 mb-4 reveal-on-scroll">
          <span class="inline-flex items-center gap-1.5 rounded-full bg-[#16A34A]/10 text-[#16A34A] border border-[#16A34A]/20 px-3 py-1 text-xs font-semibold">
            <span class="size-1.5 rounded-full bg-[#16A34A]"></span>Live
          </span>
          <span class="inline-flex items-center gap-1.5 rounded-full bg-[#075AD2]/10 text-[#075AD2] border border-[#075AD2]/20 px-3 py-1 text-xs font-semibold">
            <span class="size-1.5 rounded-full bg-[#075AD2]"></span>Beta
          </span>
          <span class="inline-flex items-center gap-1.5 rounded-full bg-[#FFBF00]/15 text-[#8A6400] border border-[#FFBF00]/40 px-3 py-1 text-xs font-semibold">
            <span class="size-1.5 rounded-full bg-[#FFBF00]"></span>Dalam Pengembangan
          </span>
          <span class="inline-flex items-center gap-1.5 rounded-full bg-[#64748B]/10 text-[#64748B] border border-[#64748B]/20 px-3 py-1 text-xs font-semibold">
            <span class="size-1.5 rounded-full bg-[#64748B]"></span>Segera
          </span>
        </div>
        <p class="text-center text-[#5B6B84] text-xs sm:text-sm reveal-on-scroll">
          <span class="font-medium text-[#000036]">Live</span> bisa dipakai hari ini · <span class="font-medium text-[#000036]">Beta</span> bisa dicoba, masih disempurnakan · <span class="font-medium text-[#000036]">Dalam Pengembangan</span> sedang kami bangun · <span class="font-medium text-[#000036]">Segera</span> baru tahap persiapan
        </p>
      </div>
    </section>

    <!-- ============================================================
         4–13. PORTOFOLIO · CELL · AKUN · MARKET · PRINSIP ·
               PETA JALAN · KEMITRAAN · FAQ · CTA
         ============================================================ -->
    ${bodySections()}

  </main>

  <!-- ============================================================
       FOOTER per divisi
       ============================================================ -->
  ${footerSection()}

  <!-- Scripts -->
  <script src="/js/app.js" defer></script>
  ${globeScript()}
</body>
</html>`;
  return HTML_CONTENT;
}

/* ---------- Bagian body (§4–§12) ---------- */
function bodySections() {
  return sections.join('\n');
}

/* Warna status: Live #16A34A, Beta #075AD2, Dev #FFBF00, Segera #64748B */
const STATUS = {
  live: { label: 'Live', fg: '#16A34A' },
  beta: { label: 'Beta', fg: '#075AD2' },
  dev: { label: 'Dalam Pengembangan', fg: '#FFBF00', text: '#8A6400' },
  soon: { label: 'Segera', fg: '#64748B' },
};

function badge(kind) {
  const s = STATUS[kind];
  const bg = kind === 'dev' ? '#FFBF00' : s.fg;
  const alpha = kind === 'dev' ? '15' : '10';
  const text = kind === 'dev' ? s.text : s.fg;
  return `<span class="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold" style="background:${bg}/${alpha};color:${text};border-color:${bg}/30"><span class="size-1.5 rounded-full" style="background:${bg}"></span>${s.label}</span>`;
}

function productCard({ id, name, divisi, kind, desc, chips = [], cta, href, external, note, span }) {
  const isLive = kind === 'live' || kind === 'beta';
  const border = isLive
    ? 'bg-white border-[#E5E7EB] shadow-[0_4px_20px_rgba(0,0,54,0.05)]'
    : 'bg-white/50 border-dashed border-[#CBD5E1]';
  const ctaEl = isLive
    ? `<a href="${href}"${external ? ' target="_blank" rel="noopener noreferrer"' : ''} class="inline-flex items-center gap-1.5 rounded-[8px] bg-[#075AD2] text-white hover:bg-[#064cb3] text-xs font-semibold px-4 py-2 transition-all active:scale-[0.98]"><span>${cta}</span><span class="notranslate" translate="no">→</span></a>`
    : `<a href="${href}" class="text-xs font-medium text-[#075AD2] hover:underline">${cta}</a>`;
  const chipsEl = chips.length
    ? `<div class="flex flex-wrap gap-1.5 mb-4">${chips.map((c) => `<span class="rounded-[6px] bg-[#F2F4F8] text-[#5B6B84] px-2 py-0.5 text-[11px] font-medium">${c}</span>`).join('')}</div>`
    : '';
  const noteEl = note ? `<p class="text-[11px] text-[#94A3B8] mt-2">${note}</p>` : '';
  return `<article id="${id}" class="${span} rounded-[16px] ${border} p-6 sm:p-7 flex flex-col">
      <div class="flex items-start justify-between gap-3 mb-3">
        <div>
          <span class="text-[11px] font-medium uppercase tracking-wider text-[#5B6B84] block mb-0.5">${divisi}</span>
          <h3 class="text-lg font-semibold text-[#000036] tracking-tight">${name}</h3>
        </div>
        ${badge(kind)}
      </div>
      <p class="text-[#5B6B84] text-xs sm:text-[13px] leading-relaxed mb-4 flex-1">${desc}</p>
      ${chipsEl}
      <div class="flex items-center justify-between gap-3 mt-auto pt-1">
        ${ctaEl}
      </div>
      ${noteEl}
    </article>`;
}

/* ---------- §4 Portofolio bento ---------- */
const secPortofolio = `
  <section id="produk" class="py-20 px-4 bg-[#F2F4F8] border-t border-[#E5E7EB]">
    <div class="max-w-6xl mx-auto">
      <div class="text-center mb-10 reveal-on-scroll">
        <span class="text-[11px] font-medium uppercase tracking-wider text-[#075AD2] block mb-1">PRODUK</span>
        <h2 class="text-2xl sm:text-3xl md:text-4xl font-medium text-[#000036] tracking-tight">
          <span data-words>Enam lini produk, satu akun.</span>
        </h2>
        <p class="text-[#5B6B84] text-xs sm:text-sm max-w-xl mx-auto mt-2 leading-relaxed">
          Kenali apa yang sudah berjalan dan apa yang sedang kami siapkan.
        </p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-6 gap-4">
        ${productCard({ id: 'kartu-cell', name: 'UnifrasCell', divisi: 'Transaksi', kind: 'live', span: 'md:col-span-3 md:row-span-2', desc: 'Pulsa, paket data, token PLN, voucher game, dan pembayaran tagihan. Harga akhir tampil sebelum Anda membayar. Jika pengisian gagal, dana kembali ke saldo UNIFRAS Anda.', chips: ['QRIS', 'Transfer bank', 'Saldo UNIFRAS'], cta: 'Buka UnifrasCell', href: 'https://cell.unifras.com', external: true })}
        ${productCard({ id: 'kartu-market', name: 'UNIFRAS Market', divisi: 'Data & Pasar', kind: 'beta', span: 'md:col-span-2', desc: 'Pantau kurs, IHSG, dan indikator ekonomi dunia dalam satu tampilan. Data berasal dari sumber pihak ketiga dan dapat tertunda.', cta: 'Lihat Market', href: '/produk/market' })}
        ${productCard({ id: 'kartu-news', name: 'UNIFRAS News', divisi: 'Media', kind: 'dev', span: 'md:col-span-1', desc: 'Berita dan analisis teknologi, finansial, dan gaya hidup digital oleh redaksi bernama.', cta: 'Lihat arah pengembangan', href: '/produk/berita' })}
        ${productCard({ id: 'kartu-pediatrika', name: 'Pediatrika', divisi: 'Keluarga', kind: 'dev', span: 'md:col-span-2', desc: 'Pendamping orang tua untuk memantau tumbuh kembang anak. Data anak hanya diproses dengan persetujuan orang tua.', note: 'Bukan pengganti konsultasi tenaga kesehatan.', cta: 'Lihat Pediatrika', href: '/produk/pediatrika' })}
        ${productCard({ id: 'kartu-bisnis', name: 'UNIFRAS Bisnis', divisi: 'Perangkat Lunak', kind: 'dev', span: 'md:col-span-2', desc: 'Perangkat lunak langganan untuk membantu usaha kecil mencatat transaksi dan melihat laporan dengan lebih rapi.', cta: 'Lihat arah pengembangan', href: '/produk/saas' })}
        ${productCard({ id: 'kartu-unifable', name: 'Unifable', divisi: 'Hiburan', kind: 'soon', span: 'md:col-span-2', desc: 'Studio game UNIFRAS. Kami sedang menyiapkan karya pertamanya.', cta: 'Kabari saya', href: '/produk/unifable' })}
      </div>
    </div>
  </section>`;

/* ---------- §5 Sorotan UnifrasCell ---------- */
const secCell = `
  <section id="cell" class="py-20 px-4 bg-white border-t border-[#E5E7EB]">
    <div class="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
      <div class="reveal-on-scroll">
        <span class="text-[11px] font-medium uppercase tracking-wider text-[#075AD2] block mb-1">YANG SUDAH BERJALAN</span>
        <h2 class="text-2xl sm:text-3xl font-medium text-[#000036] tracking-tight mb-2">
          <span data-words>UnifrasCell: transaksi digital yang jelas dari awal sampai akhir.</span>
        </h2>
        <p class="text-[#5B6B84] text-xs sm:text-sm mb-6">Untuk kebutuhan harian: pulsa, kuota, listrik, game, dan tagihan.</p>
        <ol class="space-y-4">
          <li class="flex gap-3"><span class="shrink-0 size-6 rounded-full bg-[#075AD2]/10 text-[#075AD2] flex items-center justify-center text-xs font-bold">1</span><div><strong class="text-sm text-[#000036]">Harga akhir sebelum bayar.</strong> <span class="text-[#5B6B84] text-sm">Anda melihat nominal yang harus dibayar sebelum konfirmasi. Tanpa biaya tambahan di langkah terakhir.</span></div></li>
          <li class="flex gap-3"><span class="shrink-0 size-6 rounded-full bg-[#075AD2]/10 text-[#075AD2] flex items-center justify-center text-xs font-bold">2</span><div><strong class="text-sm text-[#000036]">Operator terdeteksi otomatis.</strong> <span class="text-[#5B6B84] text-sm">Masukkan nomor, kami kenali operatornya, Anda tinggal memilih nominal.</span></div></li>
          <li class="flex gap-3"><span class="shrink-0 size-6 rounded-full bg-[#075AD2]/10 text-[#075AD2] flex items-center justify-center text-xs font-bold">3</span><div><strong class="text-sm text-[#000036]">Gagal? Dana kembali ke saldo.</strong> <span class="text-[#5B6B84] text-sm">Jika pembayaran sudah masuk tetapi pengisian gagal, dana dikembalikan ke saldo UNIFRAS Anda sesuai Kebijakan Refund.</span></div></li>
        </ol>
        <div class="mt-6 flex flex-wrap items-center gap-3">
          <a href="https://cell.unifras.com" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 rounded-[8px] bg-[#075AD2] text-white hover:bg-[#064cb3] text-sm font-semibold px-5 py-2.5 transition-all active:scale-[0.98]"><span>Buka UnifrasCell</span><span class="notranslate" translate="no">→</span></a>
          <a href="/kebijakan-refund" class="text-xs font-medium text-[#5B6B84] hover:underline">Baca Kebijakan Refund</a>
        </div>
        <p class="text-[11px] text-[#94A3B8] mt-4">Bayar dengan QRIS, transfer bank, atau saldo UNIFRAS. Waktu pengisian bergantung pada operator, umumnya dalam hitungan detik hingga beberapa menit.</p>
      </div>
      <div class="reveal-on-scroll">
        <div class="rounded-[16px] overflow-hidden border border-[#E5E7EB] bg-white shadow-[0_4px_20px_rgba(0,0,54,0.05)]">
          <img src="/assets/unifrascell-hero.png" alt="Antarmuka UnifrasCell" class="w-full h-auto block" loading="lazy"/>
        </div>
      </div>
    </div>
  </section>`;

/* ---------- §6 Satu akun ---------- */
const secAkun = `
  <section id="akun" class="py-20 px-4 bg-[#F2F4F8] border-t border-[#E5E7EB]">
    <div class="max-w-5xl mx-auto">
      <div class="text-center mb-10 reveal-on-scroll">
        <span class="text-[11px] font-medium uppercase tracking-wider text-[#075AD2] block mb-1">SATU AKUN</span>
        <h2 class="text-2xl sm:text-3xl font-medium text-[#000036] tracking-tight">
          <span data-words>Daftar sekali. Gunakan di semua produk yang terhubung.</span>
        </h2>
        <p class="text-[#5B6B84] text-xs sm:text-sm max-w-xl mx-auto mt-2">Profil, saldo, dan riwayat Anda tersimpan di satu tempat. Data tetap dipisah per produk.</p>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="rounded-[14px] bg-white border border-[#E5E7EB] p-6 reveal-on-scroll"><h3 class="text-sm font-semibold text-[#000036] mb-2">Masuk sekali</h3><p class="text-[#5B6B84] text-xs leading-relaxed">Setelah masuk di satu produk UNIFRAS, Anda tidak perlu masuk lagi di produk lain yang sudah terhubung.</p></div>
        <div class="rounded-[14px] bg-white border border-[#E5E7EB] p-6 reveal-on-scroll"><h3 class="text-sm font-semibold text-[#000036] mb-2">Saldo UNIFRAS</h3><p class="text-[#5B6B84] text-xs leading-relaxed">Saldo untuk bertransaksi di dalam ekosistem UNIFRAS. Saldo bukan tabungan dan tidak berbunga.</p></div>
        <div class="rounded-[14px] bg-white border border-[#E5E7EB] p-6 reveal-on-scroll"><h3 class="text-sm font-semibold text-[#000036] mb-2">Data dipisah per produk</h3><p class="text-[#5B6B84] text-xs leading-relaxed">Misalnya data tumbuh kembang anak di Pediatrika tidak bercampur dengan data transaksi Anda di UnifrasCell.</p></div>
      </div>
      <div class="text-center mt-8 reveal-on-scroll">
        <a href="/register" class="inline-flex items-center justify-center rounded-[8px] bg-[#075AD2] text-white hover:bg-[#064cb3] text-sm font-semibold px-6 py-3 transition-all active:scale-[0.98] mr-3">Buat akun</a>
        <a href="/login" class="text-xs font-medium text-[#5B6B84] hover:underline">Sudah punya akun? Masuk</a>
      </div>
    </div>
  </section>`;

/* ---------- §7 Market + globe ---------- */
const secMarket = `
  <section id="market" class="py-20 px-4 bg-[#F2F4F8] border-t border-[#E5E7EB]">
    <div class="max-w-6xl mx-auto">
      <div class="mb-10 reveal-on-scroll">
        <span class="text-[11px] font-medium uppercase tracking-wider text-[#075AD2] block mb-1">DATA &amp; PASAR</span>
        <h2 class="text-2xl sm:text-3xl md:text-4xl font-medium text-[#000036] tracking-tight">
          <span data-words>Kurs, indeks, dan data ekonomi dunia dalam satu tampilan.</span>
        </h2>
        <p class="text-[#5B6B84] text-xs sm:text-sm max-w-xl mt-2">Dibangun dari sumber data terbuka, dengan status sumber yang ditampilkan apa adanya.</p>
      </div>
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch reveal-on-scroll">
        <div class="lg:col-span-5 rounded-[14px] bg-white border border-[#E5E7EB] p-7 flex flex-col justify-between">
          <ul class="space-y-3 mb-6">
            <li class="flex gap-2 text-[#5B6B84] text-sm"><span class="text-[#075AD2]">•</span>Tampilan peta dan indikator global</li>
            <li class="flex gap-2 text-[#5B6B84] text-sm"><span class="text-[#075AD2]">•</span>Status sumber ditampilkan: Tersedia, Tertunda, atau Belum tersedia</li>
            <li class="flex gap-2 text-[#5B6B84] text-sm"><span class="text-[#075AD2]">•</span>Tidak ada angka yang dikarang: jika data belum ada, kami tulis &quot;Data belum tersedia&quot;.</li>
          </ul>
          <div>
            <a href="/produk/market" class="inline-flex items-center gap-1.5 rounded-[8px] bg-[#075AD2] text-white hover:bg-[#064cb3] text-xs font-semibold px-4 py-2 transition-all"><span>Lihat UNIFRAS Market</span><span class="notranslate" translate="no">→</span></a>
            <p class="text-[11px] text-[#94A3B8] mt-3 leading-relaxed">Informasi di UNIFRAS Market bersifat umum dan bukan nasihat investasi. Data berasal dari sumber pihak ketiga dan dapat tertunda.</p>
          </div>
        </div>
        <div class="lg:col-span-7 rounded-[14px] bg-white border border-[#E5E7EB] p-7 flex flex-col justify-between min-h-[420px]">
          <div class="flex items-center justify-between mb-4">
            <div class="flex items-center gap-2">
              <svg class="size-4 text-[#075AD2] notranslate" translate="no" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
              <span class="text-[13px] font-semibold text-[#000036]">Peta Data Global</span>
            </div>
          </div>
          <div class="relative w-full flex items-center justify-center my-auto min-h-[320px]">
            <div class="globe-wrap relative size-[280px] sm:size-[320px] mx-auto flex items-center justify-center" id="globe-wrap">
              <canvas class="globe-canvas size-full rounded-full" id="globe-canvas" aria-label="Visualisasi data ekonomi global"></canvas>
            </div>
          </div>
          <p class="globe-note hidden text-center text-[11px] text-[#5B6B84]" id="globe-note"></p>
        </div>
      </div>
    </div>
  </section>`;

/* ---------- §8 Prinsip ---------- */
const secPrinsip = `
  <section id="prinsip" class="py-20 px-4 bg-white border-t border-[#E5E7EB]">
    <div class="max-w-6xl mx-auto">
      <div class="text-center mb-10 reveal-on-scroll">
        <span class="text-[11px] font-medium uppercase tracking-wider text-[#075AD2] block mb-1">PRINSIP</span>
        <h2 class="text-2xl sm:text-3xl font-medium text-[#000036] tracking-tight">
          <span data-words>Empat hal yang sama di setiap produk.</span>
        </h2>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="rounded-[14px] bg-[#F2F4F8] p-6 reveal-on-scroll"><h3 class="text-sm font-semibold text-[#000036] mb-2">Jujur soal status</h3><p class="text-[#5B6B84] text-xs leading-relaxed">Produk yang belum siap ditulis belum siap. Tidak ada angka atau fitur karangan.</p></div>
        <div class="rounded-[14px] bg-[#F2F4F8] p-6 reveal-on-scroll"><h3 class="text-sm font-semibold text-[#000036] mb-2">Data Anda dilindungi</h3><p class="text-[#5B6B84] text-xs leading-relaxed">Kata sandi disimpan sebagai hash satu arah. Kami tidak menyimpan PIN atau nomor kartu Anda. Pengelolaan data mengikuti UU No. 27 Tahun 2022.</p></div>
        <div class="rounded-[14px] bg-[#F2F4F8] p-6 reveal-on-scroll"><h3 class="text-sm font-semibold text-[#000036] mb-2">Aturan yang bisa dibaca</h3><p class="text-[#5B6B84] text-xs leading-relaxed">Syarat &amp; Ketentuan, Kebijakan Privasi, dan Kebijakan Refund tersedia terbuka.</p></div>
        <div class="rounded-[14px] bg-[#F2F4F8] p-6 reveal-on-scroll"><h3 class="text-sm font-semibold text-[#000036] mb-2">Badan hukum Indonesia</h3><p class="text-[#5B6B84] text-xs leading-relaxed">Dioperasikan oleh PT Unifras Digital Ekosistem. Pendaftaran PSE Privat sedang diproses; nomor dicantumkan setelah terbit.</p></div>
      </div>
      <div class="flex flex-wrap justify-center gap-5 mt-8 text-xs text-[#5B6B84] reveal-on-scroll">
        <a href="/syarat-ketentuan" class="hover:underline">Syarat &amp; Ketentuan</a>
        <a href="/kebijakan-privasi" class="hover:underline">Kebijakan Privasi</a>
        <a href="/kebijakan-refund" class="hover:underline">Kebijakan Refund</a>
      </div>
    </div>
  </section>`;

/* ---------- §9 Peta jalan ---------- */
const secPetaJalan = `
  <section id="peta-jalan" class="py-20 px-4 bg-[#F2F4F8] border-t border-[#E5E7EB]">
    <div class="max-w-5xl mx-auto">
      <div class="text-center mb-10 reveal-on-scroll">
        <h2 class="text-2xl sm:text-3xl font-medium text-[#000036] tracking-tight">
          <span data-words>Apa yang sedang kami bangun.</span>
        </h2>
        <p class="text-[#5B6B84] text-xs sm:text-sm max-w-xl mx-auto mt-2">Tanpa janji tanggal, hanya urutan prioritas. Kami mengabari saat sebuah produk siap.</p>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="rounded-[14px] bg-white border border-[#E5E7EB] p-6 reveal-on-scroll"><span class="text-[11px] font-medium uppercase tracking-wider text-[#16A34A] block mb-2">Fokus saat ini</span><p class="text-sm text-[#000036]">UnifrasCell, UNIFRAS Market</p></div>
        <div class="rounded-[14px] bg-white border border-[#E5E7EB] p-6 reveal-on-scroll"><span class="text-[11px] font-medium uppercase tracking-wider text-[#8A6400] block mb-2">Berikutnya</span><p class="text-sm text-[#000036]">UNIFRAS News, Pediatrika</p></div>
        <div class="rounded-[14px] bg-white border border-[#E5E7EB] p-6 reveal-on-scroll"><span class="text-[11px] font-medium uppercase tracking-wider text-[#64748B] block mb-2">Kemudian</span><p class="text-sm text-[#000036]">UNIFRAS Bisnis, Unifable</p></div>
      </div>
      <p class="text-center text-[11px] text-[#94A3B8] mt-5 reveal-on-scroll">Urutan dapat berubah mengikuti kesiapan produk.</p>
    </div>
  </section>`;

/* ---------- §10 Kemitraan ---------- */
const secKemitraan = `
  <section id="kemitraan" class="py-20 px-4 bg-white border-t border-[#E5E7EB]">
    <div class="max-w-6xl mx-auto">
      <div class="text-center mb-10 reveal-on-scroll">
        <span class="text-[11px] font-medium uppercase tracking-wider text-[#075AD2] block mb-1">BERGABUNG</span>
        <h2 class="text-2xl sm:text-3xl font-medium text-[#000036] tracking-tight">
          <span data-words>Bangun bersama UNIFRAS.</span>
        </h2>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="rounded-[14px] bg-[#F2F4F8] p-6 reveal-on-scroll"><h3 class="text-sm font-semibold text-[#000036] mb-2">Mitra bisnis</h3><p class="text-[#5B6B84] text-xs leading-relaxed mb-3">Punya usaha atau layanan yang ingin terhubung?</p><a href="mailto:partnership@unifras.com" class="text-xs font-medium text-[#075AD2] hover:underline">partnership@unifras.com</a></div>
        <div class="rounded-[14px] bg-[#F2F4F8] p-6 reveal-on-scroll"><h3 class="text-sm font-semibold text-[#000036] mb-2">Jurnalis &amp; kontributor</h3><p class="text-[#5B6B84] text-xs leading-relaxed mb-3">Redaksi UNIFRAS News menerima penulis lewat undangan dan verifikasi.</p><a href="mailto:press@unifras.com" class="text-xs font-medium text-[#075AD2] hover:underline">Ajukan diri</a></div>
        <div class="rounded-[14px] bg-[#F2F4F8] p-6 reveal-on-scroll"><h3 class="text-sm font-semibold text-[#000036] mb-2">Talenta</h3><p class="text-[#5B6B84] text-xs leading-relaxed mb-3">Belum ada lowongan terbuka, tetapi kami senang berkenalan.</p><a href="mailto:press@unifras.com" class="text-xs font-medium text-[#075AD2] hover:underline">Kirim portofolio</a></div>
        <div class="rounded-[14px] bg-[#F2F4F8] p-6 reveal-on-scroll"><h3 class="text-sm font-semibold text-[#000036] mb-2">Media &amp; press</h3><p class="text-[#5B6B84] text-xs leading-relaxed mb-3">Butuh narasumber atau materi?</p><a href="mailto:press@unifras.com" class="text-xs font-medium text-[#075AD2] hover:underline">press@unifras.com</a></div>
      </div>
    </div>
  </section>`;

/* ---------- §11 FAQ (8 Q — sinkron company.js) ---------- */
const FAQS = [
  ['Apa itu UNIFRAS?', 'UNIFRAS adalah grup produk digital Indonesia yang dioperasikan PT Unifras Digital Ekosistem. Produknya mencakup layanan transaksi (UnifrasCell) dan informasi pasar (UNIFRAS Market), serta produk lain yang sedang dikembangkan: UNIFRAS News, UNIFRAS Bisnis, Pediatrika, dan Unifable. Semuanya terhubung lewat satu akun.'],
  ['Produk apa saja yang sudah bisa dipakai?', 'Saat ini yang tersedia adalah UnifrasCell dan UNIFRAS Market dalam tahap beta. Produk lain sedang dikembangkan. Setiap produk diberi status Live, Beta, Dalam Pengembangan, atau Segera di halaman utama.'],
  ['Siapa yang mengelola UNIFRAS?', 'UNIFRAS dikelola oleh PT Unifras Digital Ekosistem, badan usaha terdaftar di Indonesia. Pendaftaran sebagai Penyelenggara Sistem Elektronik (PSE) Privat sedang diproses; nomor tanda daftar akan dicantumkan setelah terbit.'],
  ['Apa itu UnifrasCell?', 'UnifrasCell adalah layanan transaksi digital UNIFRAS di cell.unifras.com untuk membeli pulsa, paket data, token listrik PLN, voucher game, dan membayar tagihan. Harga akhir ditampilkan sebelum pembayaran, dan jika pengisian gagal dana dikembalikan ke saldo UNIFRAS pengguna sesuai Kebijakan Refund.'],
  ['Apakah satu akun bisa dipakai di semua produk?', 'Ya, untuk produk yang sudah terhubung. Anda cukup mendaftar sekali. Saldo UNIFRAS dipakai untuk bertransaksi di dalam ekosistem, bukan tabungan, dan tidak dapat dicairkan ke luar sistem.'],
  ['Bagaimana UNIFRAS melindungi data saya, terutama data anak di Pediatrika?', 'Pengelolaan data pribadi mengikuti UU No. 27 Tahun 2022. Kata sandi disimpan sebagai hash satu arah. Data anak hanya diproses dengan persetujuan orang tua atau wali dan disimpan terpisah dari data transaksi. Rincian ada di Kebijakan Privasi.'],
  ['Apakah UNIFRAS Market memberi nasihat investasi?', 'Tidak. Informasi di UNIFRAS Market bersifat umum dan bukan nasihat investasi. Data berasal dari sumber pihak ketiga dan dapat tertunda. Keputusan investasi sepenuhnya ada pada pengguna.'],
  ['Bagaimana cara bermitra, bergabung sebagai penulis, atau menghubungi UNIFRAS?', 'Untuk kemitraan, tulis ke partnership@unifras.com. Untuk media, press@unifras.com. Untuk bantuan transaksi, support@unifras.com atau halaman Kontak. Integrasi API untuk mitra sedang disiapkan.'],
];

const secFaq = `
  <section id="faq" class="py-20 px-4 bg-[#F2F4F8] border-t border-[#E5E7EB]">
    <div class="max-w-3xl mx-auto">
      <div class="text-center mb-10 reveal-on-scroll">
        <h2 class="text-2xl sm:text-3xl font-medium text-[#000036] tracking-tight"><span data-words>Pertanyaan yang sering diajukan.</span></h2>
      </div>
      <div class="space-y-3">
        ${FAQS.map(([q, a]) => `<details class="group bg-white border border-[#E5E7EB] rounded-[14px] p-5">
          <summary class="flex items-center justify-between gap-3 cursor-pointer list-none">
            <h3 class="text-sm font-semibold text-[#000036]">${q}</h3>
            <div class="shrink-0 text-[#5B6B84] group-open:text-[#075AD2]"><span class="group-open:hidden text-base font-bold">+</span><span class="hidden group-open:inline text-base font-bold">&minus;</span></div>
          </summary>
          <div class="mt-3 pt-3 border-t border-[#E5E7EB] text-[#5B6B84] text-xs leading-relaxed">${a}</div>
        </details>`).join('\n        ')}
      </div>
    </div>
  </section>`;

/* ---------- §12 CTA akhir ---------- */
const secCta = `
  <section id="mulai" class="py-20 px-4 bg-[#F2F4F8]">
    <div class="container-max max-w-5xl mx-auto reveal-on-scroll">
      <div class="rounded-[16px] bg-[#000036] text-white p-12 sm:p-16 text-center shadow-2xl">
        <div class="max-w-2xl mx-auto">
          <h2 class="text-2xl sm:text-3xl md:text-4xl font-medium tracking-tight leading-tight mb-3"><span data-words>Mulai dari produk yang sudah bisa Anda pakai.</span></h2>
          <p class="text-slate-300 text-xs sm:text-sm leading-relaxed mb-8">UnifrasCell sudah tersedia. Untuk produk lainnya, kami kabari saat siap.</p>
          <div class="flex flex-wrap items-center justify-center gap-3.5">
            <a href="https://cell.unifras.com" target="_blank" rel="noopener noreferrer" class="inline-flex items-center justify-center rounded-[8px] bg-white text-[#075AD2] hover:bg-slate-100 text-xs font-semibold px-5 py-2.5 shadow-md transition-all active:scale-[0.98]"><span>Buka UnifrasCell</span><span class="ml-1 notranslate" translate="no">→</span></a>
            <a href="/contact" class="inline-flex items-center justify-center rounded-[8px] bg-white/10 text-white border border-white/20 hover:bg-white/20 text-xs font-medium px-5 py-2.5 transition-all active:scale-[0.98]">Hubungi Kami</a>
          </div>
        </div>
      </div>
    </div>
  </section>`;

const sections = [secPortofolio, secCell, secAkun, secMarket, secPrinsip, secPetaJalan, secKemitraan, secFaq, secCta];

/* ---------- Footer ---------- */
function footerSection() {
  return `<footer class="border-t border-white/10 bg-[#000036] py-14 px-4 text-[#5B6B84] text-xs mt-auto">
    <div class="container-max max-w-6xl mx-auto flex flex-col gap-8">
      <div class="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        <div class="md:col-span-4">
          <div class="flex items-center gap-2.5 mb-3">
            <svg width="24" height="24" viewBox="0 0 32 32" fill="none" aria-hidden="true" class="shrink-0 notranslate" translate="no">
              <rect x="1.25" y="1.25" width="29.5" height="29.5" rx="8" stroke="#075AD2" stroke-width="1.5"/>
              <path d="M9 9v8.5A6.5 6.5 0 0 0 22 17.5V9" stroke="#075AD2" stroke-width="2.5" stroke-linecap="round"/>
              <circle cx="22" cy="9" r="2.4" fill="#FFBF00"/>
            </svg>
            <span class="font-bold tracking-[-0.03em] text-[17px] text-white notranslate" translate="no">UNIFRAS<span class="text-[#075AD2]">.</span></span>
          </div>
          <p class="text-slate-300 text-xs leading-relaxed max-w-sm mb-4">Grup produk digital Indonesia yang dioperasikan PT Unifras Digital Ekosistem.</p>
        </div>
        <div class="md:col-span-3 flex flex-col gap-2">
          <span class="font-semibold uppercase text-[11px] tracking-wider text-white mb-1">Produk</span>
          <a href="https://cell.unifras.com" class="hover:text-white transition-colors">UnifrasCell</a>
          <a href="/produk/market" class="hover:text-white transition-colors">UNIFRAS Market</a>
          <a href="/produk/berita" class="hover:text-white transition-colors">UNIFRAS News</a>
          <a href="/produk/saas" class="hover:text-white transition-colors">UNIFRAS Bisnis</a>
          <a href="/produk/pediatrika" class="hover:text-white transition-colors">Pediatrika</a>
          <a href="/produk/unifable" class="hover:text-white transition-colors">Unifable</a>
        </div>
        <div class="md:col-span-3 flex flex-col gap-2">
          <span class="font-semibold uppercase text-[11px] tracking-wider text-white mb-1">Perusahaan</span>
          <a href="/about" class="hover:text-white transition-colors">Tentang Kami</a>
          <a href="/contact" class="hover:text-white transition-colors">Kontak</a>
          <a href="#kemitraan" class="hover:text-white transition-colors">Kemitraan</a>
          <a href="mailto:press@unifras.com" class="hover:text-white transition-colors">Media &amp; Press</a>
        </div>
        <div class="md:col-span-2 flex flex-col gap-2">
          <span class="font-semibold uppercase text-[11px] tracking-wider text-white mb-1">Legal</span>
          <a href="/syarat-ketentuan" class="hover:text-white transition-colors">Syarat &amp; Ketentuan</a>
          <a href="/kebijakan-privasi" class="hover:text-white transition-colors">Kebijakan Privasi</a>
          <a href="/kebijakan-refund" class="hover:text-white transition-colors">Kebijakan Refund</a>
        </div>
      </div>
      <div class="border-t border-white/10 pt-6 flex flex-col gap-3 text-[11px] text-[#5B6B84]">
        <p>© 2026 PT Unifras Digital Ekosistem. Seluruh hak dilindungi.</p>
        <p class="text-[#475569] leading-relaxed">Nama dan logo operator, bank, dan layanan pihak ketiga adalah milik pemiliknya masing-masing. UNIFRAS tidak berafiliasi dengan mereka kecuali dinyatakan tertulis. Informasi di UNIFRAS Market bukan nasihat investasi.</p>
      </div>
    </div>
  </footer>`;
}

/* Globe script hanya jika file globe tersedia; kalau tidak, lewati agar tak ada 404. */
function globeScript() {
  const globePath = path.join(PUBLIC_DIR, 'js', 'globe.js');
  return fs.existsSync(globePath) ? '<script type="module" src="/js/globe.js" defer></script>' : '';
}

fs.writeFileSync(INDEX_PATH, renderHtml(), 'utf8');
console.log('Sudah menulis public/index.html (v3 perusahaan induk).');
