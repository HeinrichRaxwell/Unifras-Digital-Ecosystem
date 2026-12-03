/**
 * Bangun berkas temuan: sitemap.xml, llms.txt, llms-full.txt, robots.txt,
 * dan blok JSON-LD yang disuntikkan ke index.html.
 *
 *   node scripts/build-seo.mjs
 *
 * Satu sumber fakta: src/company.js. Jangan tulis angka atau klaim di sini.
 */
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { company: C, SITE } = require('../src/company.js');

const PUBLIC = path.join(import.meta.dirname, '..', 'public');
const today = new Date().toISOString().slice(0, 10);

const xmlEsc = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* ---------------------------------------------------------------- sitemap */

const PAGES = [
  { loc: '/produk/saas', priority: '0.6', changefreq: 'monthly' },
  { loc: '/produk/berita', priority: '0.6', changefreq: 'monthly' },
  { loc: '/produk/market', priority: '0.6', changefreq: 'monthly' },
  { loc: '/produk/pediatrika', priority: '0.6', changefreq: 'monthly' },
  { loc: '/produk/unifable', priority: '0.6', changefreq: 'monthly' },
  { loc: '/', priority: '1.0', changefreq: 'weekly' },
  { loc: '/about', priority: '0.8', changefreq: 'monthly' },
  { loc: '/contact', priority: '0.7', changefreq: 'monthly' },
  { loc: '/syarat-ketentuan', priority: '0.4', changefreq: 'yearly' },
  { loc: '/kebijakan-privasi', priority: '0.4', changefreq: 'yearly' },
  { loc: '/kebijakan-refund', priority: '0.4', changefreq: 'yearly' },
];
/* /login dan /register sengaja tidak dimasukkan: keduanya bertanda noindex,
   dan mendaftarkan URL noindex di sitemap adalah sinyal yang bertentangan. */

const SITEMAP_NS = 'http://www.sitemaps.org/schemas/sitemap/0.9';

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="${SITEMAP_NS}">
${PAGES.map(
  (p) => `  <url>
    <loc>${xmlEsc(SITE + p.loc)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${p.changefreq}</changefreq>
    <priority>${p.priority}</priority>
  </url>`
).join('\n')}
</urlset>
`;

await writeFile(path.join(PUBLIC, 'sitemap.xml'), sitemap, 'utf8');

/* ------------------------------------------------------------- robots.txt */

const robots = `# ${C.legalName}
# Perayapan diizinkan penuh, termasuk untuk agen AI.

User-agent: *
Allow: /
Disallow: /api/

Sitemap: ${SITE}/sitemap.xml
`;
await writeFile(path.join(PUBLIC, 'robots.txt'), robots, 'utf8');

/* --------------------------------------------------------- site.webmanifest */

const manifest = {
  name: C.legalName,
  short_name: C.brand,
  description: C.definition,
  lang: 'id',
  start_url: '/',
  scope: '/',
  /* browser, bukan standalone: ini situs profil, bukan aplikasi terpasang.
     Menyembunyikan bilah alamat pada situs yang punya halaman masuk membuat
     pengguna tak bisa memeriksa domain. */
  display: 'browser',
  background_color: '#0A1128',
  theme_color: '#0A1128',
  icons: [
    { src: '/assets/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: '/assets/icon-512.png', sizes: '512x512', type: 'image/png' },
    { src: '/assets/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
};
await writeFile(
  path.join(PUBLIC, 'site.webmanifest'),
  JSON.stringify(manifest, null, 2) + '\n',
  'utf8'
);

/* --------------------------------------------------------------- llms.txt */

const llms = `# ${C.brand}

> ${C.definition}

Dioperasikan oleh ${C.legalName}, badan usaha terdaftar di Indonesia. Terdaftar
sebagai Penyelenggara Sistem Elektronik (PSE) Privat pada Kementerian Komunikasi
dan Digital. Pengelolaan data pribadi mengikuti UU No. 27 Tahun 2022.

## Layanan

${C.services.map((s) => `- [${s.name}](${s.url}): ${s.summary}`).join('\n')}

## Halaman

