import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { company: C, SITE } = require('../src/company.js');
const { portfolio, explorations } = require('../src/portfolio.js');
const OUT = path.resolve(import.meta.dirname, '../public');
const VERSION = '20261203a';
const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
const arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>';
const diagonal = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M6 18 18 6M6 6h12v12"/></svg>';
const brand = '<img src="/assets/company-symbol.svg" alt="" width="38" height="38"><span>UNIFRAS</span>';

function head(title, description, route) {
  return `<!doctype html><html lang="id"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#f7f8f5"><link rel="canonical" href="${SITE}${route}">
<meta property="og:type" content="website"><meta property="og:site_name" content="UNIFRAS"><meta property="og:locale" content="id_ID">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${SITE}${route}">
<meta property="og:image" content="${SITE}/assets/company-og.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/company-symbol.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/assets/company-touch-180.png"><link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/fonts/switzer/switzer-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/switzer/switzer-500.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/css/corporate.css?v=${VERSION}">
<script src="/js/corporate.js?v=${VERSION}" defer></script>
</head><body class="company-site"><a class="skip-link" href="#main">Lewati ke konten</a>`;
}

function header(active = '') {
  return `<header class="company-header"><div class="site-width header-inner">
<a class="company-brand" href="/" aria-label="UNIFRAS — beranda">${brand}</a>
<nav class="desktop-nav" aria-label="Navigasi utama">
<a href="/about"${active === 'about' ? ' aria-current="page"' : ''}>Perusahaan</a><a href="/#bisnis">Bisnis kami</a><a href="/#pendekatan">Cara kami membangun</a>
</nav><div class="header-actions"><a class="account-link" data-account-link href="/login">Akun ${diagonal}</a><a class="button button--small header-contact" href="/contact">Mari terhubung ${arrow}</a>
<button class="menu-toggle" type="button" aria-controls="company-menu" aria-expanded="false" aria-label="Buka navigasi"><span></span><span></span></button></div></div>
<noscript><nav class="noscript-navigation" aria-label="Navigasi tanpa JavaScript"><a href="/about">Perusahaan</a><a href="/#bisnis">Bisnis kami</a><a href="/contact">Kontak</a></nav></noscript>
<nav id="company-menu" class="mobile-menu" aria-label="Navigasi seluler" hidden><a href="/about">Perusahaan</a><a href="/#bisnis">Bisnis kami</a><a href="/#pendekatan">Cara kami membangun</a><a href="/contact">Hubungi kami</a><a href="/login" data-account-link>Akun UNIFRAS ${diagonal}</a></nav></header>`;
}

function footer() {
  return `<footer class="company-footer"><div class="site-width"><div class="footer-top"><div><a class="company-brand" href="/" aria-label="UNIFRAS — beranda">${brand}</a><p>Beragam usaha.<br>Satu visi ke depan.</p></div><nav aria-label="Navigasi footer"><a href="/about">Perusahaan</a><a href="/#bisnis">Bisnis kami</a><a href="/contact">Hubungi kami</a><a href="/login" data-account-link>Akun UNIFRAS</a></nav><div class="footer-contact"><span>Mulai percakapan</span><a href="mailto:${C.email.partnership}">${C.email.partnership}</a><span>Indonesia</span></div></div>
<div class="footer-wordmark" aria-hidden="true">UNIFRAS</div><div class="footer-bottom"><p>© ${new Date().getUTCFullYear()} ${C.legalName}</p><nav aria-label="Kebijakan"><a href="/kebijakan-privasi">Privasi</a><a href="/syarat-ketentuan">Syarat penggunaan</a><a href="/kebijakan-refund">Kebijakan refund</a></nav><a href="#main" class="back-top" aria-label="Kembali ke atas">Kembali ke atas ↑</a></div></div></footer></body></html>`;
}

