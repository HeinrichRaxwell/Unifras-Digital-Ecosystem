/* Bangun katalog sumber terverifikasi untuk World Intelligence Map.

   Masukan  : data/katalog-sumber.tsv (katalog mentah dari pemilik produk)
              data/probe-sumber.json  (hasil uji jaringan nyata, dibuat _probe-sumber.mjs)
   Keluaran : public/data/sumber-map.json — hanya entri yang TERBUKTI menjawab,
              plus koordinat negara asal supaya bisa jadi penanda di globe.

   Aturan: entri yang gagal diuji TIDAK dibuang diam-diam. Ia masuk daftar
   terpisah dengan alasannya, supaya panel status bisa jujur soal cakupan. */
import fs from 'node:fs';
import path from 'node:path';

const AKAR = path.resolve(import.meta.dirname, '..');
const TSV = path.join(AKAR, 'data', 'katalog-sumber.tsv');
const PROBE = path.join(AKAR, 'data', 'probe-sumber.json');
const KELUAR = path.join(AKAR, 'public', 'data', 'sumber-map.json');

/* Sentroid negara (lat, lon) untuk penanda globe. Diambil dari titik pusat
   wilayah yang dipakai Natural Earth; cukup untuk penempatan penanda, bukan
   untuk pengukuran. Hanya negara yang muncul di katalog. */
const KOORDINAT = {
  Afghanistan: [33.9, 67.7],
  Argentina: [-38.4, -63.6],
  Armenia: [40.1, 45.0],
  Australia: [-25.3, 133.8],
  Azerbaijan: [40.1, 47.6],
  Bangladesh: [23.7, 90.4],
  Belarus: [53.7, 27.9],
  Belgium: [50.5, 4.5],
  'Bosnia & Herzegovina': [43.9, 17.7],
  Brazil: [-14.2, -51.9],
  Bulgaria: [42.7, 25.5],
  'Burkina Faso': [12.2, -1.6],
  Cameroon: [7.4, 12.4],
  Canada: [56.1, -106.3],
  'Central African Republic': [6.6, 20.9],
  Chad: [15.5, 18.7],
  China: [35.9, 104.2],
  Colombia: [4.6, -74.3],
  'Congo - Kinshasa': [-4.0, 21.8],
  Croatia: [45.1, 15.2],
  Cuba: [21.5, -77.8],
  Cyprus: [35.1, 33.4],
  Czechia: [49.8, 15.5],
  Denmark: [56.3, 9.5],
  Ecuador: [-1.8, -78.2],
  Egypt: [26.8, 30.8],
  Estonia: [58.6, 25.0],
  Ethiopia: [9.1, 40.5],
  'European Union': [50.8, 4.4],
  Finland: [61.9, 25.7],
  France: [46.2, 2.2],
  Georgia: [42.3, 43.4],
  Germany: [51.2, 10.5],
  Ghana: [7.9, -1.0],
  Greece: [39.1, 21.8],
  Haiti: [19.0, -72.3],
  'Hong Kong': [22.3, 114.2],
  Hungary: [47.2, 19.5],
  India: [20.6, 79.0],
  Indonesia: [-2.5, 118.0],
  International: [0, 0],
  Iran: [32.4, 53.7],
  Iraq: [33.2, 43.7],
  Ireland: [53.4, -8.2],
  Israel: [31.0, 34.9],
  Italy: [41.9, 12.6],
  Japan: [36.2, 138.3],
  Kazakhstan: [48.0, 66.9],
  Kenya: [-0.02, 37.9],
  Latvia: [56.9, 24.6],
  Lebanon: [33.9, 35.9],
  Libya: [26.3, 17.2],
  Lithuania: [55.2, 23.9],
  Malaysia: [4.2, 101.98],
  Mali: [17.6, -4.0],
  Mexico: [23.6, -102.6],
  Moldova: [47.4, 28.4],
  'Myanmar (Burma)': [21.9, 95.96],
  Netherlands: [52.1, 5.3],
  'New Zealand': [-40.9, 174.9],
  Niger: [17.6, 8.1],
  Nigeria: [9.1, 8.7],
  Norway: [60.5, 8.5],
  Oman: [21.5, 55.9],
  Pakistan: [30.4, 69.3],
  Palau: [7.5, 134.6],
  'Palestinian Territories': [31.9, 35.2],
  Philippines: [12.9, 121.8],
  Poland: [51.9, 19.1],
  Qatar: [25.4, 51.2],
  Romania: [45.9, 25.0],
  Russia: [61.5, 105.3],
  'Saudi Arabia': [23.9, 45.1],
  Senegal: [14.5, -14.5],
  Singapore: [1.35, 103.8],
  Somalia: [5.2, 46.2],
  'South Africa': [-30.6, 22.9],
  'South Korea': [35.9, 127.8],
  'South Sudan': [7.9, 30.0],
  Spain: [40.5, -3.7],
  Sudan: [12.9, 30.2],
  Sweden: [60.1, 18.6],
  Switzerland: [46.8, 8.2],
  Syria: [34.8, 39.0],
  Taiwan: [23.7, 121.0],
  Thailand: [15.9, 101.0],
  'Türkiye': [39.0, 35.2],
  Ukraine: [48.4, 31.2],
  'United Arab Emirates': [23.4, 53.8],
  'United Kingdom': [55.4, -3.4],
  'United States': [37.1, -95.7],
  Venezuela: [6.4, -66.6],
  Vietnam: [14.06, 108.3],
  Yemen: [15.6, 48.5],
};

