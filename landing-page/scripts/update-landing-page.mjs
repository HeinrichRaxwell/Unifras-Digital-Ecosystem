/**
 * scripts/update-landing-page.mjs
 *
 * Pembaruan terpadu halaman utama UNIFRAS (Brand Introduction + SuperApp Ecosystem Platform).
 * Menghilangkan section duplikat/filler, menanam komponen ScrollExpand (React-Bits port),
 * menyelaraskan palet brand blue #3B4574 + putih, dan menyempurnakan company profile
 * PT Unifras Digital Ekosistem.
 */
import fs from 'node:fs';
import path from 'node:path';

const AKAR = path.resolve(import.meta.dirname, '..');
const INDEX_PATH = path.join(AKAR, 'public', 'index.html');

console.log('Membaca index.html...');
const origHtml = fs.readFileSync(INDEX_PATH, 'utf8');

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

// ScrollExpand Section HTML
const SHOWCASE_SECTION = `
<!-- ============================================================
     SHOWCASE: ScrollExpand Platform Architecture (React-Bits Port)
     Transisi sinematik dari Hero ke Ekosistem Produk.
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
          <span class="eyebrow text-brand-300 mb-3">INFRASTRUKTUR TEKNOLOGI TERPADU</span>
          <h2 class="text-headline-xl font-bold text-white mb-4">Satu Identitas. Seluruh Layanan.</h2>
          <p class="max-w-2xl text-body-lg text-slate-200 mb-6">
            Dihubungkan oleh UNIFRAS Central Brain dengan standar enkripsi terisolasi untuk transaksi harian, operasional usaha, dan keterbukaan informasi.
          </p>
          <a href="#ekosistem" class="btn-primary text-label-md px-6 py-3">Jelajahi Portofolio Layanan</a>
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
`;

const idxHero = origHtml.indexOf('<section id="hero"');
const idxEko = origHtml.indexOf('<section id="ekosistem"');
const idxTentang = origHtml.indexOf('<section id="tentang"');
const idxWorldmap = origHtml.indexOf('<section id="worldmap"');
const idxWorldmapEnd = origHtml.indexOf('</section>', idxWorldmap) + 10;
const idxKeamanan = origHtml.indexOf('<section id="keamanan"');
const idxFaq = origHtml.indexOf('<section id="faq"');
const idxKontak = origHtml.indexOf('<section id="kontak"');
const idxFooter = origHtml.indexOf('<footer');

console.log('Section Indices:', {
  idxHero,
  idxEko,
  idxTentang,
  idxWorldmap,
  idxWorldmapEnd,
  idxKeamanan,
  idxFaq,
  idxKontak,
  idxFooter,
});

if (
  idxHero < 0 ||
  idxEko < 0 ||
  idxTentang < 0 ||
  idxWorldmap < 0 ||
  idxKeamanan < 0 ||
  idxFaq < 0 ||
  idxKontak < 0 ||
  idxFooter < 0
) {
  throw new Error('Seksi gagal ditemukan berdasarkan id');
}

// 1. HEAD & NAVBAR (sebelum #hero)
let headAndNav = origHtml.slice(0, idxHero);

// Update title and meta description
headAndNav = headAndNav.replace(
  /<title>.*?<\/title>/,
  '<title>PT Unifras Digital Ekosistem — Platform Ekosistem Digital Terpadu</title>'
);
headAndNav = headAndNav.replace(
  /<meta name="description" content=".*?">/,
  '<meta name="description" content="PT Unifras Digital Ekosistem membangun infrastruktur digital terpadu untuk kebutuhan transaksi harian, operasional usaha, dan keterbukaan informasi di Indonesia.">'
);

// Update .scroll-dots navigation
const newScrollDots = `
  <!-- Indikator scroll: garis progres + dots, tiap dot melompat ke section. -->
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
`;
headAndNav = headAndNav.replace(
  /<nav class="scroll-dots"[\s\S]*?<\/nav>/,
  newScrollDots.trim()
);

