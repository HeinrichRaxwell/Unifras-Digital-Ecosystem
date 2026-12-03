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
import { VERSION } from '../src/site-layout.mjs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { company: C, SITE } = require('../src/company.js');
const { portfolio: PORTFOLIO } = require('../src/portfolio.js');

const PUBLIC = path.join(import.meta.dirname, '..', 'public');
const today = new Date().toISOString().slice(0, 10);

const xmlEsc = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* ---------------------------------------------------------------- sitemap */

const PAGES = [
  { loc: '/produk/cell', priority: '0.6', changefreq: 'monthly' },
  { loc: '/produk/saas', priority: '0.6', changefreq: 'monthly' },
  { loc: '/produk/berita', priority: '0.6', changefreq: 'monthly' },
  { loc: '/produk/market', priority: '0.6', changefreq: 'monthly' },
  { loc: '/produk/pediatrika', priority: '0.6', changefreq: 'monthly' },
  { loc: '/produk/unifable', priority: '0.6', changefreq: 'monthly' },
  { loc: '/', priority: '1.0', changefreq: 'weekly' },
  { loc: '/about', priority: '0.8', changefreq: 'monthly' },
  { loc: '/kebijakan', priority: '0.4', changefreq: 'yearly' },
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
  background_color: '#ffffff',
  theme_color: '#ffffff',
  icons: [
    { src: '/assets/company-mark-192.png?v=' + VERSION, sizes: '192x192', type: 'image/png' },
    { src: '/assets/company-mark-512.png?v=' + VERSION, sizes: '512x512', type: 'image/png' },
    { src: '/assets/company-mark-512.png?v=' + VERSION, sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
};
await writeFile(
  path.join(PUBLIC, 'site.webmanifest'),
  JSON.stringify(manifest, null, 2) + '\n',
  'utf8'
);

/* --------------------------------------------------------------- llms.txt */

const llms = [
  '# ' + C.brand, '', '> ' + C.definition, '',
  '## Portofolio pengembangan', '',
  ...PORTFOLIO.map(p => '- [' + p.name + '](' + SITE + '/produk/' + p.slug + '): ' + p.description + ' Status: ' + p.status + '.'),
  '', '## Perusahaan dan kontak', '',
  '- [Perusahaan](' + SITE + '/about): arah dan cara UNIFRAS membangun usaha.',
  '- [Kontak](' + SITE + '/contact): kemitraan, dukungan, dan media.',
  '- Kemitraan: ' + C.email.partnership,
  '- Bantuan: ' + C.email.support,
  '', '## Akurasi', '',
  'Diperbarui ' + today + '. Status produk bersifat editorial. Produk yang sedang dikembangkan belum berarti tersedia. Arah eksplorasi bukan bisnis yang sudah beroperasi. Tidak ada klaim jumlah pengguna, hasil investasi, sertifikasi, atau perizinan yang belum diverifikasi.', ''
].join('\n');
await writeFile(path.join(PUBLIC, 'llms.txt'), llms, 'utf8');

/* ---------------------------------------------------------- llms-full.txt */

const llmsFull = [
  '# ' + C.brand + ' ? Perusahaan dan portofolio', '', '> ' + C.definition, '',
  'Diperbarui ' + today + '.', '', 'Badan usaha: ' + C.legalName + '.', '',
  '## Status inisiatif', '',
  ...PORTFOLIO.flatMap(p => ['### ' + p.name, '', p.description, '', 'Status: ' + p.status + '.', p.availability, 'Halaman: ' + SITE + '/produk/' + p.slug, '']),
  '## Pertanyaan umum', '', ...C.faq.flatMap(f => ['### ' + f.q, '', f.a, '']),
  '## Kanal resmi', '', 'Kemitraan: ' + C.email.partnership, 'Bantuan: ' + C.email.support, 'Media: ' + C.email.press, 'Privasi: ' + C.email.privacy, '',
  'Kebijakan privasi: ' + SITE + '/kebijakan-privasi', 'Syarat penggunaan: ' + SITE + '/syarat-ketentuan', 'Refund: ' + SITE + '/kebijakan-refund', '',
  '## Catatan akurasi', '', 'Bidang eksplorasi belum menjadi layanan tersedia. Produk dalam pengembangan tidak boleh disebut telah diluncurkan. Tidak ada klaim PSE, izin khusus, sertifikasi klinis, pelanggan, atau pendapatan yang dapat disimpulkan dari halaman ini.', ''
].join('\n');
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