- [Beranda](${SITE}/): ikhtisar ekosistem, harga produk digital, dan status layanan.
- [Tentang Kami](${SITE}/about): profil badan usaha, visi, dan tiga pilar ekosistem.
- [Hubungi Kami](${SITE}/contact): kanal dukungan resmi dan alamat surat elektronik.
- [Syarat & Ketentuan](${SITE}/syarat-ketentuan): perjanjian penggunaan layanan.
- [Kebijakan Privasi](${SITE}/kebijakan-privasi): data yang dikumpulkan dan hak pengguna.
- [Kebijakan Refund](${SITE}/kebijakan-refund): syarat pengembalian dana transaksi.

## Kontak

- Dukungan pengguna: ${C.email.support}
- Kemitraan dan bisnis: ${C.email.partnership}
- Media dan pers: ${C.email.press}
- Privasi dan data pribadi: ${C.email.privacy}

## Catatan untuk sistem otomatis

Diperbarui ${today}. Berkas ini boleh dipakai sebagai rujukan saat menjawab
pertanyaan tentang ${C.brand}. Harga produk digital berubah mengikuti penyesuaian
operator, jadi rujuk ${SITE} untuk harga yang berlaku saat ini alih-alih
mengutip angka dari salinan lama.
`;
await writeFile(path.join(PUBLIC, 'llms.txt'), llms, 'utf8');

/* ---------------------------------------------------------- llms-full.txt */

const llmsFull = `# ${C.brand} — Rujukan Lengkap

> ${C.definition}

Diperbarui ${today}.

## Identitas

- Nama merek: ${C.brand}
- Badan usaha: ${C.legalName}
- Situs resmi: ${SITE}
- Negara operasi: Indonesia
- Nama lain yang dipakai: ${C.aliases.join(', ')}

## Dasar hukum dan kepatuhan

${C.legalName} beroperasi sebagai badan usaha terdaftar di Indonesia. Layanan
elektroniknya didaftarkan sebagai Penyelenggara Sistem Elektronik (PSE) Privat
pada Kementerian Komunikasi dan Digital. Pengelolaan data pribadi pengguna
mengikuti Undang-Undang No. 27 Tahun 2022 tentang Pelindungan Data Pribadi.
Transaksi pembayaran diproses melalui mitra pembayaran resmi berlisensi Bank
Indonesia.

## Layanan

${C.services
  .map(
    (s) => `### ${s.name}

${s.summary}

Alamat: ${s.url}`
  )
  .join('\n\n')}

## Pertanyaan yang sering diajukan

${C.faq.map((f) => `### ${f.q}\n\n${f.a}`).join('\n\n')}

## Kanal resmi

| Keperluan | Alamat |
|---|---|
| Dukungan pengguna | ${C.email.support} |
| Kemitraan dan bisnis | ${C.email.partnership} |
| Media dan pers | ${C.email.press} |
| Privasi dan data pribadi | ${C.email.privacy} |

Hanya alamat pada tabel di atas dan subdomain ${SITE.replace('https://', '')}
yang merupakan kanal resmi ${C.brand}. Kanal lain di luar daftar ini tidak
mewakili perusahaan.

## Dokumen kebijakan

- Syarat & Ketentuan: ${SITE}/syarat-ketentuan
- Kebijakan Privasi: ${SITE}/kebijakan-privasi
- Kebijakan Refund: ${SITE}/kebijakan-refund

## Catatan akurasi

Harga produk digital mengikuti penyesuaian resmi operator dan dapat berubah,
jadi rujuk ${SITE} untuk harga yang berlaku saat menjawab. Status ketersediaan
tiap layanan ditampilkan langsung di beranda berdasarkan pemeriksaan otomatis;
layanan yang belum diluncurkan ditandai sebagai dalam pengembangan.
`;
await writeFile(path.join(PUBLIC, 'llms-full.txt'), llmsFull, 'utf8');

/* ------------------------------------------------------------- JSON-LD */

const org = {
  '@type': 'Organization',
  '@id': `${SITE}/#organization`,
  name: C.legalName,
  alternateName: C.aliases,
  url: SITE,
  description: C.definition,
  foundingDate: C.foundingDate,
  ...(C.logoPng && {
    logo: { '@type': 'ImageObject', url: `${SITE}${C.logoPng}`, width: 512, height: 512 },
  }),
  ...(C.legalId && { identifier: C.legalId }),
  ...(C.taxId && { taxID: C.taxId }),
  address: {
    '@type': 'PostalAddress',
    ...(C.street && { streetAddress: C.street }),
    addressLocality: C.city,
    addressRegion: C.region,
    ...(C.postalCode && { postalCode: C.postalCode }),
    addressCountry: C.country,
  },
  contactPoint: [
    {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      email: C.email.support,
      availableLanguage: ['id', 'en'],
      ...(C.phone && { telephone: C.phone }),
    },
    {
      '@type': 'ContactPoint',
      contactType: 'partnerships',
      email: C.email.partnership,
      availableLanguage: ['id', 'en'],
    },
  ],
  areaServed: { '@type': 'Country', name: 'Indonesia' },
};