// Update navbar links
const newNavLinks = `
          <ul class="flex items-center gap-6 text-label-md font-medium">
            <li><a class="nav-link text-white/90 hover:text-white" href="#ekosistem">Ekosistem</a></li>
            <li><a class="nav-link text-white/90 hover:text-white" href="#showcase">Arsitektur</a></li>
            <li><a class="nav-link text-white/90 hover:text-white" href="#tentang">Tentang Kami</a></li>
            <li><a class="nav-link text-white/90 hover:text-white" href="#keamanan">Keamanan</a></li>
            <li><a class="nav-link text-white/90 hover:text-white" href="#kontak">Kontak</a></li>
          </ul>
`;
headAndNav = headAndNav.replace(
  /<ul class="flex items-center gap-6 text-label-md font-medium">[\s\S]*?<\/ul>/,
  newNavLinks.trim()
);

// 2. HERO: Brand Introduction + Live UnifrasCell Gateway
const NEW_HERO = `
<!-- ============================================================
     2. HERO: Brand Introduction + Live UnifrasCell Gateway
     ============================================================ -->
<section id="hero" class="relative overflow-hidden border-b border-white/[0.07] px-margin-mobile pb-24 pt-16 md:px-margin-desktop md:pb-32 md:pt-24 bg-brand-navy">
  <div class="container-max relative z-10 grid grid-cols-1 items-start gap-12 lg:grid-cols-2 lg:gap-16">
    <div class="flex flex-col gap-6">
      <div class="flex flex-wrap items-center gap-2.5">
        <span class="inline-flex items-center gap-1.5 rounded-full border border-brand-600/50 bg-brand-600/20 px-3 py-1 text-label-sm font-semibold tracking-wide text-brand-300">
          <span class="size-1.5 rounded-full bg-brand-amber animate-pulse" aria-hidden="true"></span>
          PT UNIFRAS DIGITAL EKOSISTEM
        </span>
        <p class="chip w-fit" id="cell-launch-chip" data-status-chip="cell">Memeriksa status layanan…</p>
      </div>

      <h1 id="hero-title" class="text-[32px] font-bold leading-tight tracking-[-0.02em] text-white md:text-headline-xl hero-wordmark">
        <span data-words>Satu Ekosistem Digital. Menghubungkan Transaksi, Usaha, dan Informasi.</span>
      </h1>

      <p class="max-w-xl text-body-md text-on-surface-variant md:text-body-lg">
        UNIFRAS membangun infrastruktur teknologi terpadu untuk kebutuhan utilitas masyarakat dan pengelolaan bisnis Indonesia. Dimulai dari <strong class="text-white font-semibold">UnifrasCell</strong> yang aktif melayani hari ini.
      </p>

      <ul class="mt-2 flex flex-col gap-3 text-body-md text-on-surface-variant">
        <li class="flex items-start gap-3">
          <span class="material-symbols-outlined shrink-0 text-brand-blue" aria-hidden="true">check_circle</span>
          <span><strong>Transparansi Harga Real-Time</strong> — harga final terlihat sebelum konfirmasi pembayaran</span>
        </li>
        <li class="flex items-start gap-3">
          <span class="material-symbols-outlined shrink-0 text-brand-blue" aria-hidden="true">check_circle</span>
          <span><strong>Audit Trail Mutasi</strong> — nomor referensi pelacakan otomatis untuk setiap mutasi</span>
        </li>
        <li class="flex items-start gap-3">
          <span class="material-symbols-outlined shrink-0 text-brand-blue" aria-hidden="true">check_circle</span>
          <span><strong>Single Sign-On (SSO)</strong> — satu identitas terpadu untuk seluruh portofolio layanan</span>
        </li>
      </ul>

      <div class="mt-6 flex flex-wrap gap-4">
        <a class="btn-primary" data-link="ppob" data-label-pending="Lihat status UnifrasCell" href="#cell-widget">
          Buka UnifrasCell
        </a>
        <a class="btn-ghost" href="#showcase">
          Jelajahi Arsitektur
        </a>
      </div>
    </div>

    <!-- Kolom kanan: Widget Transaksi UnifrasCell -->
    <div class="relative w-full">
      <div id="cell-widget" class="relative rounded-2xl border border-white/[0.12] bg-brand-900/90 p-6 shadow-2xl backdrop-blur-xl md:p-8">
        <div class="mb-6 flex items-center justify-between border-b border-white/[0.08] pb-4">
          <div class="flex items-center gap-3">
            <div class="flex size-10 items-center justify-center rounded-xl bg-brand-600/30 text-brand-300 border border-brand-600/50">
              <span class="material-symbols-outlined text-[22px]" aria-hidden="true">payments</span>
            </div>
            <div>
              <h2 class="text-title-md font-bold text-white leading-tight">UnifrasCell</h2>
              <p class="text-label-sm text-on-surface-variant">Layanan Transaksi Harian</p>
            </div>
          </div>
          <span id="cell-badge" class="chip shrink-0 chip-ok">Memeriksa status…</span>
        </div>

        <form id="cell-form" class="flex flex-col gap-5" onsubmit="return false;">
          <div>
            <label for="cell-phone" class="mb-2 block text-label-md font-semibold text-white">
              Nomor Ponsel (Pulsa &amp; Paket Data)
            </label>
            <div class="relative">
              <input
                id="cell-phone"
                type="tel"
                inputmode="numeric"
                autocomplete="tel"
                placeholder="Contoh: 081234567890"
                class="w-full rounded-xl border border-white/[0.15] bg-input-dark px-4 py-3.5 text-body-md text-white placeholder:text-on-surface-variant/40 focus:border-brand-blue focus:outline-none"
              />
              <span id="cell-operator" class="hidden absolute right-3 top-1/2 -translate-y-1/2 rounded-md bg-white/[0.08] px-2.5 py-1 text-label-sm font-semibold uppercase tracking-wider text-brand-300">
                Operator
              </span>
            </div>
          </div>

          <div>
            <label for="cell-nominal" class="mb-2 block text-label-md font-semibold text-white">
              Pilihan Nominal
            </label>
            <div class="relative">
              <select
                id="cell-nominal"
                disabled
                class="w-full rounded-xl border border-white/[0.15] bg-input-dark px-4 py-3.5 text-body-md text-white focus:border-brand-blue focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="">Masukkan nomor lebih dulu</option>
              </select>
            </div>
          </div>

          <button
            id="cell-submit"
            type="submit"
            disabled
            class="btn-primary w-full py-3.5 text-body-md font-bold tracking-wide"
          >
            Lanjutkan ke Pembayaran
          </button>

          <p id="cell-msg" class="text-center text-label-sm text-on-surface-variant min-h-[20px]" aria-live="polite">
            Memuat katalog produk…
          </p>
        </form>
      </div>
    </div>
  </div>
</section>
`;

