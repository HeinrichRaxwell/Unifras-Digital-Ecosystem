/* Kalender ekonomi realtime.

   Sumber dipilih dari hasil uji nyata (scripts/_probe-kalender.mjs), semuanya
   menjawab tanpa kunci API dan tanpa langganan:

     BEA  RSS   https://apps.bea.gov/rss/rss.xml            → rilis PDB/pendapatan AS
     Fed  RSS   https://www.federalreserve.gov/feeds/press_all.xml → keputusan & pers Fed
     Fed  H.41  https://www.federalreserve.gov/feeds/h41.xml → neraca mingguan
     ECB  RSS   https://www.ecb.europa.eu/rss/press.html    → rilis ECB
     BLS  API   https://api.bls.gov/publicAPI/v2/...        → nilai CPI aktual
     BIS  SDMX  https://stats.bis.org/api/v1/data/...       → suku bunga bank sentral

   Yang SENGAJA tidak dipakai: Trading Economics (HTTP 410), FMP (401 tanpa
   kunci), Investing.com (403), OECD SDMX (500), BPS webapi (butuh kunci),
   IDX primary (403 untuk semua permintaan non-peramban). Kalau salah satu
   sumber gagal, entri dari sumber itu hilang dan `sumberGagal` mencatat
   alasannya — tidak pernah diganti angka contoh.

   Pengambilan lewat src/http.js karena resolver DNS Windows di mesin ini gagal
   intermiten untuk sebagian host (apps.bea.gov, api.bls.gov, stats.bis.org). */

const { ambilTeks } = require('./http');

const SUMBER = [
  { id: 'bea', nama: 'Bureau of Economic Analysis', negara: 'US', url: 'https://apps.bea.gov/rss/rss.xml' },
  { id: 'fed', nama: 'Federal Reserve', negara: 'US', url: 'https://www.federalreserve.gov/feeds/press_all.xml' },
  { id: 'fed-h41', nama: 'Federal Reserve H.4.1', negara: 'US', url: 'https://www.federalreserve.gov/feeds/h41.xml' },
  { id: 'ecb', nama: 'European Central Bank', negara: 'EU', url: 'https://www.ecb.europa.eu/rss/press.html' },
];

/* Indikator dengan nilai aktual. BLS API v2 tanpa registrationkey dibatasi
   25 permintaan/hari per IP, jadi hasilnya di-cache lama (6 jam). */
const BLS_SERI = [
  { id: 'CUUR0000SA0', nama: 'CPI-U seluruh kota', satuan: 'indeks' },
  { id: 'LNS14000000', nama: 'Tingkat pengangguran', satuan: '%' },
];

const cache = { at: 0, body: null };
const TTL_MS = 6 * 60 * 60 * 1000;

const ambil = (url, opsi) => ambilTeks(url, opsi);

/* Parser RSS/RDF minimal. Cukup untuk title/link/pubDate; tidak memuat
   pustaka XML demi menjaga jejak dependensi tetap kecil. */
function parseFeed(xml, batas = 12) {
  const blok = xml.match(/<(item|entry)[\s>][\s\S]*?<\/\1>/g) || [];
  const ambilTag = (s, tag) => {
    const m = s.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, 'i'));
    if (!m) return '';
    return m[1]
      .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
      .replace(/<[^>]+>/g, '')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/\s+/g, ' ')
      .trim();
  };

  const hasil = [];
  for (const b of blok.slice(0, batas)) {
    const judul = ambilTag(b, 'title');
    if (!judul) continue;
    const tanggalMentah =
      ambilTag(b, 'pubDate') || ambilTag(b, 'dc:date') || ambilTag(b, 'updated') || ambilTag(b, 'published');
    const t = tanggalMentah ? new Date(tanggalMentah) : null;
    let tautan = ambilTag(b, 'link');
    if (!tautan) {
      const m = b.match(/<link[^>]*href="([^"]+)"/i);
      tautan = m ? m[1] : '';
    }
    hasil.push({
      judul,
      tautan,
      waktu: t && !Number.isNaN(t.getTime()) ? t.toISOString() : null,
    });
  }
  return hasil;
}