function partnership() {
  return `<section class="partnership site-width" id="kemitraan"><div class="section-label"><span>Terbuka untuk percakapan</span><span>Langkah berikutnya</span></div><div class="partnership-content"><h2>Ada yang ingin kita<br>bangun <em>bersama?</em></h2><div><p>Gagasan yang baik bisa datang dari mana saja. Mari bicarakan peluang kerja sama, kolaborasi, atau hal yang ingin Anda kembangkan.</p><a href="/contact" class="button">Mulai percakapan ${arrow}</a></div></div></section>`;
}

function art(product) {
  if (product.visual === 'pediatrika') return `<div class="brand-art art-pediatrika" aria-label="Identitas konsep Pediatrika, aplikasi dalam pengembangan"><span class="art-note">Kesehatan & tumbuh kembang anak</span><svg class="pediatrika-plant" viewBox="0 0 360 260" fill="none" aria-hidden="true"><path d="M181 234V79" stroke="currentColor" stroke-width="3"/><path d="M180 176C116 180 76 153 73 108c60-6 106 13 107 68Z" fill="currentColor" opacity=".8"/><path d="M182 137c59 6 98-21 106-62-58-8-104 10-106 62Z" fill="currentColor"/><path d="M180 92c-34-21-49-48-35-79 36 17 51 45 35 79Z" fill="currentColor" opacity=".65"/><path d="M99 234h164" stroke="currentColor" stroke-width="2"/><circle cx="67" cy="59" r="17" stroke="currentColor" stroke-width="2"/><circle cx="298" cy="182" r="10" fill="currentColor" opacity=".4"/></svg><div class="pediatrika-logotype">pediatrika<span>Teman tumbuh keluarga.</span></div></div>`;
  if (product.visual === 'unifable') return `<div class="brand-art art-unifable"><img src="/assets/wanderer.jpg" alt="Ilustrasi arah kreatif Unifable; bukan cuplikan game" width="1280" height="1639" loading="lazy"><span class="art-note">Independent game studio</span><div class="unifable-logotype">Unifable<span>Stories, made playable.</span></div><span class="art-caption">Ilustrasi arah kreatif · dalam pengembangan</span></div>`;
  return `<div class="brand-art art-identity art-identity--${product.visual}" aria-label="Identitas ${esc(product.name)}"><span class="art-note">${esc(product.category)}</span><span class="identity-monogram" aria-hidden="true">${product.visual === 'cell' ? 'c' : product.visual === 'market' ? 'm' : product.visual === 'bisnis' ? 'b' : 'n'}<i></i></span><span class="identity-name">${esc(product.name)}</span></div>`;
}