// 3. EKOSISTEM: High-contrast light canvas
const NEW_EKOSISTEM = `
<!-- ============================================================
     3. PORTOFOLIO PRODUK EKOSISTEM
     ============================================================ -->
<section id="ekosistem" class="section section-light">
  <div class="container-max">
    <div class="mb-10 max-w-2xl">
      <span class="eyebrow mb-2 block">PORTOFOLIO LAYANAN</span>
      <h2 class="reveal mb-3 text-headline-lg-mobile font-bold tracking-[-0.01em] text-text-strong md:text-headline-lg">
        Satu Arah. Dibangun Bertahap.
      </h2>
      <p class="reveal text-body-md text-text-body md:text-body-lg">
        UNIFRAS mengembangkan layanan yang saling terhubung di atas satu infrastruktur akun tunggal. Dibuka ke publik satu per satu setelah teruji keandalannya.
      </p>
    </div>

    <div class="grid grid-cols-1 gap-gutter lg:grid-cols-3">
      <!-- UnifrasCell: 2 Kolom Dominan (Tersedia Sekarang) -->
      <div class="card-light card-light-hover reveal group flex flex-col justify-between lg:col-span-2">
        <div>
          <div class="mb-4 flex items-start justify-between gap-3">
            <div class="icon-tile-light">
              <span class="material-symbols-outlined" aria-hidden="true">payments</span>
            </div>
            <span class="badge-status badge-live" data-status-badge="cell">
              Tersedia sekarang
            </span>
          </div>

          <h3 class="mb-2 text-title-md font-bold text-text-strong md:text-headline-lg-mobile">UnifrasCell</h3>
          <p class="mb-6 text-body-md text-text-body">
            Infrastruktur transaksi harian: pengisian pulsa, paket data internet, token listrik PLN, dan pembayaran tagihan multi-biller. Harga final terlihat jelas sebelum konfirmasi, dan setiap mutasi tercatat dengan nomor referensi unik.
          </p>

          <dl class="mb-6 grid grid-cols-3 gap-3">
            <div class="stat-box">
              <dt class="text-label-sm text-text-muted">Produk aktif</dt>
              <dd class="tabular text-title-md font-bold text-text-strong" id="cell-produk">60</dd>
            </div>
            <div class="stat-box">
              <dt class="text-label-sm text-text-muted">Operator</dt>
              <dd class="tabular text-title-md font-bold text-text-strong" id="cell-brand">6</dd>
            </div>
            <div class="stat-box">
              <dt class="text-label-sm text-text-muted">Kanal Bayar</dt>
              <dd class="text-label-md font-semibold text-text-strong">Multi-PG &amp; Bank</dd>
            </div>
          </dl>
        </div>

        <div class="flex flex-wrap items-center gap-4 pt-4 border-t border-line">
          <a class="btn-primary" data-link="ppob" data-label-pending="Lihat status UnifrasCell" href="#cell-widget">
            Buka UnifrasCell
          </a>
          <span class="text-label-sm text-text-muted">Tersedia via web dan WhatsApp bot terverifikasi.</span>
        </div>
      </div>

      <!-- Unifras Bisnis / SaaS: 1 Kolom (Sedang Dibangun) -->
      <div class="card-light card-light-hover reveal reveal-d1 flex flex-col justify-between">
        <div>
          <div class="mb-4 flex items-start justify-between gap-3">
            <div class="icon-tile-light">
              <span class="material-symbols-outlined" aria-hidden="true">storefront</span>
            </div>
            <span class="badge-status badge-building">
              Sedang dibangun
            </span>
          </div>

          <h3 class="mb-2 text-title-md font-bold text-text-strong md:text-headline-lg-mobile">Unifras Bisnis</h3>
          <p class="mb-6 text-body-md text-text-body">
            Sistem manajemen operasional usaha untuk pelaku UMKM dan merchant. Mengintegrasikan kasir digital (POS), pencatatan pembukuan otomatis, dan manajemen inventaris stok barang.
          </p>

          <ul class="mb-6 flex flex-col gap-2.5 text-body-md text-text-body">
            <li class="flex items-center gap-2">
              <span class="material-symbols-outlined text-[18px] text-brand-blue-ink" aria-hidden="true">check</span>
              Kasir digital berbasis web &amp; mobile
            </li>
            <li class="flex items-center gap-2">
              <span class="material-symbols-outlined text-[18px] text-brand-blue-ink" aria-hidden="true">check</span>
              Pencatatan mutasi transaksi otomatis
            </li>
            <li class="flex items-center gap-2">
              <span class="material-symbols-outlined text-[18px] text-brand-blue-ink" aria-hidden="true">check</span>
              Laporan keuangan berkala untuk UMKM
            </li>
          </ul>
        </div>

        <div class="pt-4 border-t border-line">
          <a class="inline-flex min-h-[36px] items-center gap-1.5 py-1 text-label-md font-semibold text-brand-blue-ink hover:underline" href="/produk/saas">
            Pelajari arah produk <span class="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_forward</span>
          </a>
        </div>
      </div>

      <!-- Unifras News: 1 Kolom (Dalam Perencanaan) -->
      <div class="card-plan reveal flex flex-col justify-between">
        <div>
          <div class="mb-4 flex items-start justify-between gap-3">
            <div class="icon-tile-light">
              <span class="material-symbols-outlined" aria-hidden="true">newspaper</span>
            </div>
            <span class="badge-status badge-planned">
              Dalam perencanaan
            </span>
          </div>

          <h3 class="mb-2 text-title-md font-bold text-text-strong">Unifras News</h3>
          <p class="mb-4 text-body-md text-text-body">
            Portal kurasi jurnalisme independen yang menyajikan analisis ekonomi, perkembangan teknologi, dan kebijakan publik tanpa clickbait dan dengan sumber data yang dapat diverifikasi.
          </p>
        </div>

        <div class="pt-4 border-t border-line">
          <a class="inline-flex min-h-[36px] items-center gap-1.5 py-1 text-label-md font-semibold text-brand-blue-ink hover:underline" href="/produk/berita">
            Pelajari visi <span class="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_forward</span>
          </a>
        </div>
      </div>

      <!-- Unifras Market & WorldMap: 2 Kolom (Dalam Perencanaan) -->
      <div class="card-plan reveal reveal-d1 flex flex-col justify-between lg:col-span-2">
        <div>
          <div class="mb-4 flex items-start justify-between gap-3">
            <div class="icon-tile-light">
              <span class="material-symbols-outlined" aria-hidden="true">trending_up</span>
            </div>
            <span class="badge-status badge-planned">
              Dalam perencanaan
            </span>
          </div>

          <h3 class="mb-2 text-title-md font-bold text-text-strong">Unifras Market &amp; World Intelligence</h3>
          <p class="mb-4 text-body-md text-text-body">
            Intelijen makroekonomi global dan konteks pasar modal Indonesia. Menghubungkan 590+ sumber data resmi dunia (bank sentral, lembaga multilateral, bursa komoditas) untuk navigasi bisnis yang terarah.
          </p>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-line">
          <a class="inline-flex min-h-[36px] items-center gap-1.5 py-1 text-label-md font-semibold text-brand-blue-ink hover:underline" href="/produk/market">
            Pelajari visi <span class="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_forward</span>
          </a>
          <span class="text-label-sm text-text-muted">Visualisasi peta interaktif dapat dilihat di bawah.</span>
        </div>
      </div>
    </div>
  </div>
</section>
`;

