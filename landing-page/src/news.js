/* Agregator berita pasar dari katalog sumber terverifikasi.

   Sumber TIDAK ditulis tangan di sini. Ia dibaca dari
   public/data/sumber-map.json, yang hanya berisi entri dengan feed yang sudah
   terbukti terparse saat `npm run katalog`. Jadi kalau sebuah domain mati, ia
   tidak pernah masuk daftar dan tidak perlu di-hardcode pengecualiannya.

   Feed diambil di sisi server karena CSP halaman (`connect-src`) melarang
   peramban menembak domain luar. Pengambilannya lewat src/http.js (resolver
   DNS publik) karena resolver Windows di mesin ini gagal intermiten. */

const fs = require('node:fs');
const path = require('node:path');
const { ambilTeks } = require('./http');

const BERKAS = path.join(__dirname, '..', 'public', 'data', 'sumber-map.json');
const TTL_MS = 5 * 60 * 1000;
const MAKS_SUMBER = 12;
const MAKS_ITEM = 30;

/* Katalog memberi label kategori per sumber, tapi labelnya soal ASAL data, bukan
   topik: Bloomberg, CNBC, dan OilPrice semuanya masuk "News & OSINT", sementara
   kategori "Finance & Economics" isinya API data terstruktur (Alpha Vantage,
   FRED, BIS) yang memang tidak punya RSS — 0 dari 30 entri berkategori itu punya
   feed, sudah diverifikasi. Jadi pemilihan di sini pakai daftar outlet pasar
   yang eksplisit, semuanya nama yang benar-benar ada di katalog dan feed-nya
   sudah lolos uji. */
const OUTLET_PASAR = [
  'seekingalpha.com',
  'oilprice.com',
  'financialpost.com',
  'www.mining-technology.com',
  'gcaptain.com',
  'www.goldseek.com',
  'www.silverseek.com',
  'semianalysis.com',
  'thedefiant.io',
  'decrypt.co',
  'cointelegraph.com',
  'www.theblock.co',
  'bitcoinmagazine.com',
  'unchainedcrypto.com',
  'www.coindesk.com',
  'cnbc.com',
  'www.cnbc.com',
  'marketwatch.com',
  'bloomberg.com',
  'www.ft.com',
  'spglobal.com',
  'www.rigzone.com',
  'www.mining.com',
  'miningweekly.com',
];

const cache = { at: 0, body: null };

function daftarSumber() {
  if (!fs.existsSync(BERKAS)) return [];
  const j = JSON.parse(fs.readFileSync(BERKAS, 'utf8'));
  const berfeed = (j.sumber || []).filter((s) => s.feed && s.feed.url);
  const urutan = new Map(OUTLET_PASAR.map((d, i) => [d, i]));

  return berfeed
    .filter((s) => urutan.has(s.domain))
    .sort((a, b) => urutan.get(a.domain) - urutan.get(b.domain))
    .slice(0, MAKS_SUMBER);
}

const ambil = (url) =>
  ambilTeks(url, {
    coba: 2,
    timeoutMs: 15_000,
    headers: { accept: 'application/rss+xml, application/xml, text/xml, */*' },
  });

const bersih = (s) =>
  s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

function parse(xml, batas = 8) {
  const blok = xml.match(/<(item|entry)[\s>][\s\S]*?<\/\1>/g) || [];
  const tag = (s, t) => {
    const m = s.match(new RegExp(`<${t}(?:\\s[^>]*)?>([\\s\\S]*?)</${t}>`, 'i'));
    return m ? bersih(m[1]) : '';
  };

  const keluar = [];
  for (const b of blok.slice(0, batas)) {
    const judul = tag(b, 'title');
    if (!judul) continue;
    const mentah = tag(b, 'pubDate') || tag(b, 'dc:date') || tag(b, 'updated') || tag(b, 'published');
    const t = mentah ? new Date(mentah) : null;
    let tautan = tag(b, 'link');
    if (!tautan) {
      const m = b.match(/<link[^>]*href="([^"]+)"/i);
      tautan = m ? m[1] : '';
    }
    keluar.push({
      judul: judul.slice(0, 180),
      tautan,
      waktu: t && !Number.isNaN(t.getTime()) ? t.toISOString() : null,
    });
  }
  return keluar;
}

async function bangun() {
  const sumber = daftarSumber();
  if (!sumber.length) {
    return {
      tersedia: false,
      alasan: 'katalog sumber belum dibangun: jalankan npm run katalog',
    };
  }

  const gagal = [];
  const item = [];

  const hasil = await Promise.all(
    sumber.map(async (s) => {
      try {
        const xml = await ambil(s.feed.url);
        const isi = parse(xml);
        if (!isi.length) throw new Error('feed kosong');
        return { s, isi };
      } catch (e) {
        gagal.push({ nama: s.nama, domain: s.domain, alasan: String(e.message).slice(0, 60) });
        return null;
      }
    }),
  );

  for (const h of hasil) {
    if (!h) continue;
    for (const it of h.isi) {
      item.push({
        ...it,
        sumber: h.s.nama,
        domain: h.s.domain,
        kategori: h.s.kategori,
        origin: h.s.origin,
      });
    }
  }

  /* Judul identik dari dua sumber (mis. syndication kantor berita) dibuang. */
  const terlihat = new Set();
  const unik = [];
  for (const it of item.sort((a, b) => String(b.waktu || '').localeCompare(String(a.waktu || '')))) {
    const kunci = it.judul.toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 60);
    if (terlihat.has(kunci)) continue;
    terlihat.add(kunci);
    unik.push(it);
  }

  return {
    tersedia: unik.length > 0,
    diambil: new Date().toISOString(),
    ringkas: {
      sumberTotal: sumber.length,
      sumberHidup: sumber.length - gagal.length,
      item: unik.length,
    },
    item: unik.slice(0, MAKS_ITEM),
    sumberGagal: gagal,
  };
}

async function getNews() {
  if (cache.body && Date.now() - cache.at < TTL_MS) return cache.body;
  const body = await bangun();
  if (body.tersedia) cache.at = Date.now();
  cache.body = body;
  return body;
}

module.exports = { getNews };
