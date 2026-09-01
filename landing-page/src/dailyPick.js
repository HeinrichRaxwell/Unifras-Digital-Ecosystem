/**
 * Stockpick harian — satu hasil untuk semua user.
 * Ditulis sekali tiap pagi oleh scheduler ke data/daily-pick.json (+ history.json).
 * Server hanya membaca file; tidak pernah memicu pemindaian saat user buka halaman.
 *
 * Tingkat akses:
 *   tamu / free habis kuota -> hanya arah & persentase, entry/SL/TP ditahan
 *   member login (kuota tersisa) & pro -> angka lengkap
 */
const fs = require('fs/promises');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const PICK_FILE = path.join(DATA_DIR, 'daily-pick.json');
const HISTORY_FILE = path.join(DATA_DIR, 'signal-history.json');

const MAX_AGE_HOURS = 30;
const CACHE_TTL_MS = 60_000;

// Kuota buka signal penuh per tier.
const QUOTA = { guest: 0, free: 1, pro: Infinity };

let pickCache = { at: 0, body: null };
let historyCache = { at: 0, body: null };

function pct(from, to) {
  if (!Number.isFinite(from) || !Number.isFinite(to) || from === 0) return null;
  return Math.round(((to - from) / from) * 10000) / 100;
}

function parsePick(raw) {
  for (const k of ['symbol', 'entry', 'take_profit', 'scanned_at']) {
    if (raw[k] === undefined || raw[k] === null) throw new Error(`field "${k}" tidak ada`);
  }

  const ageH = (Date.now() - new Date(raw.scanned_at).getTime()) / 36e5;
  if (!Number.isFinite(ageH)) throw new Error('scanned_at tidak valid');
  if (ageH > MAX_AGE_HOURS) throw new Error(`kedaluwarsa (${Math.round(ageH)} jam)`);

  const entry = Number(raw.entry);
  const last = raw.last_price != null ? Number(raw.last_price) : null;

  return {
    symbol: String(raw.symbol).toUpperCase(),
    entry,
    stop_loss: raw.stop_loss != null ? Number(raw.stop_loss) : null,
    take_profit: Number(raw.take_profit),
    last_price: last,
    change_pct: last !== null ? pct(entry, last) : null,
    status: raw.status || null,
    note: raw.note || null,
    scanned_at: raw.scanned_at,
    age_hours: Math.round(ageH * 10) / 10,
  };
}

async function readPick() {
  if (pickCache.body && Date.now() - pickCache.at < CACHE_TTL_MS) return pickCache.body;

  let body;
  try {
    body = { available: true, ...parsePick(JSON.parse(await fs.readFile(PICK_FILE, 'utf8'))) };
  } catch (err) {
    body = {
      available: false,
      reason:
        err.code === 'ENOENT'
          ? 'Stockpick harian belum tersedia — pemindaian pagi belum dijalankan.'
          : err.message,
    };
  }
  pickCache = { at: Date.now(), body };
  return body;
}

/**
 * Bentuk respons sesuai hak akses. Angka entry/SL/TP tidak pernah dikirim ke
 * klien yang belum berhak — ditahan di server, bukan hanya disamarkan di CSS.
 */
function gate(pick, viewer) {
  if (!pick.available) return pick;

  const tier = viewer.tier;
  const quota = QUOTA[tier] ?? 0;
  const unlocked = quota === Infinity || viewer.used < quota;

  const shared = {
    available: true,
    change_pct: pick.change_pct,
    direction: pick.change_pct === null ? null : pick.change_pct >= 0 ? 'up' : 'down',
    status: pick.status,
    scanned_at: pick.scanned_at,
    tier,
    locked: !unlocked,
  };

  if (!unlocked) {
    return {
      ...shared,
      // Nama saham juga ditahan: kalau dikirim lalu di-blur di CSS, isinya
      // masih terbaca lewat DevTools. Klien hanya menerima panjang tickernya
      // supaya placeholder bisa dibuat sepadan.
      symbol_length: pick.symbol.length,
      quota: { limit: quota === Infinity ? null : quota, used: viewer.used },
      unlock_hint:
        tier === 'guest'
          ? 'Masuk untuk melihat nama saham, entry, stop loss, dan target.'
          : 'Kuota signal gratis Anda sudah terpakai. Tingkatkan ke Pro untuk signal harian.',
    };
  }

  return {
    ...shared,
    symbol: pick.symbol,
    entry: pick.entry,
    stop_loss: pick.stop_loss,
    take_profit: pick.take_profit,
    last_price: pick.last_price,
    note: pick.note,
    quota: { limit: quota === Infinity ? null : quota, used: viewer.used },
  };
}

async function getDailyPick(viewer = { tier: 'guest', used: 0 }) {
  return gate(await readPick(), viewer);
}

/** Riwayat signal — publik, hanya hasil yang sudah selesai. */
async function getSignalHistory(limit = 10) {
  if (historyCache.body && Date.now() - historyCache.at < CACHE_TTL_MS) {
    return { ...historyCache.body, items: historyCache.body.items.slice(0, limit) };
  }

  let body;
  try {
    const rows = JSON.parse(await fs.readFile(HISTORY_FILE, 'utf8'));
    const items = (Array.isArray(rows) ? rows : [])
      .filter((r) => r.symbol && r.scanned_at)
      .sort((a, b) => new Date(b.scanned_at) - new Date(a.scanned_at))
      .map((r) => ({
        symbol: String(r.symbol).toUpperCase(),
        scanned_at: r.scanned_at,
        status: r.status || null,
        result_pct: r.result_pct != null ? Number(r.result_pct) : null,
      }));

    const scored = items.filter((i) => i.result_pct !== null);
    const wins = scored.filter((i) => i.result_pct > 0).length;

    body = {
      available: items.length > 0,
      total: items.length,
      summary: scored.length
        ? {
            evaluated: scored.length,
            win: wins,
            loss: scored.length - wins,
            win_rate_pct: Math.round((wins / scored.length) * 1000) / 10,
            avg_pct:
              Math.round((scored.reduce((a, i) => a + i.result_pct, 0) / scored.length) * 100) / 100,
          }
        : null,
      items,
    };
  } catch (err) {
    body = {
      available: false,
      reason: err.code === 'ENOENT' ? 'Riwayat signal belum tersedia.' : err.message,
      items: [],
    };
  }

  historyCache = { at: Date.now(), body };
  return { ...body, items: body.items.slice(0, limit) };
}

module.exports = { getDailyPick, getSignalHistory, PICK_FILE, HISTORY_FILE, QUOTA };