function home() {
  const description = 'UNIFRAS membangun berbagai produk dan bisnis di bidang teknologi, kesehatan keluarga, dan hiburan. Kenali Pediatrika, Unifable, serta portofolio pengembangan kami.';
  return head('UNIFRAS — Beragam usaha. Satu visi ke depan.', description, '/') + header() + `<main id="main" tabindex="-1">
<section class="company-hero site-width" aria-labelledby="hero-title"><div class="hero-copy"><p class="eyebrow"><span class="eyebrow-line"></span>Perusahaan Indonesia. Pandangan jangka panjang.</p><h1 id="hero-title">Beragam usaha.<br>Satu visi<br><em>ke depan.</em></h1><p class="hero-description">Kami membangun produk dan bisnis di bidang teknologi, kesehatan keluarga, dan hiburan. Satu per satu, dengan tujuan untuk terus bertumbuh.</p><a class="text-link hero-link" href="#bisnis">Kenali bisnis kami <span>${arrow}</span></a></div>
<figure class="hero-visual"><img src="/assets/company-architecture.jpg" alt="Ilustrasi arsitektur modern sebagai gambaran pembangunan jangka panjang" width="1600" height="1067" fetchpriority="high"><figcaption><span>Berawal dari ide.<br>Dibangun untuk bertumbuh.</span><span class="hero-visual-number" aria-hidden="true">↗</span></figcaption></figure><div class="hero-footer"><span>PT Unifras Digital Ekosistem</span><a href="#tentang">Jelajahi UNIFRAS <span aria-hidden="true">↓</span></a></div></section>

<section class="company-intro site-width" id="tentang"><div class="section-label"><span>01 / Perusahaan</span><span>Dari gagasan menjadi usaha</span></div><div class="intro-grid"><h2>Berawal dari teknologi.<br>Terbuka pada<br><em>kemungkinan baru.</em></h2><div class="intro-body"><p>UNIFRAS adalah rumah bagi berbagai produk dan bisnis yang kami kembangkan. Setiap inisiatif berangkat dari kebutuhan yang berbeda, dengan identitas dan pengguna yang juga berbeda.</p><p>Kami sedang membangun fondasinya: dari layanan digital sehari-hari, pendamping keluarga, hingga studio game. Arah kami luas. Pengerjaannya tetap bertahap.</p><a class="text-link" href="/about">Lebih dekat dengan UNIFRAS ${diagonal}</a></div></div></section>

<section class="portfolio-section" id="bisnis"><span id="produk" class="anchor-alias" aria-hidden="true"></span><div class="site-width"><div class="section-label"><span>02 / Portofolio</span><span>Bisnis dengan fokusnya masing-masing</span></div><div class="section-heading"><h2>Nama yang berbeda.<br>Semangat yang <em>sama.</em></h2><p>Kenali apa yang sedang kami bangun, untuk siapa, dan sejauh mana perkembangannya.</p></div>
<div class="featured-brands">${portfolio.slice(0,2).map(p => `<article class="featured-brand">${art(p)}<div class="feature-meta"><span>${esc(p.category)}</span><span class="product-status">${esc(p.status)}</span></div><h3><a href="/produk/${p.slug}">${esc(p.name)} ${diagonal}</a></h3><p>${esc(p.description)}</p><a href="/produk/${p.slug}" class="text-link feature-detail">Kenali ${esc(p.name)} ${arrow}</a></article>`).join('')}</div>
<div class="portfolio-directory"><div class="directory-header"><h3>Seluruh portofolio</h3><p id="portfolio-count" role="status" aria-live="polite">${portfolio.length} inisiatif · dikembangkan bertahap</p></div><div class="portfolio-controls" role="group" aria-label="Saring portofolio menurut bidang">${[['all','Semua'],['technology','Teknologi'],['health','Kesehatan'],['play','Hiburan'],['media','Media']].map(([value,label])=>`<button type="button" data-portfolio-filter="${value}" aria-pressed="${value==='all'}">${label}</button>`).join('')}</div>
<div class="portfolio-list">${portfolio.map((p,i)=>`<article class="portfolio-row" data-sector="${p.filter}"><span class="portfolio-index">${String(i+1).padStart(2,'0')}</span><h4><a href="/produk/${p.slug}">${esc(p.name)}</a></h4><p>${esc(p.category)}</p><span class="product-status product-status--${p.phase}">${esc(p.status)}</span><a href="/produk/${p.slug}" class="portfolio-arrow" aria-label="Kenali ${esc(p.name)}">${diagonal}</a></article>`).join('')}</div></div></div></section>

<section class="approach-section site-width" id="pendekatan"><span id="akun" class="anchor-alias" aria-hidden="true"></span><div class="section-label"><span>03 / Cara kami membangun</span><span>Ambisi besar. Langkah yang terarah.</span></div><div class="approach-grid"><div><h2>Berpikir panjang.<br>Mengerjakan<br><em>yang berarti.</em></h2><p class="section-description">Kami ingin tumbuh melalui usaha yang layak dibangun dan mampu dikembangkan dengan baik.</p></div><div class="principle-list"><article><span>01</span><div><h3>Mulai dari kebutuhan nyata</h3><p>Memahami persoalan dan orang yang mengalaminya menjadi titik awal pengembangan.</p></div></article><article><span>02</span><div><h3>Bangun satu per satu</h3><p>Prioritas mengikuti kesiapan produk, tim, dan sumber daya. Setiap inisiatif mendapat ruang untuk diuji dan diperbaiki.</p></div></article><article><span>03</span><div><h3>Pelihara untuk jangka panjang</h3><p>Peluncuran adalah awal perjalanan. Kualitas pengalaman, operasional, dan hubungan dengan pengguna perlu terus dirawat.</p></div></article></div></div></section>

<section class="exploration-section"><div class="site-width"><div class="section-label"><span>04 / Ruang berikutnya</span><span>Arah eksplorasi jangka panjang</span></div><div class="exploration-grid"><div><h2>Masih banyak<br>yang bisa<br><em>kita bangun.</em></h2><p class="section-description">Kami membuka ruang bagi gagasan di luar portofolio saat ini. Bidang berikut masih menjadi arah eksplorasi, belum merupakan layanan yang tersedia.</p></div><div class="exploration-list">${explorations.map((p,i)=>`<details><summary><span>${String(i+1).padStart(2,'0')}</span>${esc(p.title)}<span class="details-sign" aria-hidden="true">+</span></summary><p>${esc(p.description)}</p></details>`).join('')}</div></div></div></section>

${partnership()}
<section class="company-faq site-width" id="faq"><div><span class="eyebrow">Mengenal UNIFRAS</span><h2>Beberapa hal<br>yang mungkin<br>ingin Anda tahu.</h2></div><div>${C.faq.map(f=>`<details><summary>${esc(f.q)}<span aria-hidden="true">+</span></summary><p>${esc(f.a)}</p></details>`).join('')}</div></section>
</main>` + footer();
}

