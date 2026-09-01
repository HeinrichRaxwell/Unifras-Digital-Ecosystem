/* Probe seluruh katalog sumber: cek DNS + HTTP nyata, temukan URL feed RSS/Atom
   untuk entri jenis 'feed', dan validasi bahwa isinya benar-benar feed terparse.
   Hasil ditulis bertahap ke data/probe-sumber.json supaya progres tak hilang. */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve as resolvePath } from 'node:path';
import dns from 'node:dns/promises';

const AKAR = resolvePath(import.meta.dirname, '..');
const BERKAS_KATALOG = resolvePath(AKAR, 'data/katalog-sumber.tsv');
const BERKAS_HASIL = resolvePath(AKAR, 'data/probe-sumber.json');

const KONKUREN = Number(process.env.KONKUREN || 24);
const TIMEOUT_MS = Number(process.env.TIMEOUT_MS || 12000);
const UA = 'UnifrasBot/1.0 (+https://unifras.com; source-verification)';

/* Jalur feed umum yang dicoba kalau homepage tidak mengiklankan <link rel=alternate>. */
const JALUR_FEED = ['/feed', '/rss', '/rss.xml', '/feed.xml', '/atom.xml', '/index.xml', '/feeds/all.xml'];

function bacaKatalog() {
  const baris = readFileSync(BERKAS_KATALOG, 'utf8').split(/\r?\n/).filter(Boolean);
  baris.shift();
  return baris.map((b) => {
    const [kategori, nama, origin, covers, jenis, domain] = b.split('\t');
    return { kategori, nama, origin, covers, jenis, domain };
  });
}

const tidur = (ms) => new Promise((r) => setTimeout(r, ms));

async function ambilSekali(url, { metode = 'GET', batasBytes = 262144 } = {}) {
  const ac = new AbortController();
  const jam = setTimeout(() => ac.abort(), TIMEOUT_MS);
  try {
    const r = await fetch(url, {
      method: metode,
      redirect: 'follow',
      signal: ac.signal,
      headers: { 'user-agent': UA, accept: '*/*', 'accept-language': 'en,id;q=0.8' },
    });
    let teks = '';
    if (metode === 'GET') {
      const buf = await r.arrayBuffer();
      teks = Buffer.from(buf.slice(0, batasBytes)).toString('utf8');
    }
    return { ok: true, status: r.status, url: r.url, tipe: r.headers.get('content-type') || '', teks };
  } catch (e) {
    return { ok: false, galat: e.name === 'AbortError' ? 'TIMEOUT' : String(e.cause?.code || e.message).slice(0, 60) };
  } finally {
    clearTimeout(jam);
  }
}

/* Resolver/soket lokal menghasilkan EAI_AGAIN & CONNECT_TIMEOUT palsu saat banyak
   permintaan berjalan bersamaan. Galat transien wajib diulang, kalau tidak laporan
   'sumber mati' jadi tuduhan palsu. */
const TRANSIEN = /EAI_AGAIN|CONNECT_TIMEOUT|TIMEOUT|ECONNRESET|ETIMEDOUT|UND_ERR_SOCKET|EPIPE/i;

async function ambil(url, opsi = {}) {
  let r = await ambilSekali(url, opsi);
  for (let coba = 0; coba < 2 && !r.ok && TRANSIEN.test(r.galat); coba++) {
    await tidur(1200 * (coba + 1));
    r = await ambilSekali(url, opsi);
  }
  return r;
}

