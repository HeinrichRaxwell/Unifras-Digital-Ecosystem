/* Uji autentikasi sungguhan: landing-page 3001 -> auth-api 4000 -> MySQL.
   Tidak ada mock. Akun uji dipakai lalu dihapus di langkah terakhir. */
const BASE = 'http://127.0.0.1:3001';
const cap = Math.floor(Date.now() / 1000);
const akun = {
  name: 'Uji Otomatis',
  email: `uji.hermes.${cap}@unifras.test`,
  phone_number: `08199${String(cap).slice(-7)}`,
  password: 'Rahasia#2026',
};

const kirim = async (jalur, data) => {
  const r = await fetch(`${BASE}${jalur}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(data),
  });
  let b = null;
  try {
    b = await r.json();
  } catch {
    b = null;
  }
  return { status: r.status, body: b, cookie: r.headers.getSetCookie?.() ?? [] };
};

console.log('akun uji:', akun.email, '/', akun.phone_number);

console.log('\n=== 1. DAFTAR (valid) ===');
const daftar = await kirim('/api/auth/register', akun);
console.log('status:', daftar.status);
console.log('body  :', JSON.stringify(daftar.body));

console.log('\n=== 2. DAFTAR ULANG (email sama, harus ditolak) ===');
const ulang = await kirim('/api/auth/register', akun);
console.log('status:', ulang.status, '| pesan:', ulang.body?.message);

console.log('\n=== 3. MASUK (sandi benar) ===');
const masuk = await kirim('/api/auth/login', { email: akun.email, password: akun.password });
console.log('status:', masuk.status);
console.log('sukses:', masuk.body?.success, '| token:', masuk.body?.token ? 'ADA' : 'TIDAK');
console.log('cookie:', masuk.cookie.length ? masuk.cookie.map((c) => c.split(';')[0]).join(', ') : 'TIDAK ADA');

console.log('\n=== 4. MASUK (sandi salah, harus ditolak) ===');
const salah = await kirim('/api/auth/login', { email: akun.email, password: 'SalahBanget#1' });
console.log('status:', salah.status, '| pesan:', salah.body?.message);

console.log('\n=== 5. MASUK (email tak terdaftar) ===');
const hantu = await kirim('/api/auth/login', { email: `tidakada.${cap}@unifras.test`, password: 'Apapun#123' });
console.log('status:', hantu.status, '| pesan:', hantu.body?.message);

console.log('\n=== 6. AKSI TAK DIKENAL ===');
const aneh = await kirim('/api/auth/hapus-semua', {});
console.log('status:', aneh.status, '| pesan:', aneh.body?.message);

const nilai = [
  ['daftar berhasil', daftar.status === 201 || daftar.status === 200],
  ['email ganda ditolak', ulang.status >= 400],
  ['masuk berhasil', masuk.status === 200 && masuk.body?.success === true],
  ['token diterbitkan', Boolean(masuk.body?.token)],
  ['sandi salah ditolak', salah.status === 401],
  ['email hantu ditolak', hantu.status === 401],
  ['aksi asing ditolak', aneh.status === 404],
];

console.log('\n=== RINGKASAN ===');
let gagal = 0;
for (const [k, v] of nilai) {
  if (!v) gagal++;
  console.log(`  ${v ? 'LULUS' : 'GAGAL'}  ${k}`);
}
console.log(gagal ? `\n${gagal} pemeriksaan GAGAL` : '\nSemua pemeriksaan LULUS');
console.log(`\nHapus akun uji:\n  docker exec unifras-mysql mysql -uroot -prootpassword123 db_users -e "DELETE FROM users WHERE email='${akun.email}';"`);
process.exit(gagal ? 1 : 0);