// 4. TENTANG PERUSAHAAN (COMPANY PROFILE)
const NEW_TENTANG = `
<!-- ============================================================
     4. TENTANG PERUSAHAAN & TATA KELOLA (COMPANY PROFILE)
     ============================================================ -->
<section id="tentang" class="section section-light border-t border-line">
  <div class="container-max grid grid-cols-1 gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16 items-start">
    <div class="reveal">
      <span class="eyebrow mb-2 block">PROFIL PERUSAHAAN</span>
      <h2 class="mb-6 text-headline-lg-mobile font-bold tracking-[-0.01em] text-text-strong md:text-headline-lg">
        Mengenal PT Unifras Digital Ekosistem
      </h2>
      <div class="flex flex-col gap-4 text-body-md text-text-body md:text-body-lg">
        <p>
          <strong>PT Unifras Digital Ekosistem</strong> adalah perseroan teknologi Indonesia yang berfokus pada pembangunan infrastruktur digital terpadu. Kami meyakini bahwa masyarakat dan pelaku usaha membutuhkan platform yang transparan, tanpa perantara berlapis, dan dapat dipertanggungjawabkan secara operasional.
        </p>
        <p>
          Filosofi rekayasa kami berakar pada <strong>kejujuran teknis (Zero Dummy)</strong>: kami tidak mempublikasikan metrik fiktif atau menjanjikan fitur yang belum siap. Layanan dibuka bertahap melalui pengujian ketat demi menjamin stabilitas setiap transaksi.
        </p>
        <p>
          Melalui arsitektur <em>Single Sign-On (SSO)</em> Central Brain, pengguna dapat mengakses seluruh layanan ekosistem dengan satu akun terverifikasi tanpa perlu mendaftar ulang saat berpindah kebutuhan.
        </p>
      </div>

      <dl class="mt-8 grid grid-cols-1 gap-x-8 gap-y-4 border-t border-line pt-6 text-body-md sm:grid-cols-2">
        <div>
          <dt class="text-label-sm uppercase tracking-wide text-text-muted">Badan Hukum</dt>
          <dd class="mt-1 font-semibold text-text-strong">PT Unifras Digital Ekosistem</dd>
        </div>
        <div>
          <dt class="text-label-sm uppercase tracking-wide text-text-muted">Domisili Resmi</dt>
          <dd class="mt-1 font-semibold text-text-strong">Jakarta Selatan, DKI Jakarta</dd>
        </div>
        <div>
          <dt class="text-label-sm uppercase tracking-wide text-text-muted">Arsitektur Akun</dt>
          <dd class="mt-1 font-semibold text-text-strong">Central Brain SSO Terisolasi</dd>
        </div>
        <div>
          <dt class="text-label-sm uppercase tracking-wide text-text-muted">Kepatuhan Regulasi</dt>
          <dd class="mt-1 font-semibold text-text-strong">Pendaftaran PSE Komdigi (Dalam Proses)</dd>
        </div>
      </dl>
    </div>

    <div class="flex flex-col gap-4">
      <div class="card-light reveal p-6">
        <div class="mb-3 flex items-center gap-3">
          <div class="icon-tile-light">
            <span class="material-symbols-outlined" aria-hidden="true">verified_user</span>
          </div>
          <h3 class="text-title-md font-bold text-text-strong">Keandalan Operasional Nyata</h3>
        </div>
        <p class="text-body-md text-text-body">
          Setiap status layanan didasarkan pada telemetri sistem nyata. Kami tidak menggunakan data palsu untuk menciptakan kesan skala.
        </p>
      </div>

      <div class="card-light reveal reveal-d1 p-6">
        <div class="mb-3 flex items-center gap-3">
          <div class="icon-tile-light">
            <span class="material-symbols-outlined" aria-hidden="true">lock</span>
          </div>
          <h3 class="text-title-md font-bold text-text-strong">Privasi &amp; Isolasi Data</h3>
        </div>
        <p class="text-body-md text-text-body">
          Basis data dipisahkan per domain (multi-schema PostgreSQL) dan dilindungi protokol enkripsi modern sesuai Undang-Undang Perlindungan Data Pribadi (UU PDP).
        </p>
      </div>

      <div class="card-light reveal reveal-d2 p-6">
        <div class="mb-3 flex items-center gap-3">
          <div class="icon-tile-light">
            <span class="material-symbols-outlined" aria-hidden="true">transcribe</span>
          </div>
          <h3 class="text-title-md font-bold text-text-strong">Transparansi Tanpa Friksi</h3>
        </div>
        <p class="text-body-md text-text-body">
          Biaya transaksi diumumkan secara final sebelum pembayaran. Nomor referensi instan memudahkan konfirmasi status dan penanganan kendala.
        </p>
      </div>
    </div>
  </div>
</section>
`;