/* Deteksi feed tanpa pustaka: cukup tanda struktural RSS/Atom yang tak mungkin ada di HTML biasa. */
function analisaFeed(teks, tipe) {
  const kepala = teks.slice(0, 4000);
  const adaRss = /<rss[\s>]/i.test(kepala) || /<rdf:RDF/i.test(kepala);
  const adaAtom = /<feed[\s>][^>]*xmlns=["']http:\/\/www\.w3\.org\/2005\/Atom/i.test(kepala) || /<feed[\s>]/i.test(kepala);
  if (!adaRss && !adaAtom) return null;
  const item = (teks.match(/<item[\s>]/gi) || []).length + (teks.match(/<entry[\s>]/gi) || []).length;
  const judul = (teks.match(/<title[^>]*>([\s\S]{1,200}?)<\/title>/i) || [, ''])[1]
    .replace(/<!\[CDATA\[|\]\]>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  const tanggal = (teks.match(/<(?:pubDate|updated|dc:date|published)>([^<]{6,60})<\//i) || [, ''])[1].trim();
  return { format: adaRss ? 'rss' : 'atom', item, judul: judul.slice(0, 90), tanggalTerakhir: tanggal, tipeIsi: tipe.split(';')[0] };
}

function feedDariHtml(html, basis) {
  const keluar = [];
  const re = /<link\b[^>]*>/gi;
  let m;
  while ((m = re.exec(html))) {
    const tag = m[0];
    if (!/rel=["']?alternate/i.test(tag)) continue;
    if (!/type=["'](application\/(rss|atom)\+xml|application\/xml|text\/xml)/i.test(tag)) continue;
    const href = (tag.match(/href=["']([^"']+)["']/i) || [, ''])[1];
    if (!href) continue;
    try {
      keluar.push(new URL(href, basis).href);
    } catch {}
  }
  return [...new Set(keluar)].slice(0, 4);
}

async function ujiSatu(entri) {
  const hasil = { ...entri, dns: null, http: null, feedUrl: null, feed: null, status: 'GAGAL', catatan: '' };

  try {
    const a = await dns.lookup(entri.domain);
    hasil.dns = a.address;
  } catch (e) {
    /* EAI_AGAIN sering transien di resolver Windows saat konkuren tinggi — ulangi. */
    let pulih = false;
    for (let coba = 0; coba < 2 && !pulih; coba++) {
      await tidur(1500 * (coba + 1));
      try {
        const a2 = await dns.lookup(entri.domain);
        hasil.dns = a2.address;
        pulih = true;
      } catch (e2) {
        hasil.catatan = `DNS ${e2.code || 'GAGAL'}`;
      }
    }
    if (!pulih) {
      hasil.catatan = hasil.catatan || `DNS ${e.code || 'GAGAL'}`;
      return hasil;
    }
  }

  const basis = `https://${entri.domain}/`;
  const r = await ambil(basis);
  if (!r.ok) {
    /* Sebagian host hanya melayani http atau menolak GET besar; coba HEAD sebagai pembuktian hidup. */
    const h = await ambil(basis, { metode: 'HEAD' });
    if (h.ok) {
      hasil.http = h.status;
      hasil.status = h.status < 400 ? 'HIDUP' : 'HTTP_GALAT';
      hasil.catatan = 'hanya HEAD berhasil';
      return hasil;
    }
    hasil.catatan = r.galat;
    return hasil;
  }
  hasil.http = r.status;

  if (entri.jenis === 'struct' || entri.jenis === 'status') {
    hasil.status = r.status < 400 ? 'HIDUP' : 'HTTP_GALAT';
    hasil.catatan = `${r.status} ${(r.tipe || '').split(';')[0]}`;
    return hasil;
  }

  /* Jenis feed: mungkin domain-nya sendiri sudah feed (mis. feeds.bbci.co.uk). */
  let f = analisaFeed(r.teks, r.tipe);
  if (f) {
    hasil.feedUrl = r.url;
    hasil.feed = f;
    hasil.status = f.item > 0 ? 'FEED_OK' : 'FEED_KOSONG';
    return hasil;
  }

  const kandidat = [...feedDariHtml(r.teks, r.url), ...JALUR_FEED.map((p) => new URL(p, basis).href)];
  for (const url of [...new Set(kandidat)].slice(0, 8)) {
    const c = await ambil(url);
    if (!c.ok || c.status >= 400) continue;
    f = analisaFeed(c.teks, c.tipe);
    if (f) {
      hasil.feedUrl = c.url;
      hasil.feed = f;
      hasil.status = f.item > 0 ? 'FEED_OK' : 'FEED_KOSONG';
      return hasil;
    }
  }

  hasil.status = r.status < 400 ? 'HIDUP_TANPA_FEED' : 'HTTP_GALAT';
  hasil.catatan = `${r.status} tanpa feed terdeteksi`;
  return hasil;
}

async function main() {
  const katalog = bacaKatalog();
  const sudah = existsSync(BERKAS_HASIL) ? JSON.parse(readFileSync(BERKAS_HASIL, 'utf8')) : { hasil: [] };
  const selesai = new Set(sudah.hasil.map((h) => `${h.domain}|${h.jenis}`));
  const antre = katalog.filter((e) => !selesai.has(`${e.domain}|${e.jenis}`));

  console.log(`katalog ${katalog.length} entri · sudah ${selesai.size} · antre ${antre.length} · konkuren ${KONKUREN}`);
  const keluar = sudah.hasil.slice();
  let i = 0;
  let jadi = 0;

  const simpan = () =>
    writeFileSync(BERKAS_HASIL, JSON.stringify({ dibuat: new Date().toISOString(), hasil: keluar }, null, 1));

  async function pekerja() {
    while (i < antre.length) {
      const e = antre[i++];
      const h = await ujiSatu(e);
      keluar.push(h);
      jadi++;
      if (jadi % 25 === 0) {
        simpan();
        console.log(`  ${jadi}/${antre.length} ...`);
      }
    }
  }

  await Promise.all(Array.from({ length: KONKUREN }, pekerja));
  simpan();

  const tally = {};
  for (const h of keluar) tally[h.status] = (tally[h.status] || 0) + 1;
  console.log('\n=== RINGKASAN ===');
  for (const [k, v] of Object.entries(tally).sort((a, b) => b[1] - a[1])) console.log(String(v).padStart(4), k);
  console.log(`\nditulis: ${BERKAS_HASIL}`);
  process.exit(0);
}

main();
