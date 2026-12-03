import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { company: C, SITE } = require('./company.js');
export const VERSION = '20261203d';
export const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
export const arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>';
export const diagonal = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M6 18 18 6M6 6h12v12"/></svg>';
const brand = '<img src="/assets/company-symbol.svg" alt="" width="38" height="38"><span>UNIFRAS</span>';
const footerBrand = brand.replace('/assets/company-symbol.svg', '/assets/company-symbol-backed.svg');

export function head(title, description, route, scripts = []) {
  const privatePage = ['/login','/register','/reset-sandi','/profile','/404'].includes(route);
  return `<!doctype html><html lang="id"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#ffffff"><link rel="canonical" href="${SITE}${route}">
${privatePage ? '<meta name="robots" content="noindex,follow">' : ''}
<meta property="og:type" content="website"><meta property="og:site_name" content="UNIFRAS"><meta property="og:locale" content="id_ID">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${SITE}${route}">
<meta property="og:image" content="${SITE}/assets/company-og-v2.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/favicon.svg?v=${VERSION}" type="image/svg+xml"><link rel="apple-touch-icon" href="/assets/company-touch-180.png"><link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/fonts/plex-sans-400.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/fonts/plex-sans-500.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/css/corporate.css?v=${VERSION}"><link rel="stylesheet" href="/css/corporate-theme.css?v=${VERSION}"><script src="/js/corporate.js?v=${VERSION}" defer></script>
${scripts.map(file=>`<script src="/js/${esc(file)}?v=${VERSION}" defer></script>`).join('\n')}
</head><body class="company-site"><a class="skip-link" href="#main">Lewati ke konten</a>`;
}

export function header(active = '') {
  return `<header class="company-header"><div class="site-width header-inner"><a class="company-brand" href="/" aria-label="UNIFRAS — beranda">${brand}</a>
<nav class="desktop-nav" aria-label="Navigasi utama"><a href="/about"${active==='about'?' aria-current="page"':''}>Perusahaan</a><a href="/#bisnis">Bisnis kami</a><a href="/#pendekatan">Cara kami membangun</a></nav>
<div class="header-actions"><div class="account-shell" data-account-shell>
<a class="account-link account-login" data-account-login href="/login">Masuk ${diagonal}</a>
<button type="button" id="account-toggle" class="account-toggle" aria-expanded="false" aria-controls="account-menu" aria-label="Buka menu akun" hidden><span class="account-avatar" data-account-avatar aria-hidden="true"></span><span data-account-shortname>Akun saya</span><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m5 8 5 5 5-5"/></svg></button>
<div id="account-menu" class="account-menu" hidden><div class="account-summary"><strong data-account-name>Akun UNIFRAS</strong><span data-account-email></span></div><a href="/profile">Profil & pengaturan ${diagonal}</a><a href="/profile#keamanan">Keamanan akun ${diagonal}</a><a href="/contact">Pusat bantuan ${diagonal}</a><button type="button" data-account-logout>Keluar dari akun</button><p class="account-menu-notice" role="status" aria-live="polite"></p></div></div>
<a class="button button--small header-contact" href="/contact">Mari terhubung ${arrow}</a><button class="menu-toggle" type="button" aria-controls="company-menu" aria-expanded="false" aria-label="Buka navigasi"><span></span><span></span></button></div></div>
<noscript><nav class="noscript-navigation" aria-label="Navigasi tanpa JavaScript"><a href="/about">Perusahaan</a><a href="/#bisnis">Bisnis kami</a><a href="/kebijakan">Kebijakan</a><a href="/login">Masuk</a></nav></noscript>
<nav id="company-menu" class="mobile-menu" aria-label="Navigasi seluler" hidden><a href="/about">Perusahaan</a><a href="/#bisnis">Bisnis kami</a><a href="/#pendekatan">Cara kami membangun</a><a href="/kebijakan">Kebijakan & ketentuan</a><a href="/contact">Hubungi kami</a><a href="/login" data-account-link>Akun UNIFRAS ${diagonal}</a></nav><span class="sr-only" role="status" data-session-notice></span></header>`;
}

export function footer() {
  return `<footer class="company-footer"><div class="site-width"><div class="footer-top"><div><a class="company-brand" href="/" aria-label="UNIFRAS — beranda">${footerBrand}</a><p>Perusahaan Indonesia.<br>Teknologi dan bisnis lintas bidang.</p></div><nav aria-label="Perusahaan"><strong>Perusahaan</strong><a href="/about">Tentang UNIFRAS</a><a href="/#bisnis">Bisnis kami</a><a href="/contact">Hubungi kami</a><a href="/login" data-account-link>Akun UNIFRAS</a></nav><nav aria-label="Kebijakan & ketentuan"><strong>Kebijakan & ketentuan</strong><a href="/kebijakan">Pusat kebijakan</a><a href="/kebijakan-privasi">Kebijakan privasi</a><a href="/syarat-ketentuan">Syarat penggunaan</a><a href="/kebijakan-refund">Pengembalian dana</a></nav><div class="footer-contact"><strong>Mari terhubung</strong><a href="mailto:${C.email.partnership}">${C.email.partnership}</a><a href="mailto:${C.email.support}">${C.email.support}</a><span>Indonesia</span></div></div><div class="footer-wordmark" aria-hidden="true">UNIFRAS</div><div class="footer-bottom"><p>© ${new Date().getUTCFullYear()} ${C.legalName}</p><a href="/kebijakan">Transparansi & kebijakan layanan</a><a href="#main" class="back-top">Kembali ke atas ↑</a></div></div></footer></body></html>`;
}