// 5. KEAMANAN & STANDAR KEPATUHAN
const NEW_KEAMANAN = `
<!-- ============================================================
     5. STANDAR KEAMANAN & PRIVASI
     ============================================================ -->
<section id="keamanan" class="section section-light border-t border-line">
  <div class="container-max">
    <div class="mb-12 max-w-2xl">
      <span class="eyebrow mb-2 block">KEAMANAN &amp; REGULASI</span>
      <h2 class="reveal mb-3 text-headline-lg-mobile font-bold tracking-[-0.01em] text-text-strong md:text-headline-lg">
        Standar Keamanan &amp; Perlindungan Data
      </h2>
      <p class="reveal text-body-md text-text-body md:text-body-lg">
        Infrastruktur teknologi UNIFRAS menerapkan standar keamanan berlapis untuk menjamin kerahasiaan identitas dan integritas transaksi.
      </p>
    </div>

    <div class="grid grid-cols-1 gap-gutter md:grid-cols-3">
      <div class="card-light reveal p-6 flex flex-col justify-between">
        <div>
          <div class="icon-tile-light mb-4">
            <span class="material-symbols-outlined" aria-hidden="true">key</span>
          </div>
          <h3 class="mb-2 text-title-md font-bold text-text-strong">Enkripsi &amp; Hashing Standar</h3>
          <p class="text-body-md text-text-body">
            Kata sandi di-hash menggunakan algoritma Bcrypt dengan salt unik. Sesi pengguna dilindungi token JWT dengan pembatasan masa berlaku dan cookie HttpOnly.
          </p>
        </div>
        <div class="mt-6 pt-4 border-t border-line text-label-sm text-text-muted">
          Proteksi brute-force &amp; rate-limiting aktif
        </div>
      </div>

      <div class="card-light reveal reveal-d1 p-6 flex flex-col justify-between">
        <div>
          <div class="icon-tile-light mb-4">
            <span class="material-symbols-outlined" aria-hidden="true">database</span>
          </div>
          <h3 class="mb-2 text-title-md font-bold text-text-strong">Isolasi Skema Basis Data</h3>
        </div>
        <p class="text-body-md text-text-body">
          Penyimpanan data dipisahkan secara ketat menggunakan multi-schema PostgreSQL (<code class="font-mono text-[13px] bg-canvas px-1.5 py-0.5 rounded text-brand-blue-ink">users</code>, <code class="font-mono text-[13px] bg-canvas px-1.5 py-0.5 rounded text-brand-blue-ink">ppob</code>, <code class="font-mono text-[13px] bg-canvas px-1.5 py-0.5 rounded text-brand-blue-ink">news</code>, <code class="font-mono text-[13px] bg-canvas px-1.5 py-0.5 rounded text-brand-blue-ink">saas</code>).
        </p>
        <div class="mt-6 pt-4 border-t border-line text-label-sm text-text-muted">
          Pemisahan wewenang &amp; hak akses terisolasi
        </div>
      </div>

      <div class="card-light reveal reveal-d2 p-6 flex flex-col justify-between">
        <div>
          <div class="icon-tile-light mb-4">
            <span class="material-symbols-outlined" aria-hidden="true">gavel</span>
          </div>
          <h3 class="mb-2 text-title-md font-bold text-text-strong">Kepatuhan UU PDP</h3>
          <p class="text-body-md text-text-body">
            Tata kelola pemrosesan data pribadi mematuhi Undang-Undang Pelindungan Data Pribadi (UU PDP). Data tidak diperjualbelikan kepada pihak ketiga.
          </p>
        </div>
        <div class="mt-6 pt-4 border-t border-line text-label-sm text-text-muted">
          Hak akses, koreksi, dan penghapusan data terjamin
        </div>
      </div>
    </div>
  </div>
</section>
`;

