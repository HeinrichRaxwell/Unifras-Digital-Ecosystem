/* Menyeragamkan bagian <head> setiap halaman: URL kanonikal yang benar,
   tag berbagi sosial, manifes, dan ikon. Dijalankan berulang tanpa merusak
   (idempoten) karena setiap tag dicek dulu sebelum ditambahkan. */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { SITE } = require('../src/company.js');

/* Jalur kanonikal setiap berkas. Halaman fungsional memakai bahasa Inggris
   (/login, /register, /about, /contact); alamat Indonesia lama hanya
   pengalihan 301 di server.js, jadi tidak boleh jadi kanonikal. */
const PETA = {
  'index.html': { jalur: '/', indeks: true },
  'about.html': { jalur: '/about', indeks: true },
  'contact.html': { jalur: '/contact', indeks: true },
  'syarat-ketentuan.html': { jalur: '/syarat-ketentuan', indeks: true },
  'kebijakan-privasi.html': { jalur: '/kebijakan-privasi', indeks: true },
  'kebijakan-refund.html': { jalur: '/kebijakan-refund', indeks: true },
  /* Halaman tindakan: tak ada gunanya di hasil pencarian dan bisa memecah
     otoritas halaman utama, jadi diminta tidak diindeks. */
  'kebijakan.html': { jalur: '/kebijakan', indeks: true },
  'profile.html': { jalur: '/profile', indeks: false },
  'reset-sandi.html': { jalur: '/reset-sandi', indeks: false },
  'login.html': { jalur: '/login', indeks: false },
  'register.html': { jalur: '/register', indeks: false },
  '404.html': { jalur: null, indeks: false },
};

const OG_IMAGE = `${SITE}/assets/company-og-v4.png`;
const PUBLIC = new URL('../public/', import.meta.url);

const ambil = (html, re) => (html.match(re) || [])[1] || '';

let diubah = 0;
for (const berkas of readdirSync(PUBLIC).filter((f) => f.endsWith('.html'))) {
  const aturan = PETA[berkas];
  if (!aturan) {
    console.log(`  ${berkas.padEnd(24)} DILEWATI (tidak ada di peta)`);
    continue;
  }

  const jalan = new URL(berkas, PUBLIC);
  let html = readFileSync(jalan, 'utf8');
  const asli = html;
  const tambah = [];

  const judul = ambil(html, /<title>([^<]*)<\/title>/);
  let deskripsi = ambil(html, /<meta name="description" content="([^"]*)"/);

  /* 404 tak punya deskripsi. Diberi satu kalimat supaya pratayang tautan
     tidak kosong kalau ada yang membagikannya. */
  if (!deskripsi && berkas === '404.html') {
    deskripsi = 'Halaman yang diminta tidak ada di UNIFRAS. Gunakan tautan navigasi untuk kembali.';
    html = html.replace(
      /(<title>[^<]*<\/title>)/,
      `$1\n<meta name="description" content="${deskripsi}">`
    );
    tambah.push('description');
  }

  const url = aturan.jalur ? SITE + (aturan.jalur === '/' ? '/' : aturan.jalur) : null;

  /* Kanonikal: perbaiki yang salah jalur, tambahkan yang belum ada,
     dan buang dari 404 karena halaman galat tak punya alamat sendiri. */
  const kanonSekarang = ambil(html, /<link rel="canonical" href="([^"]*)"/);
  if (url && kanonSekarang !== url) {
    html = kanonSekarang
      ? html.replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${url}">`)
      : html.replace(/(<meta name="theme-color"[^>]*>)/, `$1\n<link rel="canonical" href="${url}">`);
    tambah.push(kanonSekarang ? `canonical:${kanonSekarang}→${url}` : 'canonical');
  }
  if (!url && kanonSekarang) {
    html = html.replace(/<link rel="canonical" href="[^"]*">\n?/, '');
    tambah.push('canonical dibuang');
  }

  if (!aturan.indeks && !/name="robots"/.test(html)) {
    html = html.replace(
      /(<meta name="theme-color"[^>]*>)/,
      '$1\n<meta name="robots" content="noindex, follow">'
    );
    tambah.push('robots:noindex');
  }

  if (!/property="og:title"/.test(html)) {
    const ogJudul = judul.split(' — ')[0] || 'UNIFRAS';
    const blok = [
      '',
      '<meta property="og:type" content="website">',
      '<meta property="og:site_name" content="UNIFRAS">',
      '<meta property="og:locale" content="id_ID">',
      `<meta property="og:title" content="${ogJudul} — UNIFRAS">`,
      `<meta property="og:description" content="${deskripsi}">`,
      ...(url ? [`<meta property="og:url" content="${url}">`] : []),
      `<meta property="og:image" content="${OG_IMAGE}">`,
      '<meta property="og:image:width" content="1200">',
      '<meta property="og:image:height" content="630">',
      '<meta name="twitter:card" content="summary_large_image">',
    ].join('\n');
    html = html.replace(/(<meta name="theme-color"[^>]*>)/, `$1${blok}`);
    tambah.push('og+twitter');
  }

  /* Beranda sudah punya og:image tapi belum menyebut ukurannya; sebagian
     pengunduh pratayang butuh itu untuk memilih tata letak kartu besar. */
  if (/property="og:image"/.test(html) && !/og:image:width/.test(html)) {
    html = html.replace(
      /(<meta property="og:image" content="[^"]*">)/,
      '$1\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">'
    );
    tambah.push('og:image ukuran');
  }

  if (!/rel="manifest"/.test(html)) {
    html = html.replace(
      /(<link rel="icon"[^>]*>)/,
      '$1\n<link rel="manifest" href="/site.webmanifest">'
    );
    tambah.push('manifest');
  }

  if (!/apple-touch-icon/.test(html)) {
    html = html.replace(
      /(<link rel="icon"[^>]*>)/,
      '$1\n<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">'
    );
    tambah.push('apple-touch-icon');
  }

  if (html !== asli) {
    writeFileSync(jalan, html, 'utf8');
    diubah += 1;
    console.log(`  ${berkas.padEnd(24)} ${tambah.join(', ')}`);
  } else {
    console.log(`  ${berkas.padEnd(24)} sudah lengkap`);
  }
}

console.log(`\n${diubah} berkas diubah.`);
