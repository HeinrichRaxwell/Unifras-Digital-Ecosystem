/**
 * IHSG + USD/IDR dari Yahoo Finance chart API (^JKSE, USDIDR=X), tanpa API key.
 * Gagal = available:false. Jangan pernah isi angka cadangan.
 *
 * Pengambilan lewat src/http.js: resolver DNS Windows di mesin ini gagal
 * intermiten (EAI_AGAIN lalu ENOTFOUND berulang) padahal host-nya sehat, jadi
 * resolusi nama dilakukan sendiri ke DNS publik.
 */
const { ambilJson } = require('./http');

const YAHOO = 'https://query1.finance.yahoo.com/v8/finance/chart';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)';

async function fetchQuote(symbol) {
  const url = `${YAHOO}/${encodeURIComponent(symbol)}?interval=1d&range=5d`;
  const meta = (
    await ambilJson(url, { timeoutMs: 12_000, coba: 3, headers: { 'user-agent': UA } })
  )?.chart?.result?.[0]?.meta;

  const price = meta?.regularMarketPrice;
  const prev = meta?.chartPreviousClose ?? meta?.previousClose;
  if (typeof price !== 'number') throw new Error('harga tidak ada di respons');

  const change = typeof prev === 'number' ? price - prev : null;

  return {
    symbol,
    price,
    previous_close: typeof prev === 'number' ? prev : null,
    change,
    change_pct: change !== null && prev ? (change / prev) * 100 : null,
    currency: meta?.currency ?? null,
    market_time: meta?.regularMarketTime
      ? new Date(meta.regularMarketTime * 1000).toISOString()
      : null,
    source: 'Yahoo Finance',
  };
}

/**
 * Snapshot terakhir yang berhasil, per simbol. Dipakai kalau permintaan baru
 * gagal supaya panel tidak berkedip jadi "—". Bukan angka karangan: nilai dan
 * `market_time`-nya asli, dan `stale:true` menandai datanya bukan tarikan baru.
 */
const lastGood = {};

/** Ambil paralel; satu gagal tidak menjatuhkan yang lain. */
async function getMarketSnapshot() {
  const [ihsg, usdidr] = await Promise.allSettled([
    fetchQuote('^JKSE'),
    fetchQuote('USDIDR=X'),
  ]);

  const pick = (settled, key, label) => {
    if (settled.status === 'fulfilled') {
      lastGood[key] = settled.value;
      return { available: true, label, stale: false, ...settled.value };
    }
    const reason = settled.reason?.message || 'gagal';
    if (lastGood[key]) {
      return { available: true, label, stale: true, reason, ...lastGood[key] };
    }
    return { available: false, label, reason };
  };

  return {
    fetched_at: new Date().toISOString(),
    ihsg: pick(ihsg, 'ihsg', 'IHSG'),
    usdidr: pick(usdidr, 'usdidr', 'USD/IDR'),
  };
}

module.exports = { getMarketSnapshot };
