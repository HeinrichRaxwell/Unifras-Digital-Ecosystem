/**
 * Hitung agregasi penanda globe per negara dari public/data/sumber-map.json.
 * Tujuan: ganti 6 penanda kota Indonesia dengan subset negara berbobot,
 * TIDAK semua 590 sumber (permintaan founder: jangan berat).
 *
 * Aturan:
 *  - kelompokkan per `origin` (negara asal sumber)
 *  - buang `International` (koordinat [0,0] = Teluk Guinea, bukan lokasi nyata)
 *  - koordinat penanda = rata-rata lat/lon sumber di negara itu
 *  - ambang: hanya negara dengan >= AMBANG sumber
 */
import { readFileSync } from 'node:fs';

const AMBANG = Number(process.argv[2] || 5);

const j = JSON.parse(readFileSync('public/data/sumber-map.json', 'utf8'));
const sumber = j.sumber;

const perNegara = new Map();
let dibuang = 0;

for (const s of sumber) {
  const negara = s.origin;
  if (!negara || negara === 'International') { dibuang++; continue; }
  if (typeof s.lat !== 'number' || typeof s.lon !== 'number') { dibuang++; continue; }
  if (s.lat === 0 && s.lon === 0) { dibuang++; continue; }
  if (!perNegara.has(negara)) perNegara.set(negara, { negara, n: 0, lat: 0, lon: 0 });
  const g = perNegara.get(negara);
  g.n += 1; g.lat += s.lat; g.lon += s.lon;
}

const semua = [...perNegara.values()]
  .map((g) => ({ negara: g.negara, n: g.n, lat: +(g.lat / g.n).toFixed(2), lng: +(g.lon / g.n).toFixed(2) }))
  .sort((a, b) => b.n - a.n);

const lolos = semua.filter((g) => g.n >= AMBANG);

console.log(`total sumber        : ${sumber.length}`);
console.log(`dibuang (Intl/0,0)  : ${dibuang}`);
console.log(`negara unik         : ${semua.length}`);
console.log(`ambang >= ${AMBANG} sumber : ${lolos.length} penanda`);
console.log('');
console.log('sebaran jumlah negara per ambang:');
for (const a of [1, 2, 3, 4, 5, 8, 10, 14]) {
  console.log(`  >= ${String(a).padStart(2)} sumber -> ${semua.filter((g) => g.n >= a).length} penanda`);
}
console.log('');
console.log('kandidat (ambang aktif):');
for (const g of lolos) console.log(`  ${String(g.n).padStart(3)}  ${g.negara.padEnd(22)} ${g.lat}, ${g.lng}`);
