/* Uji bahwa validasi sisi server benar-benar menolak, walau pemeriksaan
   di browser dilewati (permintaan dikirim langsung ke API). */
const BASE = 'http://127.0.0.1:3001';
const hasil = [];
const catat = (ok, label, ket = '') =>
  hasil.push(`  ${ok ? 'LULUS' : 'GAGAL'}  ${label}${ket ? ' — ' + ket : ''}`);

const kirim = async (aksi, data) => {
  const r = await fetch(`${BASE}/api/auth/${aksi}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  let j = null;
  try {
    j = await r.json();
  } catch {}
  return { status: r.status, body: j };
};

const stempel = Date.now();
const dasar = {
  name: 'Uji Server Guard',
  phone_number: '0812' + String(stempel).slice(-8),
};

/* Setiap sandi di bawah melanggar satu syarat saja. */
const kasus = [
  ['Ab#1234', 'panjang < 8 ditolak'],
  ['abcdefg#1', 'tanpa huruf besar ditolak'],
  ['ABCDEFG#1', 'tanpa huruf kecil ditolak'],
  ['Abcdefg#h', 'tanpa angka ditolak'],
  ['Abcdefg12', 'tanpa simbol ditolak'],
];

for (const [sandi, label] of kasus) {
  const r = await kirim('register', {
    ...dasar,
    email: `guard.${stempel}.${Math.random().toString(36).slice(2, 7)}@unifras.test`,
    password: sandi,
  });
  catat(
    r.status === 400 && /Kata sandi belum memenuhi/i.test(r.body?.message || ''),
    label,
    `${r.status} ${r.body?.message?.slice(0, 60) || ''}`,
  );
}

/* Email dan nomor telepon salah bentuk. */
let r = await kirim('register', {
  ...dasar,
  email: 'bukan-email',
  password: 'Rahasia#2026',
});
catat(r.status === 400 && /email/i.test(r.body?.message || ''), 'email cacat ditolak', r.body?.message);

r = await kirim('register', {
  ...dasar,
  email: `guard.telp.${stempel}@unifras.test`,
  phone_number: '12345',
  password: 'Rahasia#2026',
});
catat(r.status === 400 && /telepon/i.test(r.body?.message || ''), 'nomor telepon cacat ditolak', r.body?.message);

/* Yang benar harus lolos, lalu dipakai untuk login. */
const emailSah = `guard.sah.${stempel}@unifras.test`;
r = await kirim('register', {
  ...dasar,
  email: emailSah,
  password: 'Rahasia#2026',
});
catat(r.status === 201 && r.body?.success === true, 'sandi kuat diterima', `${r.status}`);

r = await kirim('login', { email: emailSah, password: 'Rahasia#2026' });
catat(r.status === 200 && r.body?.success === true, 'login akun baru berhasil', `${r.status}`);

/* Badan permintaan bukan JSON tidak boleh membuat server jatuh. */
const rusak = await fetch(`${BASE}/api/auth/login`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: '{bukan json',
});
catat(rusak.status >= 400 && rusak.status < 500, 'JSON rusak ditolak rapi', `${rusak.status}`);

const sehat = await fetch(`${BASE}/api/config`).then((x) => x.status);
catat(sehat === 200, 'server tetap hidup setelah semua uji', `config ${sehat}`);

console.log('\n=== VALIDASI SISI SERVER ===');
console.log(hasil.join('\n'));
const gagal = hasil.filter((h) => h.includes('GAGAL')).length;
console.log(`\n${gagal === 0 ? 'Semua pemeriksaan LULUS' : gagal + ' pemeriksaan GAGAL'}`);
console.log(`\nAkun uji yang dibuat: ${emailSah}`);