function bacaTsv() {
  const baris = fs.readFileSync(TSV, 'utf8').trim().split(/\r?\n/);
  const kepala = baris.shift().split('\t');
  return baris.map((b) => {
    const sel = b.split('\t');
    const o = {};
    kepala.forEach((k, i) => (o[k] = (sel[i] || '').trim()));
    return o;
  });
}

function main() {
  if (!fs.existsSync(PROBE)) {
    console.error('data/probe-sumber.json belum ada. Jalankan: node scripts/_probe-sumber.mjs');
    process.exit(1);
  }

  const katalog = bacaTsv();
  const probe = JSON.parse(fs.readFileSync(PROBE, 'utf8'));
  const perDomain = new Map();
  for (const h of probe.hasil) perDomain.set(h.domain, h);

  const hidup = [];
  const mati = [];
  const tanpaKoordinat = new Set();

  for (const e of katalog) {
    const p = perDomain.get(e.domain);
    if (!p) continue;
    const koor = KOORDINAT[e.origin] || null;
    if (!koor) tanpaKoordinat.add(e.origin);

    const rec = {
      kategori: e.kategori,
      nama: e.nama,
      origin: e.origin,
      covers: e.covers ? e.covers.split(',').map((s) => s.trim()) : [],
      jenis: e.jenis,
      domain: e.domain,
      lat: koor ? koor[0] : null,
      lon: koor ? koor[1] : null,
      status: p.status,
      http: p.http ?? null,
      ms: p.ms ?? null,
      /* Lintasan pertama menyimpan objek `feed`; probe ulang hanya menyimpan
         feedUrl + item. Keduanya dinormalkan ke bentuk yang sama di sini. */
      feed: p.feedUrl
        ? {
            url: p.feedUrl,
            format: p.feed ? p.feed.format : null,
            item: p.feed ? p.feed.item : (p.item ?? null),
          }
        : null,
    };
    if (p.status === 'FEED_OK' || p.status === 'HIDUP' || p.status === 'HIDUP_TANPA_FEED') hidup.push(rec);
    else mati.push({ ...rec, catatan: p.catatan || null });
  }

  const perKategori = {};
  for (const r of hidup) perKategori[r.kategori] = (perKategori[r.kategori] || 0) + 1;

  const keluaran = {
    dibuat: new Date().toISOString(),
    diujiPada: probe.dibuat || null,
    ringkas: {
      katalog: katalog.length,
      diuji: probe.hasil.length,
      hidup: hidup.length,
      mati: mati.length,
      feedTerverifikasi: hidup.filter((r) => r.feed).length,
      perKategori,
    },
    sumber: hidup,
    gagal: mati,
  };

  fs.mkdirSync(path.dirname(KELUAR), { recursive: true });
  fs.writeFileSync(KELUAR, JSON.stringify(keluaran));
  const kb = (fs.statSync(KELUAR).size / 1024).toFixed(0);
  console.log(
    `sumber-map.json ${kb} KB · katalog ${katalog.length} · diuji ${probe.hasil.length} · hidup ${hidup.length} · feed ${keluaran.ringkas.feedTerverifikasi} · gagal ${mati.length}`,
  );
  if (tanpaKoordinat.size) console.log('origin tanpa koordinat:', [...tanpaKoordinat].join(', '));
}

main();