async function ambilBls() {
  const body = JSON.stringify({
    seriesid: BLS_SERI.map((s) => s.id),
    startyear: String(new Date().getUTCFullYear() - 1),
    endyear: String(new Date().getUTCFullYear()),
  });
  const teks = await ambil('https://api.bls.gov/publicAPI/v2/timeseries/data/', {
    metode: 'POST',
    body,
    headers: { 'content-type': 'application/json' },
  });
  const j = JSON.parse(teks);
  if (j.status !== 'REQUEST_SUCCEEDED') throw new Error(j.message?.[0] || j.status);

  const keluar = [];
  for (const seri of j.Results?.series || []) {
    const meta = BLS_SERI.find((s) => s.id === seri.seriesID);
    const data = (seri.data || []).filter((d) => d.period?.startsWith('M'));
    if (!data.length) continue;
    const kini = data[0];
    const lalu = data[1];
    const nilai = Number(kini.value);
    const nilaiLalu = lalu ? Number(lalu.value) : null;
    keluar.push({
      indikator: meta?.nama || seri.seriesID,
      negara: 'US',
      periode: `${kini.periodName} ${kini.year}`,
      nilai,
      satuan: meta?.satuan || '',
      perubahan: nilaiLalu === null ? null : Number((nilai - nilaiLalu).toFixed(3)),
      perubahanPersen:
        nilaiLalu === null || nilaiLalu === 0 ? null : Number((((nilai - nilaiLalu) / nilaiLalu) * 100).toFixed(2)),
      sumber: 'U.S. Bureau of Labor Statistics',
    });
  }
  return keluar;
}

/* Suku bunga kebijakan bank sentral, SDMX 2.1 struktur-spesifik.
   ID = Indonesia, US = Amerika, XM = kawasan euro. */
async function ambilBis() {
  const teks = await ambil('https://stats.bis.org/api/v1/data/WS_CBPOL/M.ID+US+XM/all?lastNObservations=2');
  const seri = teks.match(/<Series\b[\s\S]*?<\/Series>/g) || [];
  const nama = { ID: 'Indonesia', US: 'Amerika Serikat', XM: 'Kawasan Euro' };
  const keluar = [];
  for (const s of seri) {
    const ref = s.match(/REF_AREA="([^"]+)"/);
    const obs = [...s.matchAll(/<Obs\s+TIME_PERIOD="([^"]+)"\s+OBS_VALUE="([^"]+)"/g)];
    if (!ref || !obs.length) continue;
    const akhir = obs[obs.length - 1];
    const sebelum = obs.length > 1 ? obs[obs.length - 2] : null;
    keluar.push({
      indikator: `Suku bunga kebijakan — ${nama[ref[1]] || ref[1]}`,
      negara: ref[1],
      periode: akhir[1],
      nilai: Number(akhir[2]),
      satuan: '%',
      perubahan: sebelum ? Number((Number(akhir[2]) - Number(sebelum[2])).toFixed(2)) : null,
      perubahanPersen: null,
      sumber: 'Bank for International Settlements',
    });
  }
  return keluar;
}

async function bangun() {
  const gagal = [];
  const rilis = [];
  const indikator = [];

  const feed = await Promise.all(
    SUMBER.map(async (s) => {
      try {
        const xml = await ambil(s.url);
        const item = parseFeed(xml);
        if (!item.length) throw new Error('feed kosong');
        return { s, item };
      } catch (e) {
        gagal.push({ id: s.id, nama: s.nama, alasan: e.message.slice(0, 80) });
        return null;
      }
    }),
  );

  for (const f of feed) {
    if (!f) continue;
    for (const it of f.item) {
      rilis.push({
        judul: it.judul,
        tautan: it.tautan,
        waktu: it.waktu,
        negara: f.s.negara,
        sumber: f.s.nama,
        sumberId: f.s.id,
      });
    }
  }
  rilis.sort((a, b) => (b.waktu || '').localeCompare(a.waktu || ''));

  const tugas = [
    ['bls', 'U.S. Bureau of Labor Statistics', ambilBls],
    ['bis', 'Bank for International Settlements', ambilBis],
  ];
  for (const [id, nama, fn] of tugas) {
    try {
      indikator.push(...(await fn()));
    } catch (e) {
      gagal.push({ id, nama, alasan: e.message.slice(0, 80) });
    }
  }

  const total = SUMBER.length + tugas.length;
  return {
    tersedia: rilis.length > 0 || indikator.length > 0,
    diambil: new Date().toISOString(),
    ringkas: {
      sumberTotal: total,
      sumberHidup: total - gagal.length,
      rilis: rilis.length,
      indikator: indikator.length,
    },
    indikator,
    rilis: rilis.slice(0, 24),
    sumberGagal: gagal,
  };
}

async function getKalender() {
  if (cache.body && Date.now() - cache.at < TTL_MS) return cache.body;
  const body = await bangun();
  /* Hanya simpan ke cache kalau ada isinya; kegagalan total tidak dibekukan
     6 jam supaya percobaan berikutnya bisa pulih sendiri. */
  if (body.tersedia) cache.at = Date.now();
  cache.body = body;
  return body;
}

module.exports = { getKalender };
