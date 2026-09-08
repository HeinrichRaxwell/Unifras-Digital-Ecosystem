// Verifikasi cepat: apakah sisa "AI slop" benar-benar hilang dari yang disajikan
// server, bukan cuma dari file sumber. Sengaja mengambil lewat HTTP.
const BASE = 'http://127.0.0.1:3001';

const get = async (p) => {
  const r = await fetch(BASE + p);
  return { status: r.status, body: await r.text() };
};

const count = (hay, needle) => hay.split(needle).length - 1;

const html = await get('/');
const css = await get('/css/app.css');
const js = await get('/js/app.js');

console.log('--- status ---');
console.log('/            ', html.status);
console.log('/css/app.css ', css.status);
console.log('/js/app.js   ', js.status);

console.log('\n--- sisa efek dekoratif (harus 0) ---');
const bad = {
  'data-parallax (markup)': count(html.body, 'data-parallax'),
  'blur-[': count(html.body, 'blur-['),
  'mix-blend-screen': count(html.body, 'mix-blend-screen'),
  'page-grid (markup)': count(html.body, 'class="page-grid"'),
  'dev-stripes (markup)': count(html.body, 'dev-stripes'),
  'linearGradient (svg)': count(html.body, 'linearGradient'),
  'filter: blur (css .word)': count(css.body, 'filter:blur(6px)'),
  'rotateY (js tilt)': count(js.body, 'rotateY('),
};
for (const [k, v] of Object.entries(bad)) console.log(`${v === 0 ? 'OK  ' : 'SISA'} ${k}: ${v}`);

console.log('\n--- label terlarang (harus 0) ---');
for (const t of ['Still Development', 'coming soon', 'Coming Soon', 'Try Now']) {
  console.log(`${count(html.body, t) === 0 ? 'OK  ' : 'SISA'} ${t}: ${count(html.body, t)}`);
}

console.log('\n--- konsistensi bahasa nav (harus 0) ---');
for (const t of ['>Ecosystem<', '>Contact<', '>Business Solutions<']) {
  console.log(`${count(html.body, t) === 0 ? 'OK  ' : 'SISA'} ${t}: ${count(html.body, t)}`);
}

console.log('\n--- hierarki & CTA ---');
console.log('Buka UnifrasCell   :', count(html.body, 'Buka UnifrasCell'));
console.log('Tersedia sekarang  :', count(html.body, 'Tersedia sekarang'));
console.log('Sedang dibangun    :', count(html.body, 'Sedang dibangun'));
console.log('Dalam perencanaan  :', count(html.body, 'Dalam perencanaan'));
console.log('Hubungi Tim Kami   :', count(html.body, 'Hubungi Tim Kami'));

console.log('\n--- distribusi terang/gelap ---');
console.log('section-light      :', count(html.body, 'section-light'));
console.log('section navy (bare):', count(html.body, 'class="section"'));

console.log('\n--- product brief ---');
for (const p of ['/produk/berita', '/produk/market', '/produk/ngawur']) {
  const r = await get(p);
  console.log(p, r.status);
}