// Extract WorldMap section verbatim from original HTML
const WORLDMAP_SECTION = origHtml.slice(idxWorldmap, idxWorldmapEnd);

// Extract FAQ, Kontak, and Footer from original HTML (cleaning any broken contrast)
let FAQ_SECTION = origHtml.slice(idxFaq, idxKontak);
FAQ_SECTION = FAQ_SECTION.replace(/<h2 class="([^"]*)text-white([^"]*)"/g, '<h2 class="$1text-text-strong$2"');
FAQ_SECTION = FAQ_SECTION.replace(/<h3 class="([^"]*)text-white([^"]*)"/g, '<h3 class="$1text-text-strong$2"');
FAQ_SECTION = FAQ_SECTION.replace(/text-on-surface-variant/g, 'text-text-body');

const KONTAK_SECTION = origHtml.slice(idxKontak, idxFooter);
const FOOTER_SECTION = origHtml.slice(idxFooter);

// Assemble the final, coherent HTML
const FINAL_HTML = [
  headAndNav.trim(),
  NEW_HERO.trim(),
  SHOWCASE_SECTION.trim(),
  NEW_EKOSISTEM.trim(),
  NEW_TENTANG.trim(),
  WORLDMAP_SECTION.trim(),
  NEW_KEAMANAN.trim(),
  FAQ_SECTION.trim(),
  KONTAK_SECTION.trim(),
  FOOTER_SECTION.trim()
].join('\n\n');

fs.writeFileSync(INDEX_PATH, FINAL_HTML, 'utf8');
console.log(`Berhasil menulis index.html (${FINAL_HTML.length} bytes)!`);
