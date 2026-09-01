/**
 * Uji jalur PALING PENTING: form Register/Login di landing page :3001
 * -> proksi /api/auth/:aksi -> auth-api :4000 -> Postgres.
 *
 * Ini yang membuktikan "semua 1 project terkoneksi": browser hanya bicara ke
 * :3001, tapi datanya harus mendarat di Postgres. Diverifikasi lewat psql,
 * bukan lewat balasan API itu sendiri.
 */

import { execFileSync } from 'node:child_process';

const LP = 'http://127.0.0.1:3001';
let lulus = 0, gagal = 0;

function cek(nama, kondisi, detail = '') {
  if (kondisi) { console.log(`  ok    ${nama}`); lulus++; }
  else { console.log(`  GAGAL ${nama}${detail ? ' — ' + detail : ''}`); gagal++; }
}
function psql(sql) {
  return execFileSync('docker', ['exec', 'unifras-postgres', 'psql', '-U', 'unifras_owner', '-d', 'unifras', '-tAc', sql], { encoding: 'utf8' }).trim();
}
async function kirim(jalur, data) {
  const r = await fetch(LP + jalur, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const t = await r.text();
  let b; try { b = JSON.parse(t); } catch { b = t; }
  return { status: r.status, body: b, kuki: r.headers.get('set-cookie') || '' };
}

const cap = Date.now();
const email = `lp.e2e.${cap}@unifras.test`;
const telepon = `0857${String(cap).slice(-8)}`;

console.log('\n=== register lewat landing page :3001 (bukan langsung ke :4000) ===');
{
  const r = await kirim('/api/auth/register', {
    name: 'Uji Landing', email, phone_number: telepon, password: 'SandiKuat123!',
  });
  cek('HTTP 2xx dari proksi landing page', r.status >= 200 && r.status < 300, `dapat ${r.status} · ${JSON.stringify(r.body).slice(0, 180)}`);

  const jumlah = psql(`SELECT COUNT(*) FROM users.users WHERE email = '${email}'`);
  cek('baris mendarat di Postgres users.users', jumlah === '1', `dapat ${jumlah}`);

  const wallet = psql(`SELECT COUNT(*) FROM users.wallets w JOIN users.users u ON u.id=w.user_id WHERE u.email='${email}'`);
  cek('wallet ikut dibuat', wallet === '1', `dapat ${wallet}`);
}

console.log('\n=== login lewat landing page ===');
{
  const r = await kirim('/api/auth/login', { email, password: 'SandiKuat123!' });
  cek('HTTP 200', r.status === 200, `dapat ${r.status} · ${JSON.stringify(r.body).slice(0, 180)}`);
  cek('cookie diteruskan ke peramban', /auth_token=/.test(r.kuki), r.kuki.slice(0, 90) || 'tak ada set-cookie');
}

console.log('\n=== sandi salah harus tetap ditolak lewat proksi ===');
{
  const r = await kirim('/api/auth/login', { email, password: 'SalahBesar' });
  cek('ditolak 4xx', r.status >= 400 && r.status < 500, `dapat ${r.status}`);
}

console.log('\n=== bersihkan ===');
{
  psql(`DELETE FROM users.users WHERE email = '${email}'`);
  cek('data uji terhapus', psql(`SELECT COUNT(*) FROM users.users WHERE email = '${email}'`) === '0');
}

console.log(`\n=== HASIL: ${lulus} lulus, ${gagal} gagal ===`);
process.exit(gagal ? 1 : 0);
