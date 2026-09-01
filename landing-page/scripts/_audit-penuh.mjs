/* Audit menyeluruh: setiap halaman, setiap endpoint, setiap layanan.
   Yang tidak bisa dibuktikan hidup dilaporkan MATI, bukan diasumsikan jalan. */
const L = 'http://127.0.0.1:3001';

const cek = async (url, opsi = {}) => {
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(6000), ...opsi });
    const t = await r.text();
    return { status: r.status, teks: t, tipe: r.headers.get('content-type') || '' };
  } catch (e) {
    return { status: 0, teks: '', galat: e.message.slice(0, 40) };
  }
};

console.log('=== 1. HALAMAN LANDING ===');
const halaman = [
  ['/', 'index'],
  ['/login', 'login'],
  ['/register', 'register'],
  ['/about', 'about'],
  ['/contact', 'kontak'],
  ['/kebijakan-privasi', 'privasi'],
  ['/syarat-ketentuan', 'syarat'],
  ['/kebijakan-refund', 'refund'],
  ['/halaman-tidak-ada-xyz', '404 (harus 404)'],
];
for (const [p, nama] of halaman) {
  const r = await cek(L + p);
  const diharapkan = p.includes('tidak-ada') ? 404 : 200;
  console.log(
    `  ${r.status === diharapkan ? 'OK  ' : 'BEDA'} ${p.padEnd(22)} ${r.status} ${nama}` +
      (r.galat ? ` (${r.galat})` : ''),
  );
}

console.log('\n=== 2. PENGALIHAN LAMA ===');
for (const p of ['/login', '/register', '/about']) {
  try {
    const r = await fetch(L + p, { redirect: 'manual', signal: AbortSignal.timeout(5000) });
    console.log(`  ${r.status === 301 ? 'OK  ' : 'BEDA'} ${p} -> ${r.status} ${r.headers.get('location') || ''}`);
  } catch (e) {
    console.log(`  MATI ${p}: ${e.message.slice(0, 40)}`);
  }
}

console.log('\n=== 3. ENDPOINT API LANDING ===');
for (const p of ['/api/config', '/api/services', '/api/market', '/api/stats']) {
  const r = await cek(L + p);
  let ringkas = r.teks.slice(0, 110).replace(/\s+/g, ' ');
  console.log(`  ${r.status} ${p.padEnd(20)} ${ringkas}`);
}

console.log('\n=== 4. AUTENTIKASI (jalur nyata) ===');
const auth = await cek(`${L}/api/auth/login`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ email: 'tidak.ada@unifras.test', password: 'Rahasia#2026' }),
});
console.log(`  ${auth.status} /api/auth/login -> ${auth.teks.slice(0, 90)}`);
console.log(
  `  ${auth.status === 401 || auth.status === 400 ? 'OK  ' : 'PERIKSA'} penolakan akun tak dikenal berasal dari backend nyata`,
);

console.log('\n=== 5. LAYANAN LAIN (port kanonikal) ===');
const layanan = [
  [3000, 'ppob-service'],
  [3002, 'news-service'],
  [4000, 'central-brain auth'],
  [4001, 'saas-app1'],
  [4002, 'worldmap'],
];
for (const [port, nama] of layanan) {
  const r = await cek(`http://127.0.0.1:${port}/`);
  console.log(`  ${r.status === 0 ? 'MATI' : 'HIDUP'} :${port} ${nama} (${r.status || r.galat})`);
}

console.log('\n=== 6. INFRASTRUKTUR ===');
const infra = await cek('http://127.0.0.1:4000/health');
console.log(`  auth-api /health: ${infra.status} ${infra.teks.slice(0, 80)}`);

console.log('\n=== 7. KEBOCORAN NAMA MITRA ===');
const rahasia = ['digiflazz', 'gigantum', 'midtrans', 'xendit', 'bullmq'];
let bocor = 0;
for (const [p] of halaman) {
  const r = await cek(L + p);
  const t = r.teks.toLowerCase();
  const temu = rahasia.filter((k) => t.includes(k));
  if (temu.length) {
    bocor += temu.length;
    console.log(`  BOCOR ${p}: ${temu.join(', ')}`);
  }
}
console.log(`  total kebocoran: ${bocor}`);
