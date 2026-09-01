/**
 * UJI INTEGRASI NYATA di atas Postgres — bukan mock.
 * Menembak HTTP sungguhan ke auth-api :4000 dan ppob-service :3000,
 * lalu memverifikasi efeknya LANGSUNG di database lewat psql.
 *
 * Kontrak respons diambil dari perilaku nyata servis (bukan asumsi):
 *   /api/products        -> { success, count, products: [...] }
 *   /api/auth/register   -> { success, message, user: {...} }
 *   /api/auth/profile    -> { success, user: {...} }
 *
 * Yang dibuktikan:
 *   1. SELECT literal kutip tunggal (bekas bug status = "active")
 *   2. Query berparameter ? -> $1
 *   3. INSERT + transaksi + pembuatan wallet (getConnection/BEGIN/COMMIT)
 *   4. Penolakan duplikat
 *   5. bcrypt + JWT + cookie
 *   6. JOIN lintas tabel lewat token
 *   7. Bukti di DB: baris user & wallet benar-benar ada
 *   8. Jalur 23505 -> ER_DUP_ENTRY diuji langsung di adapter
 */

import { execFileSync } from 'node:child_process';

const AUTH = 'http://127.0.0.1:4000';
const PPOB = 'http://127.0.0.1:3000';

let lulus = 0, gagal = 0;
function cek(nama, kondisi, detail = '') {
  if (kondisi) { console.log(`  ok    ${nama}`); lulus++; }
  else { console.log(`  GAGAL ${nama}${detail ? ' — ' + detail : ''}`); gagal++; }
}

async function ambil(url, opsi = {}) {
  const r = await fetch(url, {
    ...opsi,
    headers: { 'Content-Type': 'application/json', ...(opsi.headers || {}) },
  });
  const teks = await r.text();
  let body;
  try { body = JSON.parse(teks); } catch { body = teks; }
  return { status: r.status, body, headers: r.headers };
}

/* Query langsung ke Postgres di dalam container — bukti independen dari API. */
function psql(sql) {
  return execFileSync('docker', [
    'exec', 'unifras-postgres',
    'psql', '-U', 'unifras_owner', '-d', 'unifras', '-tAc', sql,
  ], { encoding: 'utf8' }).trim();
}

const cap = Date.now();
const email = `uji.pg.${cap}@unifras.test`;
const telepon = `0812${String(cap).slice(-8)}`;

console.log('\n=== 1. ppob-service: daftar produk (bekas bug kutip ganda) ===');
{
  const r = await ambil(`${PPOB}/api/products`);
  cek('HTTP 200', r.status === 200, `dapat ${r.status}`);
  cek('success=true', r.body?.success === true);
  const p = r.body?.products;
  cek('produk terbaca dari Postgres', Array.isArray(p) && p.length > 0, `jumlah=${Array.isArray(p) ? p.length : 'bukan array'}`);
  cek('count cocok dengan panjang array', r.body?.count === p?.length, `count=${r.body?.count} len=${p?.length}`);
  console.log(`        ${p?.length} produk · contoh: ${p?.[0]?.product_code} "${p?.[0]?.product_name}"`);

  const diDb = parseInt(psql("SELECT COUNT(*) FROM ppob.products WHERE status = 'active'"), 10);
  cek('jumlah API == jumlah di database', p?.length === diDb, `api=${p?.length} db=${diDb}`);
}

console.log('\n=== 2. ppob-service: filter kategori (placeholder ? -> $1) ===');
{
  const r = await ambil(`${PPOB}/api/products?category=Pulsa`);
  cek('HTTP 200', r.status === 200, `dapat ${r.status}`);
  const p = r.body?.products;
  cek('hasil array', Array.isArray(p), typeof p);
  cek('semua baris berkategori Pulsa', p?.every((x) => x.category === 'Pulsa'), 'ada kategori lain bocor');

  const diDb = parseInt(psql("SELECT COUNT(*) FROM ppob.products WHERE status='active' AND category='Pulsa'"), 10);
  cek('cocok dengan database', p?.length === diDb, `api=${p?.length} db=${diDb}`);
  console.log(`        kategori Pulsa: ${p?.length} produk`);
}

console.log('\n=== 3. auth-api: register (INSERT + BEGIN/COMMIT + wallet) ===');
let idUser = null;
{
  const r = await ambil(`${AUTH}/api/auth/register`, {
    method: 'POST',
    body: JSON.stringify({ name: 'Uji Postgres', email, phone_number: telepon, password: 'RahasiaKuat123!' }),
  });
  cek('HTTP 201', r.status === 201, `dapat ${r.status}`);
  idUser = r.body?.user?.id;
  cek('user id terbit (UUID)', /^[0-9a-f-]{36}$/.test(idUser || ''), `dapat ${idUser}`);
  cek('email dikembalikan apa adanya', r.body?.user?.email === email, `dapat ${r.body?.user?.email}`);
}

console.log('\n=== 4. bukti di database: baris user + wallet benar-benar tersimpan ===');
{
  const barisUser = psql(`SELECT COUNT(*) FROM users.users WHERE id = '${idUser}'`);
  cek('1 baris di users.users', barisUser === '1', `dapat ${barisUser}`);

  const barisWallet = psql(`SELECT COUNT(*) FROM users.wallets WHERE user_id = '${idUser}'`);
  cek('1 baris di users.wallets (transaksi commit)', barisWallet === '1', `dapat ${barisWallet}`);

  const saldo = psql(`SELECT balance FROM users.wallets WHERE user_id = '${idUser}'`);
  cek('saldo awal 0.00', parseFloat(saldo) === 0, `dapat ${saldo}`);

  const kataSandi = psql(`SELECT LEFT(password, 4) FROM users.users WHERE id = '${idUser}'`);
  cek('kata sandi ter-hash bcrypt (bukan teks polos)', kataSandi.startsWith('$2'), `awalan ${kataSandi}`);
}

