/* Klien HTTP bersama untuk semua pengambilan data dari luar.

   Alasan keberadaannya: resolver DNS bawaan Windows di mesin ini gagal
   intermiten. `dns.lookup('apps.bea.gov')` mengembalikan EAI_AGAIN lalu
   ENOTFOUND berulang kali, padahal kueri yang sama ke 8.8.8.8 langsung
   menjawab normal:

     dns.lookup            apps.bea.gov  -> EAI_AGAIN, ENOTFOUND, ENOTFOUND
     Resolver(8.8.8.8)     apps.bea.gov  -> 150.171.110.102

   Karena `fetch` global memakai `dns.lookup`, kegagalan resolver terlihat
   seperti "sumber mati" padahal sumbernya sehat. Di sini resolusi nama
   dilakukan sendiri lewat DNS publik, hasilnya di-cache, lalu diserahkan ke
   undici sebagai `connect.lookup`. Hostname tetap dikirim apa adanya sehingga
   SNI dan sertifikat TLS tetap divalidasi normal. */

const dns = require('node:dns');
const { Agent, fetch: undiciFetch } = require('undici');

const RESOLVER = new dns.promises.Resolver();
RESOLVER.setServers(['8.8.8.8', '1.1.1.1', '9.9.9.9']);

const TTL_MS = 5 * 60 * 1000;
const cache = new Map();

async function resolusi(host) {
  const hit = cache.get(host);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.alamat;

  let galat;
  for (let coba = 0; coba < 2; coba += 1) {
    try {
      const a4 = await RESOLVER.resolve4(host);
      if (a4.length) {
        const alamat = a4.map((address) => ({ address, family: 4 }));
        cache.set(host, { at: Date.now(), alamat });
        return alamat;
      }
    } catch (e) {
      galat = e;
    }
    try {
      const a6 = await RESOLVER.resolve6(host);
      if (a6.length) {
        const alamat = a6.map((address) => ({ address, family: 6 }));
        cache.set(host, { at: Date.now(), alamat });
        return alamat;
      }
    } catch (e) {
      galat = e;
    }
  }
  throw galat || new Error(`DNS gagal untuk ${host}`);
}

/* Tanda tangan lookup yang diminta net.connect: (host, opsi, callback). */
function lookup(host, opsi, cb) {
  resolusi(host).then(
    (alamat) => {
      if (opsi && opsi.all) return cb(null, alamat);
      cb(null, alamat[0].address, alamat[0].family);
    },
    (e) => cb(e),
  );
}

const agen = new Agent({
  connect: { lookup, timeout: 15_000 },
  headersTimeout: 20_000,
  bodyTimeout: 25_000,
});

const UA = 'UnifrasBot/1.0 (+https://unifras.com)';
const tidur = (ms) => new Promise((r) => setTimeout(r, ms));
const TRANSIEN = /EAI_AGAIN|ENOTFOUND|ECONNRESET|ETIMEDOUT|UND_ERR|fetch failed|terminated|aborted/i;

/* Ambil satu URL sebagai teks. `coba` percobaan untuk galat transien saja;
   HTTP 4xx/5xx dilaporkan langsung tanpa diulang. */
async function ambilTeks(url, { metode = 'GET', headers = {}, body, coba = 3, timeoutMs = 20_000, batasBytes = 524_288 } = {}) {
  let galat;
  for (let i = 0; i < coba; i += 1) {
    const ac = new AbortController();
    const jam = setTimeout(() => ac.abort(), timeoutMs);
    try {
      const r = await undiciFetch(url, {
        method: metode,
        body,
        signal: ac.signal,
        dispatcher: agen,
        headers: { 'user-agent': UA, accept: '*/*', ...headers },
      });
      const teks = (await r.text()).slice(0, batasBytes);
      if (!r.ok) throw Object.assign(new Error(`HTTP ${r.status}`), { status: r.status, permanen: true });
      return teks;
    } catch (e) {
      galat = e;
      if (e.permanen) break;
      const pesan = `${e.message} ${e.cause?.code || ''}`;
      if (!TRANSIEN.test(pesan) && e.name !== 'AbortError') break;
      if (i < coba - 1) await tidur(1200 * (i + 1));
    } finally {
      clearTimeout(jam);
    }
  }
  throw galat;
}

async function ambilJson(url, opsi = {}) {
  const teks = await ambilTeks(url, {
    ...opsi,
    headers: { accept: 'application/json', ...(opsi.headers || {}) },
  });
  return JSON.parse(teks);
}

module.exports = { ambilTeks, ambilJson, agen, resolusi };
