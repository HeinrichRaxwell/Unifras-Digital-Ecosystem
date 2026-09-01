/* Menyiapkan data garis pantai untuk globe.
   Sumber: Natural Earth 50m land (ne_50m_land.json), sudah diunduh ke
   public/data/ne_50m_land.json.

   Berkas aslinya 2,7 MB karena koordinatnya ditulis dengan 15-16 angka
   desimal (presisi nanometer) untuk bola yang digambar 460 px. Tiga desimal
   sudah ~100 m, jauh lebih halus daripada satu piksel di layar. Pulau yang
   lebih kecil dari ambang luas juga dibuang karena tidak pernah terlihat.

   Keluaran: public/data/land.json (dipakai globe.js). */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';

const SUMBER = 'public/data/ne_50m_land.json';
const TUJUAN = 'public/data/land.json';
const DESIMAL = 3;
const LUAS_MIN = 0.02; // derajat persegi, kotak pembatas

/* Sumber mentah tidak ikut repo (2,7 MB, hasil turunan). Kalau belum ada,
   diunduh sekali di sini supaya `npm run build` jalan di mesin bersih. */
if (!existsSync(SUMBER)) {
  mkdirSync('public/data', { recursive: true });
  const url =
    'https://raw.githubusercontent.com/martynafford/natural-earth-geojson/' +
    'refs/heads/master/50m/physical/ne_50m_land.json';
  process.stdout.write('mengunduh ne_50m_land.json ... ');
  const r = await fetch(url);
  if (!r.ok) {
    console.error(`GAGAL: unduhan ${url} balas HTTP ${r.status}`);
    process.exit(1);
  }
  writeFileSync(SUMBER, Buffer.from(await r.arrayBuffer()));
  console.log('selesai');
}

const asal = JSON.parse(readFileSync(SUMBER, 'utf8'));
const bulat = (n) => Math.round(n * 10 ** DESIMAL) / 10 ** DESIMAL;

/* Luas kotak pembatas cincin, dipakai untuk membuang pulau kecil. */
function luasKotak(cincin) {
  let xMin = Infinity, xMax = -Infinity, yMin = Infinity, yMax = -Infinity;
  for (const [x, y] of cincin) {
    if (x < xMin) xMin = x;
    if (x > xMax) xMax = x;
    if (y < yMin) yMin = y;
    if (y > yMax) yMax = y;
  }
  return (xMax - xMin) * (yMax - yMin);
}

/* Titik berurutan yang membulat ke koordinat sama dibuang. */
function rapikan(cincin) {
  const hasil = [];
  let sx = null, sy = null;
  for (const [x, y] of cincin) {
    const bx = bulat(x), by = bulat(y);
    if (bx !== sx || by !== sy) {
      hasil.push([bx, by]);
      sx = bx;
      sy = by;
    }
  }
  return hasil;
}

const cincinDipakai = [];
let dibuang = 0;

for (const f of asal.features) {
  const g = f.geometry;
  if (!g) continue;
  const banyak = g.type === 'MultiPolygon' ? g.coordinates : [g.coordinates];
  for (const poligon of banyak) {
    const luar = poligon?.[0];
    if (!luar || luar.length < 4) continue;
    if (luasKotak(luar) < LUAS_MIN) {
      dibuang++;
      continue;
    }
    const bersih = rapikan(luar);
    if (bersih.length >= 4) cincinDipakai.push(bersih);
  }
}

/* Disimpan sebagai daftar cincin datar, bukan GeoJSON penuh: globe.js hanya
   butuh koordinat, dan struktur Feature/properties menambah ~15% ukuran. */
const keluaran = JSON.stringify({ rings: cincinDipakai });
writeFileSync(TUJUAN, keluaran);

const asalKB = readFileSync(SUMBER).length / 1024;
const barKB = keluaran.length / 1024;
const titik = cincinDipakai.reduce((n, c) => n + c.length, 0);
console.log(
  `land.json: ${cincinDipakai.length} cincin, ${titik} titik, ` +
    `${barKB.toFixed(0)} KB (dari ${asalKB.toFixed(0)} KB, ${dibuang} pulau kecil dibuang)`
);
