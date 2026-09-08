/**
 * build-penanda.mjs — hasilkan daftar penanda globe dari katalog sumber nyata.
 *
 * Founder: "penanda globe jangan semua biar server ga berat."
 * Jadi BUKAN 590 sumber dan BUKAN 86 negara. Yang dipakai:
 *   - 6 titik layanan (kota operasional UNIFRAS) — fakta tetap, bukan data pasar
 *   - negara dengan >= AMBANG sumber di public/data/sumber-map.json
 * `International` (47 sumber, koordinat 0,0 = Teluk Guinea) tidak digambar.
 *
 * Keluaran: src/globe/penanda.json — dibaca build-globe.mjs saat bundling.
 * Jalankan ulang tiap katalog sumber diperbarui: `npm run penanda`.
 */
import { readFileSync, writeFileSync } from 'node:fs';

const AMBANG = Number(process.env.AMBANG_PENANDA || 5);

/* Kota tempat layanan berjalan. Fakta tetap tentang cakupan operasional. */
const LAYANAN = [
  { lat: -6.2, lng: 106.8, label: 'Jakarta', jenis: 'layanan' },
  { lat: -7.25, lng: 112.75, label: 'Surabaya', jenis: 'layanan' },
  { lat: -6.9, lng: 107.6, label: 'Bandung', jenis: 'layanan' },
  { lat: 3.59, lng: 98.67, label: 'Medan', jenis: 'layanan' },
  { lat: -5.13, lng: 119.41, label: 'Makassar', jenis: 'layanan' },
  { lat: 1.29, lng: 103.85, label: 'Singapura', jenis: 'layanan' },
];

const katalog = JSON.parse(readFileSync('public/data/sumber-map.json', 'utf8'));
const perNegara = new Map();

for (const s of katalog.sumber || []) {
  const negara = s.origin;
  if (!negara || negara === 'International') continue;
  if (typeof s.lat !== 'number' || typeof s.lon !== 'number') continue;
  if (s.lat === 0 && s.lon === 0) continue;
  if (!perNegara.has(negara)) perNegara.set(negara, { negara, n: 0, lat: 0, lon: 0 });
  const g = perNegara.get(negara);
  g.n += 1;
  g.lat += s.lat;
  g.lon += s.lon;
}

const negaraSumber = [...perNegara.values()]
  .filter((g) => g.n >= AMBANG)
  .sort((a, b) => b.n - a.n)
  .map((g) => ({
    lat: +(g.lat / g.n).toFixed(2),
    lng: +(g.lon / g.n).toFixed(2),
    label: g.negara,
    jenis: 'sumber',
    n: g.n,
  }));

const keluaran = {
  dibuat: new Date().toISOString(),
  ambang: AMBANG,
  totalSumberKatalog: (katalog.sumber || []).length,
  negaraDigambar: negaraSumber.length,
  penanda: [...LAYANAN, ...negaraSumber],
};

writeFileSync('src/globe/penanda.json', `${JSON.stringify(keluaran, null, 2)}\n`);

console.log(
  `[penanda] ${keluaran.penanda.length} penanda ` +
    `(${LAYANAN.length} layanan + ${negaraSumber.length} negara, ambang >= ${AMBANG} sumber) ` +
    `dari ${keluaran.totalSumberKatalog} sumber katalog -> src/globe/penanda.json`
);
