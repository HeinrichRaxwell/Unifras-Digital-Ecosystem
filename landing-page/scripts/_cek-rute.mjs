/* Memeriksa status HTTP nyata semua alamat: kanonikal harus 200,
   alamat Indonesia lama harus 301 ke padanan Inggrisnya. */
const BASIS = 'http://localhost:3001';

const KANONIKAL = ['/', '/login', '/register', '/about', '/contact',
  '/syarat-ketentuan', '/kebijakan-privasi', '/kebijakan-refund'];

const ALIAS = [
  ['/masuk', '/login'],
  ['/daftar', '/register'],
  ['/tentang', '/about'],
  ['/kontak', '/contact'],
  ['/login.html', '/login'],
  ['/register.html', '/register'],
  ['/about.html', '/about'],
  ['/contact.html', '/contact'],
];

let gagal = 0;

for (const jalur of KANONIKAL) {
  const r = await fetch(BASIS + jalur, { redirect: 'manual' });
  const ok = r.status === 200;
  if (!ok) gagal++;
  console.log(`${ok ? 'OK  ' : 'GAGAL'} ${jalur.padEnd(22)} ${r.status}`);
}

console.log('');

for (const [dari, ke] of ALIAS) {
  const r = await fetch(BASIS + dari, { redirect: 'manual' });
  const lokasi = r.headers.get('location');
  const ok = r.status === 301 && lokasi === ke;
  if (!ok) gagal++;
  console.log(`${ok ? 'OK  ' : 'GAGAL'} ${dari.padEnd(22)} ${r.status} -> ${lokasi}`);
}

const r404 = await fetch(BASIS + '/tidak-ada-halaman-ini', { redirect: 'manual' });
const ok404 = r404.status === 404;
if (!ok404) gagal++;
console.log(`\n${ok404 ? 'OK  ' : 'GAGAL'} halaman tidak ada     ${r404.status}`);

console.log(`\nTotal gagal: ${gagal}`);
process.exit(gagal ? 1 : 0);
