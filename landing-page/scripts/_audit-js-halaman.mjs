/* Apakah halaman yang tidak memuat app.js punya kontrol yang membutuhkannya?
   Kalau ya, kontrol itu mati total di browser. */
import { readdirSync, readFileSync } from 'node:fs';

const butuhJs = [
  ['#nav-toggle', /id="nav-toggle"/, 'menu hamburger'],
  ['#nav-mobile', /id="nav-mobile"/, 'panel nav mobile'],
  ['[data-reveal]', /data-reveal/, 'animasi reveal'],
  ['[data-tahun]', /data-tahun|data-year/, 'tahun otomatis'],
  ['[data-akordion]', /data-akordion|data-accordion/, 'akordion'],
  ['[data-toggle-pwd]', /data-toggle-pwd/, 'toggle lihat sandi'],
  ['#auth-form', /id="auth-form"/, 'form auth'],
];

for (const f of readdirSync('public').filter((x) => x.endsWith('.html'))) {
  const html = readFileSync(`public/${f}`, 'utf8');
  const adaApp = /js\/app\.js/.test(html);
  const adaAuth = /js\/auth\.js/.test(html);
  const perlu = butuhJs.filter(([, pola]) => pola.test(html));
  if (!perlu.length) continue;

  const mati = perlu.filter(([nama]) => {
    if (nama === '[data-toggle-pwd]' || nama === '#auth-form') return !adaAuth;
    return !adaApp;
  });

  const status = mati.length ? `MATI: ${mati.map((m) => m[2]).join(', ')}` : 'semua kontrol punya skrip';
  console.log(`${f.padEnd(24)} app.js=${adaApp ? 'ya ' : 'TIDAK'} auth.js=${adaAuth ? 'ya ' : 'no '} ${status}`);
}