function productPage(p) {
  return head(`${p.name} — ${p.category} | UNIFRAS`, p.description, `/produk/${p.slug}`) + header() + `<main id="main" tabindex="-1" class="product-page site-width"><nav class="breadcrumbs" aria-label="Breadcrumb"><a href="/">UNIFRAS</a><span>/</span><a href="/#bisnis">Portofolio</a><span>/</span><span aria-current="page">${esc(p.name)}</span></nav><div class="product-hero"><div><p class="eyebrow">${esc(p.category)} · bagian dari UNIFRAS</p><h1>${esc(p.name)}</h1><p class="product-tagline">${esc(p.headline)}</p><span class="product-status product-status--${p.phase}">${esc(p.status)}</span><p class="product-description">${esc(p.detail)}</p><a class="text-link" href="/contact?topic=${encodeURIComponent(p.name)}">Bicarakan ${esc(p.name)} ${diagonal}</a></div>${art(p)}</div><section class="product-information"><div><span class="eyebrow">Arah pengembangan</span><h2>Fokus yang<br>sedang dibangun.</h2></div><div><ul>${p.directions.map(d=>`<li>${esc(d)}</li>`).join('')}</ul><div class="availability-note"><h3>Status ketersediaan</h3><p>${esc(p.availability)}</p>${p.preview?`<a class="text-link" href="${esc(p.preview)}" target="_blank" rel="noopener">Lihat versi uji coba ${diagonal}</a>`:''}</div></div></section><a href="/#bisnis" class="text-link product-back">← Kembali ke seluruh portofolio</a></main>` + footer();
}

