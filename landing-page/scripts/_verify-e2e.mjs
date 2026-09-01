/**
 * Verifikasi ujung-ke-ujung landing page :3001 SETELAH migrasi Postgres.
 * Menguji setiap endpoint yang dipakai halaman, plus jalur yang menembus
 * ke auth-api/ppob-service (yang sekarang berdiri di atas Postgres).
 *
 * Laporan apa adanya: kalau sebuah endpoint mati, ditulis mati.
 */

const BASE = 'http://127.0.0.1:3001';

const ENDPOINT = [
  { jalur: '/',                       jenis: 'html', wajib: true },
  { jalur: '/login',                  jenis: 'html', wajib: true },
  { jalur: '/register',               jenis: 'html', wajib: true },
  { jalur: '/about',                  jenis: 'html', wajib: true },
  { jalur: '/contact',                jenis: 'html', wajib: true },
  { jalur: '/api/market',             jenis: 'json', wajib: true },
  { jalur: '/api/calendar',           jenis: 'json', wajib: true },
  { jalur: '/api/news',               jenis: 'json', wajib: true },
  { jalur: '/api/worldmap',           jenis: 'json', wajib: true },
  { jalur: '/api/sumber-map?ringkas=1', jenis: 'json', wajib: true },
  { jalur: '/api/pulsa',              jenis: 'json', wajib: true },  // menembus ke ppob (Postgres)
  { jalur: '/api/services',           jenis: 'json', wajib: true },
  { jalur: '/api/config',             jenis: 'json', wajib: true },
  { jalur: '/api/daily-pick',         jenis: 'json', wajib: true },
  { jalur: '/api/signal-history',     jenis: 'json', wajib: true },
  { jalur: '/api/stats',              jenis: 'json', wajib: false }, // diketahui belum ada di brain
];

let lulus = 0, gagal = 0, catatan = [];

for (const e of ENDPOINT) {
  const t0 = Date.now();
  try {
    const r = await fetch(BASE + e.jalur, { redirect: 'manual' });
    const ms = Date.now() - t0;
    const teks = await r.text();

    const status2xx = r.status >= 200 && r.status < 300;
    const ok = status2xx || (!e.wajib && r.status === 404);

    let ringkas = '';
    if (e.jenis === 'json' && status2xx) {
      try {
        const j = JSON.parse(teks);
        const kunci = Object.keys(j).slice(0, 5).join(',');
        ringkas = `kunci: ${kunci}`;
        if (j.available === false) ringkas += ` · available=false (${(j.reason || '').slice(0, 60)})`;
      } catch { ringkas = 'BUKAN JSON VALID'; }
    } else if (e.jenis === 'html' && status2xx) {
      const adaJudul = /<title>[^<]+<\/title>/.test(teks);
      const adaKanonik = /rel="canonical"/.test(teks);
      ringkas = `${(teks.length / 1024).toFixed(0)} KB · title:${adaJudul ? 'ya' : 'TIDAK'} · canonical:${adaKanonik ? 'ya' : 'TIDAK'}`;
      if (!adaKanonik) catatan.push(`${e.jalur} tanpa rel=canonical`);
    }

    if (ok) { console.log(`  ok    ${r.status} ${String(ms).padStart(5)}ms  ${e.jalur.padEnd(28)} ${ringkas}`); lulus++; }
    else { console.log(`  GAGAL ${r.status} ${String(ms).padStart(5)}ms  ${e.jalur.padEnd(28)} ${teks.slice(0, 120)}`); gagal++; }
  } catch (err) {
    console.log(`  MATI          ${e.jalur.padEnd(28)} ${err.message}`);
    if (e.wajib) gagal++; else lulus++;
  }
}

console.log(`\n=== ENDPOINT: ${lulus} ok, ${gagal} gagal ===`);
if (catatan.length) {
  console.log('\ncatatan (bukan kegagalan, tapi perlu dibenahi):');
  for (const c of [...new Set(catatan)]) console.log(`  - ${c}`);
}
process.exit(gagal ? 1 : 0);