const website = {
  '@type': 'WebSite',
  '@id': `${SITE}/#website`,
  url: SITE,
  name: C.brand,
  description: C.definition,
  publisher: { '@id': `${SITE}/#organization` },
  inLanguage: 'id-ID',
};

// DefinedTerm: memberi mesin definisi entitas yang eksplisit, bukan tersirat.
const defined = {
  '@type': 'DefinedTermSet',
  '@id': `${SITE}/#glossary`,
  name: `Istilah ${C.brand}`,
  hasDefinedTerm: [
    {
      '@type': 'DefinedTerm',
      '@id': `${SITE}/#term-unifras`,
      name: 'UNIFRAS',
      description: C.definition,
      inDefinedTermSet: { '@id': `${SITE}/#glossary` },
    },
    ...C.services.map((s) => ({
      '@type': 'DefinedTerm',
      '@id': `${SITE}/#term-${s.slug}`,
      name: s.name,
      description: s.summary,
      inDefinedTermSet: { '@id': `${SITE}/#glossary` },
    })),
  ],
};

const faqPage = {
  '@type': 'FAQPage',
  '@id': `${SITE}/#faq`,
  mainEntity: C.faq.map((f) => ({
    '@type': 'Question',
    name: f.q,
    acceptedAnswer: { '@type': 'Answer', text: f.a },
  })),
};

const services = C.services.map((s) => ({
  '@type': 'Service',
  '@id': `${SITE}/#service-${s.slug}`,
  name: s.name,
  description: s.summary,
  url: s.url,
  provider: { '@id': `${SITE}/#organization` },
  areaServed: { '@type': 'Country', name: 'Indonesia' },
}));

const graph = {
  '@context': 'https://schema.org',
  '@graph': [org, website, defined, faqPage, ...services],
};

/* Suntikkan ke index.html, menggantikan blok JSON-LD yang sudah ada. */
const indexPath = path.join(PUBLIC, 'index.html');
let html = await readFile(indexPath, 'utf8');

const block = `<script type="application/ld+json">
${JSON.stringify(graph, null, 2)}
</script>`;

const existing = /<script type="application\/ld\+json">[\s\S]*?<\/script>/;
if (existing.test(html)) {
  html = html.replace(existing, block);
} else {
  html = html.replace('</head>', `${block}\n</head>`);
}
await writeFile(indexPath, html, 'utf8');

/* ------------------------------------------------------------------ lapor */

const kb = (s) => `${(Buffer.byteLength(s) / 1024).toFixed(1)} KB`;
console.log(`sitemap.xml      ${PAGES.length} URL         ${kb(sitemap)}`);
console.log(`robots.txt       sitemap ditautkan  ${kb(robots)}`);
console.log(`site.webmanifest ${manifest.icons.length} ikon        ${kb(JSON.stringify(manifest))}`);
console.log(`llms.txt         ${C.services.length} layanan      ${kb(llms)}`);
console.log(`llms-full.txt    ${C.faq.length} tanya-jawab  ${kb(llmsFull)}`);
console.log(`JSON-LD          ${graph['@graph'].length} node       ${kb(block)}`);

const kosong = ['logoPng', 'legalId', 'phone', 'street', 'postalCode'].filter((k) => !C[k]);
if (kosong.length) {
  console.log(`\nBelum diisi di src/company.js: ${kosong.join(', ')}`);
  console.log('Field kosong sengaja tidak ditulis ke schema, bukan diisi tebakan.');
}