function aboutPage() {
  return head('Perusahaan — Cara UNIFRAS membangun masa depan', C.definition, '/about') + header('about') + `<main id="main" tabindex="-1"><section class="about-hero site-width"><p class="eyebrow">Mengenal UNIFRAS</p><h1>Perusahaan yang<br>memberi ruang<br>untuk <em>bertumbuh.</em></h1><div class="about-intro"><p>UNIFRAS menaungi pengembangan berbagai produk dan bisnis. Kami berawal dari teknologi, dengan pandangan yang terbuka pada bidang-bidang lain.</p><p>Setiap inisiatif memiliki persoalan, pengguna, dan identitas sendiri. Yang menyatukannya adalah keinginan untuk membangun usaha dengan fokus dan tujuan jangka panjang.</p></div><figure class="about-image"><img src="/assets/company-architecture.jpg" width="1600" height="1067" alt="Ilustrasi arsitektur, mewakili gagasan membangun fondasi yang kuat"><figcaption>Berawal dari fondasi. Bertumbuh melalui langkah berikutnya.</figcaption></figure></section><section class="site-width about-principles"><div class="section-label"><span>Identitas perusahaan</span><span>PT Unifras Digital Ekosistem</span></div><div class="intro-grid"><h2>Arah yang luas.<br>Langkah yang<br><em>tetap terukur.</em></h2><div class="intro-body"><p>Hari ini, portofolio pengembangan kami mencakup layanan digital, perangkat usaha, informasi pasar, kesehatan keluarga, media, dan game.</p><p>Pediatrika dan Unifable menunjukkan bahwa ruang UNIFRAS melampaui satu jenis layanan. Ke depan, peluang lain akan dievaluasi berdasarkan kebutuhan, kelayakan, dan kesiapan sumber daya.</p><p>Kami menampilkan status setiap inisiatif secara terbuka. Produk yang masih diuji, dikembangkan, atau direncanakan tidak ditampilkan sebagai layanan yang sudah matang.</p><a href="/#bisnis" class="text-link">Jelajahi portofolio ${arrow}</a></div></div></section>${partnership()}</main>` + footer();
}

function contactPage() {
  return head('Hubungi UNIFRAS — Kemitraan, produk, dan percakapan baru', 'Hubungi UNIFRAS untuk kemitraan, kolaborasi, bantuan produk, atau pertanyaan media melalui kanal yang sesuai.', '/contact') + header('contact') + `<main id="main" tabindex="-1" class="contact-page site-width" data-portfolio-topics="${esc(portfolio.map(p=>p.name).join('|'))}"><p class="eyebrow">Hubungi UNIFRAS</p><h1>Percakapan baik<br>bisa menjadi<br><em>awal yang besar.</em></h1><p class="contact-intro">Pilih kanal yang sesuai agar pesan Anda sampai ke tujuan yang tepat. Ceritakan kebutuhan atau gagasan Anda dengan singkat dan jelas.</p><div class="contact-channels">${[
['01','Kemitraan & kolaborasi','Untuk gagasan usaha, kolaborasi produk, dan peluang membangun bersama.',C.email.partnership,'Usulan kerja sama UNIFRAS'],
['02','Bantuan produk & transaksi','Sertakan nama produk, kode referensi bila ada, dan penjelasan kendala. Jangan kirim kata sandi, PIN, atau OTP.',C.email.support,'Bantuan produk UNIFRAS'],
['03','Media & informasi perusahaan','Untuk pertanyaan media, informasi perusahaan, dan bahan komunikasi.',C.email.press,'Informasi perusahaan UNIFRAS'],
].map(([i,title,body,email,subject])=>`<article><span class="portfolio-index">${i}</span><h2>${title}</h2><p>${body}</p><a href="mailto:${email}?subject=${encodeURIComponent(subject)}" class="contact-email">${email} ${diagonal}</a><button type="button" class="copy-email" data-copy-email="${email}">Salin alamat email</button></article>`).join('')}</div><p class="contact-feedback" role="status" aria-live="polite"></p><div class="contact-expectation"><h2>Supaya percakapannya lebih mudah.</h2><p>Untuk kemitraan, perkenalkan diri atau organisasi Anda, jelaskan gagasan utamanya, dan sertakan cara menghubungi Anda kembali. Tautan email akan membuka aplikasi email Anda; pesan dikirim setelah Anda menekan kirim di aplikasi tersebut.</p></div><a href="/#bisnis" class="text-link product-back">Kenali dulu bisnis kami ${arrow}</a></main>` + footer();
}

for (const [file, html] of [['index.html',home()],['about.html',aboutPage()],['contact.html',contactPage()],...portfolio.map(p=>[`produk-${p.slug}.html`,productPage(p)])]) {
  fs.writeFileSync(path.join(OUT,file), html, 'utf8');
  console.log(`Corporate page: ${file}`);
}