console.log('\n=== 5. auth-api: register ulang -> ditolak, bukan 500 ===');
{
  const r = await ambil(`${AUTH}/api/auth/register`, {
    method: 'POST',
    body: JSON.stringify({ name: 'Uji Postgres', email, phone_number: telepon, password: 'RahasiaKuat123!' }),
  });
  cek('ditolak dengan 4xx (bukan 5xx)', r.status >= 400 && r.status < 500, `dapat ${r.status}`);
  cek('pesan menyebut sudah terdaftar', /sudah terdaftar/i.test(r.body?.message || ''), r.body?.message);

  const jumlah = psql(`SELECT COUNT(*) FROM users.users WHERE email = '${email}'`);
  cek('tetap 1 baris (tak ada duplikat masuk)', jumlah === '1', `dapat ${jumlah}`);
}

console.log('\n=== 6. auth-api: login (bcrypt + JWT + cookie) ===');
let token = null;
{
  const r = await ambil(`${AUTH}/api/auth/login`, {
    method: 'POST',
    body: JSON.stringify({ email, password: 'RahasiaKuat123!' }),
  });
  cek('HTTP 200', r.status === 200, `dapat ${r.status}`);
  token = r.body?.token || r.body?.data?.token;
  const kuki = r.headers.get('set-cookie') || '';
  if (!token) {
    const m = kuki.match(/auth_token=([^;]+)/);
    if (m) token = m[1];
  }
  cek('token terbit', !!token, 'tak ada token maupun cookie');
  /* Nama cookie nyata di kode = `auth_token`. ADR baris 22 mencatat adanya
     ketidakcocokan nama cookie antara dokumen legal dan kode — uji ini
     mengunci NAMA YANG BENAR-BENAR DIPAKAI, bukan yang diasumsikan. */
  cek('cookie sesi dipasang (auth_token)', /auth_token=/.test(kuki), kuki.slice(0, 80) || 'tak ada set-cookie');
  cek('cookie HttpOnly', /HttpOnly/i.test(kuki), 'tanpa HttpOnly = rawan XSS');
}

console.log('\n=== 7. auth-api: kata sandi salah harus 401 ===');
{
  const r = await ambil(`${AUTH}/api/auth/login`, {
    method: 'POST',
    body: JSON.stringify({ email, password: 'SandiSalahSekali' }),
  });
  cek('ditolak 401/400', r.status === 401 || r.status === 400, `dapat ${r.status}`);
}

console.log('\n=== 8. auth-api: profil (JOIN users+wallets pakai token) ===');
{
  if (!token) {
    cek('profil terambil', false, 'token tidak ada');
  } else {
    const r = await ambil(`${AUTH}/api/auth/profile`, {
      headers: { Cookie: `auth_token=${token}`, Authorization: `Bearer ${token}` },
    });
    cek('HTTP 200', r.status === 200, `dapat ${r.status}`);
    const u = r.body?.user;
    cek('email cocok', u?.email === email, `dapat ${u?.email}`);
    cek('nomor telepon cocok', u?.phone_number === telepon, `dapat ${u?.phone_number}`);
    /* Nama field nyata = `wallet_balance` (hasil JOIN users+wallets). */
    cek('saldo wallet ikut (hasil JOIN)', u?.wallet_balance !== undefined, `kunci: ${u ? Object.keys(u).join(',') : '-'}`);
    cek('saldo bertipe angka/desimal-string', !Number.isNaN(parseFloat(u?.wallet_balance)), `dapat ${u?.wallet_balance}`);
    console.log(`        profil: ${u?.name} · ${u?.email} · saldo ${u?.wallet_balance}`);
  }
}

console.log('\n=== 9. adapter: jalur 23505 -> ER_DUP_ENTRY (uji langsung, bukan lewat HTTP) ===');
{
  const { buatPool } = await import('./pg-adapter.js');
  const pool = buatPool({ schema: 'users', label: 'uji-dup' });
  try {
    await pool.query(
      'INSERT INTO users.users (id, name, email, phone_number, password) VALUES (?, ?, ?, ?, ?)',
      [crypto.randomUUID(), 'Kembar', email, `0899${String(cap).slice(-8)}`, '$2b$10$x']
    );
    cek('INSERT duplikat dilempar sebagai galat', false, 'malah sukses');
  } catch (e) {
    cek('kode dipetakan ke ER_DUP_ENTRY', e.code === 'ER_DUP_ENTRY', `dapat ${e.code}`);
  }
  await pool.tutup?.();
}

console.log('\n=== 10. bersihkan data uji ===');
{
  psql(`DELETE FROM users.users WHERE email = '${email}'`);
  const sisa = psql(`SELECT COUNT(*) FROM users.users WHERE email = '${email}'`);
  cek('data uji terhapus (cascade ke wallets)', sisa === '0', `sisa ${sisa}`);
  const walletSisa = psql(`SELECT COUNT(*) FROM users.wallets WHERE user_id = '${idUser}'`);
  cek('wallet ikut terhapus (ON DELETE CASCADE)', walletSisa === '0', `sisa ${walletSisa}`);
}

console.log(`\n=== HASIL INTEGRASI: ${lulus} lulus, ${gagal} gagal ===`);
process.exit(gagal ? 1 : 0);
