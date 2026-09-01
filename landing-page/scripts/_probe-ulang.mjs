/* Probe ulang HANYA entri yang berstatus GAGAL/HTTP_GALAT pada lintasan pertama.
   Lintasan pertama memakai konkuren 6 dan resolver Windows jenuh, sehingga
   banyak domain sehat (cnn.com, eia.gov) tercatat ENOTFOUND/EAI_AGAIN. Di sini
   konkuren 2 dengan 4 percobaan dan jeda, lalu hasil ditimpa ke berkas asal. */
import fs from 'node:fs';
import path from 'node:path';
import dns from 'node:dns/promises';

const AKAR = path.resolve(import.meta.dirname, '..');
const BERKAS = path.join(AKAR, 'data', 'probe-sumber.json');
const UA = 'UnifrasBot/1.0 (+https://unifras.com)';
const TIMEOUT_MS = 20_000;
const KONKUREN = 2;

const tidur = (ms) => new Promise((r) => setTimeout(r, ms));
const JEJAK_FEED = /<rss|<feed|<rdf:RDF|<channel/i;

const JALUR_FEED = [
  '/feed',
  '/rss',
  '/rss.xml',
  '/feed.xml',
  '/atom.xml',
  '/index.xml',
  '/feeds/all.xml',
  '/rss/all.xml',
  '/?feed=rss2',
];

async function ambil(url, { metode = 'GET' } = {}) {
  const ac = new AbortController();
  const jam = setTimeout(() => ac.abort(), TIMEOUT_MS);
  try {
    const r = await fetch(url, {
      method: metode,
      signal: ac.signal,
      redirect: 'follow',
      headers: {
        'user-agent': UA,
        accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml, text/html, */*',
      },
    });
    const teks = r.body ? (await r.text()).slice(0, 262144) : '';
    return { status: r.status, teks, akhir: r.url };
  } finally {
    clearTimeout(jam);
  }
}

async function dnsUlang(domain) {
  for (let coba = 0; coba < 4; coba += 1) {
    try {
      const a = await dns.lookup(domain);
      return a.address;
    } catch (e) {
      if (coba === 3) throw e;
      await tidur(2500 * (coba + 1));
    }
  }
  return null;
}

async function periksa(entri) {
  const hasil = { ...entri, status: 'GAGAL', http: null, feedUrl: null, catatan: '' };

  try {
    hasil.dns = await dnsUlang(entri.domain);
  } catch (e) {
    hasil.catatan = `DNS ${e.code || 'GAGAL'}`;
    return hasil;
  }

  let akar = null;
  for (let coba = 0; coba < 3; coba += 1) {
    try {
      akar = await ambil(`https://${entri.domain}/`);
      break;
    } catch (e) {
      if (coba === 2) {
        hasil.catatan = `${e.name}/${e.cause?.code || ''}`.slice(0, 40);
        return hasil;
      }
      await tidur(2500);
    }
  }

  hasil.http = akar.status;
  if (akar.status >= 400) {
    hasil.status = 'HTTP_GALAT';
    hasil.catatan = `HTTP ${akar.status}`;
    return hasil;
  }
  hasil.status = 'HIDUP';

  if (entri.jenis !== 'feed') return hasil;

  /* Cari <link rel=alternate type=...rss> di HTML dulu, baru jalur umum. */
  const kandidat = [];
  const m = akar.teks.matchAll(
    /<link[^>]+type=["']application\/(?:rss|atom)\+xml["'][^>]*href=["']([^"']+)["']/gi,
  );
  for (const x of m) kandidat.push(new URL(x[1], akar.akhir).href);
  for (const j of JALUR_FEED) kandidat.push(`https://${entri.domain}${j}`);

  for (const url of kandidat.slice(0, 8)) {
    try {
      const r = await ambil(url);
      if (r.status < 400 && JEJAK_FEED.test(r.teks.slice(0, 4000))) {
        const item = (r.teks.match(/<(item|entry)[\s>]/g) || []).length;
        hasil.status = item > 0 ? 'FEED_OK' : 'FEED_KOSONG';
        hasil.feedUrl = url;
        hasil.item = item;
        return hasil;
      }
    } catch {
      /* jalur ini tidak ada; lanjut kandidat berikutnya */
    }
    await tidur(400);
  }

  hasil.status = 'HIDUP_TANPA_FEED';
  return hasil;
}

const data = JSON.parse(fs.readFileSync(BERKAS, 'utf8'));
const perluUlang = data.hasil.filter((h) => h.status === 'GAGAL' || h.status === 'HTTP_GALAT');
console.log(`probe ulang ${perluUlang.length} entri · konkuren ${KONKUREN}`);

const peta = new Map(data.hasil.map((h, i) => [h.domain + '|' + h.nama, i]));
let selesai = 0;
const antre = [...perluUlang];

async function pekerja() {
  while (antre.length) {
    const e = antre.shift();
    const h = await periksa(e);
    const idx = peta.get(h.domain + '|' + h.nama);
    if (idx !== undefined) data.hasil[idx] = h;
    selesai += 1;
    if (selesai % 15 === 0) {
      console.log(`  ${selesai}/${perluUlang.length} ...`);
      fs.writeFileSync(BERKAS, JSON.stringify(data, null, 2));
    }
  }
}

await Promise.all(Array.from({ length: KONKUREN }, pekerja));

const per = {};
for (const h of data.hasil) per[h.status] = (per[h.status] || 0) + 1;
data.diambil = new Date().toISOString();
fs.writeFileSync(BERKAS, JSON.stringify(data, null, 2));

console.log('\n=== SETELAH PROBE ULANG ===');
for (const [k, v] of Object.entries(per).sort((a, b) => b[1] - a[1])) {
  console.log(`${String(v).padStart(4)} ${k}`);
}
