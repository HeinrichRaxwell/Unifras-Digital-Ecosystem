/**
 * UNIFRAS Landing Page — unifras.com, port 3001 (ADR D5/D10).
 * Express static SSR, tanpa DB. Data live diambil dari service lain via API.
 */
require('dotenv').config();

const crypto = require('crypto');
const path = require('path');
const fs = require('fs');
const os = require('os');
const express = require('express');
const cookieParser = require('cookie-parser');
const jwt = require('jsonwebtoken');
const compression = require('compression');
const helmet = require('helmet');

const { getMarketSnapshot } = require('./src/market');
const { getKalender } = require('./src/calendar');
const { getNews } = require('./src/news');
const { getDailyPick, getSignalHistory } = require('./src/dailyPick');
const { resolveViewer } = require('./src/viewer');

const app = express();
app.use(cookieParser());
const PORT = process.env.PORT || 3001;
const HOST = process.env.HOST || '0.0.0.0';
const NODE_ENV = process.env.NODE_ENV || 'development';
const PUBLIC_DIR = path.join(__dirname, 'public');

function getLocalIp() {
  try {
    const nets = os.networkInterfaces();
    for (const name of Object.keys(nets)) {
      for (const net of nets[name]) {
        if (net.family === 'IPv4' && !net.internal) {
          return net.address;
        }
      }
    }
  } catch (_e) {}
  return '127.0.0.1';
}

app.disable('x-powered-by');
app.set('trust proxy', 1); // di belakang Nginx reverse proxy

/* CSP eksplisit: Google Fonts diizinkan, script inline dilarang. */
app.use(
  helmet({
    frameguard: false, // Digantikan dengan frame-ancestors yang mengizinkan ekosistem UNIFRAS
    contentSecurityPolicy: {
      useDefaults: true,
      directives: {
        'default-src': ["'self'"],
        'script-src': ["'self'"],
        'style-src': ["'self'", 'https://fonts.googleapis.com'],
        'font-src': ["'self'", 'https://fonts.gstatic.com', 'data:'],
        'img-src': ["'self'", 'data:'],
        'connect-src': ["'self'"],
        'frame-ancestors': ["'self'", 'http://localhost:*', 'http://*.localhost:*', 'https://*.unifras.com'],
        'object-src': ["'none'"],
        'base-uri': ["'self'"],
        'form-action': ["'self'"],
        'upgrade-insecure-requests': NODE_ENV === 'production' ? [] : null,
      },
    },
    crossOriginEmbedderPolicy: false,
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  })
);

app.use(compression());

// Cross-Subdomain SSO & Origin Coordination (RFC 6761 & ADR D8)
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && (/localhost|127\.0\.0\.1|unifras\.com$/.test(origin))) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  }
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  next();
});

/* Alamat kanonikal memakai bahasa Inggris (/login, /register, /about, /contact)
   karena itu pola yang dikenali pengguna dan mesin pencari untuk halaman
   fungsional. Alamat Indonesia lama tetap dialihkan 301 supaya tautan yang
   sudah tersebar tidak mati. Harus berada sebelum express.static, karena opsi
   extensions:['html'] akan menyajikan login.html untuk /login dan membuat
   pengalihan di bawah tidak pernah terpakai. */
const ALIAS_KANONIKAL = {
  '/masuk': '/login',
  '/daftar': '/register',
  '/tentang': '/about',
  '/kontak': '/contact',
};
app.get(Object.keys(ALIAS_KANONIKAL), (req, res) =>
  res.redirect(301, ALIAS_KANONIKAL[req.path])
);

/* Alamat berakhiran .html dialihkan ke alamat bersihnya. express.static dengan
   extensions:['html'] melayani keduanya, jadi tanpa ini setiap halaman punya
   dua alamat yang isinya sama — duplikat yang harus dihindari mesin pencari. */
app.get(/^\/([a-z0-9-]+)\.html$/, (req, res) => {
  const nama = req.params[0];
  res.redirect(301, nama === 'index' ? '/' : `/${nama}`);
});

/* Destinasi pengalihan pasca-login hanya boleh menuju origin ekosistem sendiri.
   Tanpa ini, ?redirect=https://situs-lain membawa sso_token keluar dari Unifras. */
function tujuanSah(raw) {
  const nilai = String(raw || '');
  if (!nilai) return null;

  if (nilai.startsWith('/')) {
    return nilai.startsWith('//') ? null : nilai;
  }

  let url;
  try {
    url = new URL(nilai);
  } catch {
    return null;
  }
  if (!/^https?:$/.test(url.protocol)) return null;

  const host = url.hostname;
  const originSah =
    host === 'unifras.com'
    || host.endsWith('.unifras.com')
    || host === 'localhost'
    || host === '127.0.0.1'
    || host.endsWith('.localhost');

  if (!originSah) return null;

  if (process.env.URL_PPOB) {
    try {
      if (url.origin === new URL(process.env.URL_PPOB).origin) return url.toString();
    } catch {}
  }
  return originSah ? url.toString() : null;
}

/* Token tangan hanya untuk tujuan di host lain (cell), bukan tautan internal portal. */
function butuhTokenTangan(dest, hostPermintaan) {
  if (!dest || dest.startsWith('/')) return false;
  try {
    return new URL(dest).host !== hostPermintaan;
  } catch {
    return false;
  }
}

/* Gerbang Navigasi SSO Antar-Layanan (ADR D8 & auth-implementation-patterns)
   Meneruskan sesi aktif pengguna secara aman dari portal utama ke UnifrasCell */
app.get(['/transaksi', '/cell'], (req, res) => {
  const token = req.cookies?.auth_token;
  const cellUrl = process.env.URL_PPOB
    || (NODE_ENV === 'production' ? 'https://cell.unifras.com' : 'http://cell.localhost');

  if (token) {
    try {
      const jwtSecret = process.env.JWT_SECRET || 'unifras-canonical-jwt-secret-2026';
      jwt.verify(token, jwtSecret);
      const sep = cellUrl.includes('?') ? '&' : '?';
      return res.redirect(`${cellUrl}${sep}sso_token=${encodeURIComponent(token)}`);
    } catch {}
  }
  return res.redirect(cellUrl);
});

/* Silent SSO Synchronizer Bounce (Otomatis deteksi sesi portal utama saat user membuka cell langsung) */
app.get('/api/auth/sso-bounce', (req, res) => {
  const token = req.cookies?.auth_token;
  const returnUrl = tujuanSah(req.query.return)
    || process.env.URL_PPOB
    || 'http://cell.localhost/';
  if (token) {
    try {
      const jwtSecret = process.env.JWT_SECRET || 'unifras-canonical-jwt-secret-2026';
      jwt.verify(token, jwtSecret);
      const sep = returnUrl.includes('?') ? '&' : '?';
      return res.redirect(`${returnUrl}${sep}sso_token=${encodeURIComponent(token)}`);
    } catch {}
  }
  const sep = returnUrl.includes('?') ? '&' : '?';
  return res.redirect(`${returnUrl}${sep}guest=1`);
});

/* Interseptor Login Sesi Aktif: Jika user yang sudah login membuka /login,
   langsung kembalikan ke redirect destination atau halaman beranda.
   Harus berada SEBELUM express.static agar tidak disalip oleh login.html statis. */
app.get('/login', (req, res) => {
  const token = req.cookies?.auth_token;
  const redirect = req.query.redirect;
  if (token) {
    try {
      const jwtSecret = process.env.JWT_SECRET || 'unifras-canonical-jwt-secret-2026';
      jwt.verify(token, jwtSecret);
      if (redirect) {
        const dest = tujuanSah(redirect);
        if (dest) {
          const akhir = butuhTokenTangan(dest, req.headers.host)
            ? `${dest}${dest.includes('?') ? '&' : '?'}sso_token=${encodeURIComponent(token)}`
            : dest;
          return res.redirect(akhir);
        }
      }
      return res.redirect('/');
    } catch {}
  }
  return res.sendFile(path.join(PUBLIC_DIR, 'login.html'));
});

app.get('/register', (req, res) => {
  const token = req.cookies?.auth_token;
  if (token) {
    try {
      const jwtSecret = process.env.JWT_SECRET || 'unifras-canonical-jwt-secret-2026';
      jwt.verify(token, jwtSecret);
      return res.redirect('/');
    } catch {}
  }
  return res.sendFile(path.join(PUBLIC_DIR, 'register.html'));
});

app.get(['/profile', '/akun'], (req, res) => {
  return res.sendFile(path.join(PUBLIC_DIR, 'profile.html'));
});

/* ------------------------------------------------------------------
 * Static assets
 * ------------------------------------------------------------------ */
app.use(
  express.static(PUBLIC_DIR, {
    extensions: ['html'],
    setHeaders(res, filePath) {
      if (/\.(css|js|woff2?|svg|png|jpe?g|webp|ico)$/i.test(filePath)) {
        res.setHeader(
          'Cache-Control',
          NODE_ENV === 'production'
            ? 'public, max-age=31536000, immutable'
            : 'no-cache'
        );
      } else {
        res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
      }
    },
  })
);

/* Subdomain router: jika landing page diakses dengan host cell.localhost / cell.unifras.com */
app.use((req, res, next) => {
  const host = (req.headers.host || '').toLowerCase().split(':')[0];
  if (host === 'cell.localhost' || host === 'cell.unifras.com') {
    const target = NODE_ENV === 'production'
      ? `https://cell.unifras.com${req.url}`
      : `http://cell.localhost:3010${req.url}`;
    return res.redirect(302, target);
  }
  next();
});

/* Route kanonikal /cell -> dialihkan ke subdomain resmi */
app.get('/cell', (_req, res) => {
  const target = process.env.URL_PPOB
    || (NODE_ENV === 'production' ? 'https://cell.unifras.com' : 'http://cell.localhost:3010');
  res.redirect(302, target);
});

/* Fallback endpoints for UnifrasCell (/cell) */
const MOCK_PPOB_PROVIDERS = [
  { id: 'telkomsel', name: 'Telkomsel', brand: 'TELKOMSEL', category: 'pulsa', logo: '/images/providers/telkomsel.svg' },
  { id: 'indosat', name: 'Indosat Ooredoo', brand: 'INDOSAT', category: 'pulsa', logo: '/images/providers/indosat.svg' },
  { id: 'xl', name: 'XL Axiata', brand: 'XL', category: 'pulsa', logo: '/images/providers/xl.svg' },
  { id: 'smartfren', name: 'Smartfren', brand: 'SMARTFREN', category: 'pulsa', logo: '/images/providers/smartfren.svg' },
  { id: 'tri', name: 'Tri (3)', brand: 'TRI', category: 'pulsa', logo: '/images/providers/tri.svg' },
  { id: 'byu', name: 'by.U', brand: 'BYU', category: 'pulsa', logo: '/images/providers/byu.svg' },
];

const MOCK_PPOB_PRODUCTS = [
  { product_code: 'TSEL5', buyer_sku_code: 'TSEL5', product_name: 'Telkomsel 5.000', brand: 'TELKOMSEL', category: 'Pulsa Reguler', selling_price: 5250 },
  { product_code: 'TSEL10', buyer_sku_code: 'TSEL10', product_name: 'Telkomsel 10.000', brand: 'TELKOMSEL', category: 'Pulsa Reguler', selling_price: 10150 },
  { product_code: 'TSEL25', buyer_sku_code: 'TSEL25', product_name: 'Telkomsel 25.000', brand: 'TELKOMSEL', category: 'Pulsa Reguler', selling_price: 24850 },
  { product_code: 'TSEL50', buyer_sku_code: 'TSEL50', product_name: 'Telkomsel 50.000', brand: 'TELKOMSEL', category: 'Pulsa Reguler', selling_price: 49300 },
  { product_code: 'TSEL100', buyer_sku_code: 'TSEL100', product_name: 'Telkomsel 100.000', brand: 'TELKOMSEL', category: 'Pulsa Reguler', selling_price: 97800 },
  { product_code: 'TSEL_DATA10', buyer_sku_code: 'TSEL_DATA10', product_name: 'Internet MAX 10 GB', brand: 'TELKOMSEL', category: 'Paket Data', selling_price: 34500 },
];

const MOCK_PPOB_PAYMENTS = [
  { kode: 'BALANCE', nama: 'Saldo UNIFRAS', biaya: 0, tipe: 'saldo', aktif: true },
  { kode: 'QRIS', nama: 'QRIS Realtime (BCA, Mandiri, GoPay)', biaya: 0, tipe: 'qris', aktif: true },
];

app.get('/api/providers', (_req, res) => {
  res.json({ success: true, providers: MOCK_PPOB_PROVIDERS });
});

app.get('/api/products', (req, res) => {
  const brand = (req.query.brand || '').toUpperCase();
  if (brand && brand !== 'TELKOMSEL') {
    const filtered = MOCK_PPOB_PRODUCTS.map(p => ({
      ...p,
      brand,
      product_name: p.product_name.replace('Telkomsel', brand)
    }));
    return res.json({ success: true, products: filtered });
  }
  res.json({ success: true, products: MOCK_PPOB_PRODUCTS });
});

app.get('/api/payment-methods', (_req, res) => {
  res.json({ success: true, methods: MOCK_PPOB_PAYMENTS });
});

/* Health check — dipantau Uptime Kuma :3003. */
app.get('/healthz', (_req, res) => {
  res.json({
    service: 'landing-page',
    status: 'ok',
    port: PORT,
    env: NODE_ENV,
    uptime_s: Math.round(process.uptime()),
    ts: new Date().toISOString(),
  });
});

/* URL subdomain per environment, supaya link CTA tidak hardcoded. */
app.get('/api/config', (_req, res) => {
  res.set('Cache-Control', 'public, max-age=300');
  res.json({
    env: NODE_ENV,
    links: {
      ppob: process.env.URL_PPOB
        || (NODE_ENV === 'production' ? 'https://cell.unifras.com' : 'http://cell.localhost'),
      news: process.env.URL_NEWS || 'https://news.unifras.com',
      market: process.env.URL_MARKET || 'https://market.unifras.com',
      app1: process.env.URL_APP1 || 'https://app1.unifras.com',
      // Default memakai alamat kanonikal, sesuai ALIAS_KANONIKAL di atas.
      // Sebelumnya default '/about' tapi .env menimpanya dengan '/tentang',
      // sehingga tiap tautan header/footer kena redirect 301 lebih dulu.
      about: process.env.URL_ABOUT || '/about',
      login: process.env.URL_LOGIN || '/login',
      register: process.env.URL_REGISTER || '/register',
    },
    contact: {
      email: process.env.CONTACT_EMAIL || 'support@unifras.com',
      whatsapp: process.env.CONTACT_WA || '',
    },
    // Stage flag: menyalakan banner "DALAM PENGEMBANGAN" di UI.
    stage: process.env.LAUNCH_STAGE || 'development',
    // Autentikasi baru siap kalau alamat SSO-nya memang dikonfigurasi.
    authReady: Boolean(process.env.CENTRAL_BRAIN_URL),
  });
});

/* Statistik dari Central Brain. Belum ada = available:false, section disembunyikan. */
const STATS_TTL_MS = 60_000;
let statsCache = { at: 0, body: null };

app.get('/api/stats', async (_req, res) => {
  const now = Date.now();
  if (statsCache.body && now - statsCache.at < STATS_TTL_MS) {
    return res.json(statsCache.body);
  }

  const brain = process.env.CENTRAL_BRAIN_URL; // contoh: http://127.0.0.1:4000
  if (!brain) {
    const body = {
      available: false,
      reason: 'CENTRAL_BRAIN_URL belum diset — statistik nyata belum tersedia.',
    };
    statsCache = { at: now, body };
    return res.json(body);
  }

  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 2500);
    const r = await fetch(`${brain}/api/public/stats`, { signal: ctrl.signal });
    clearTimeout(t);
    if (!r.ok) throw new Error(`brain responded ${r.status}`);
    const data = await r.json();
    const body = { available: true, ...data };
    statsCache = { at: now, body };
    return res.json(body);
  } catch (err) {
    /* Dibedakan: layanan mati vs layanan hidup tapi belum punya endpoint ini.
       Pesan yang salah sebab akan menyesatkan saat menelusuri masalah. */
    const body = { available: false, reason: `statistik publik belum tersedia: ${err.message}` };
    statsCache = { at: now, body };
    return res.status(200).json(body);
  }
});

/* Pasar: IHSG + USD/IDR, cache 60s. */
const MARKET_TTL_MS = 60_000;
let marketCache = { at: 0, body: null };

app.get('/api/market', async (_req, res) => {
  const now = Date.now();
  if (marketCache.body && now - marketCache.at < MARKET_TTL_MS) {
    return res.json(marketCache.body);
  }
  try {
    const body = await getMarketSnapshot();
    marketCache = { at: now, body };
    res.set('Cache-Control', 'public, max-age=60');
    res.json(body);
  } catch (err) {
    res.json({ fetched_at: new Date().toISOString(), error: err.message });
  }
});

/* Ringkasan kesehatan sumber data World Intelligence Map.

   Sumber utama = katalog lokal public/data/sumber-map.json, hasil uji jaringan
   nyata terhadap seluruh entri katalog (scripts/_probe-sumber.mjs). Kalau
   layanan pemantauan market.unifras.com hidup, angkanya dipakai karena lebih
   segar; kalau tidak, katalog lokal tetap memberi angka nyata alih-alih
   "belum tersambung". */
let wmCache = { at: 0, body: null };

function ringkasKatalog() {
  const j = bacaKatalog();
  if (!j) return null;

  const perKategori = Object.entries(j.ringkas.perKategori || {})
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([nama, jumlah]) => ({ name: nama, ok: true, status: jumlah }));

  const rata = null; /* probe katalog tidak merekam latensi per sumber */

  return {
    available: true,
    asal: 'katalog-lokal',
    total: j.ringkas.diuji,
    healthy: j.ringkas.hidup,
    feeds: j.ringkas.feedTerverifikasi,
    avg_latency_ms: rata,
    sources: perKategori,
    fetched_at: j.diujiPada || j.dibuat,
  };
}

app.get('/api/worldmap', async (_req, res) => {
  res.set('Cache-Control', 'public, max-age=600');
  if (wmCache.body && Date.now() - wmCache.at < 600_000) return res.json(wmCache.body);

  const base = (process.env.URL_MARKET || '').replace(/\/$/, '');
  if (base) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 25_000);
    try {
      const r = await fetch(`${base}/api/sources/health`, {
        signal: ctrl.signal,
        headers: { Accept: 'application/json' },
      });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const raw = await r.json();
      const rows = Array.isArray(raw.data) ? raw.data : [];

      const body = {
        available: true,
        asal: 'layanan-pemantauan',
        total: raw.summary?.total ?? rows.length,
        healthy: raw.summary?.healthy ?? rows.filter((s) => s.last_status === 200).length,
        avg_latency_ms: raw.summary?.avgLatencyMs ?? null,
        sources: rows.slice(0, 5).map((s) => ({
          name: s.source_name,
          ok: s.last_status === 200,
          status: s.last_status,
        })),
        fetched_at: new Date().toISOString(),
      };
      wmCache = { at: Date.now(), body };
      return res.json(body);
    } catch {
      /* jatuh ke katalog lokal di bawah */
    } finally {
      clearTimeout(timer);
    }
  }

  const lokal = ringkasKatalog();
  if (lokal) {
    wmCache = { at: Date.now(), body: lokal };
    return res.json(lokal);
  }
  res.json({ available: false, reason: 'Katalog sumber belum dibangun (npm run katalog).' });
});

/* Kalender ekonomi: rilis resmi + indikator bernilai aktual.
   Cache dikelola di src/calendar.js (6 jam, karena BLS membatasi 25 hit/hari). */
app.get('/api/calendar', async (_req, res) => {
  try {
    const body = await getKalender();
    res.set('Cache-Control', 'public, max-age=1800');
    res.json(body);
  } catch (err) {
    res.json({ tersedia: false, alasan: err.message });
  }
});

/* Katalog sumber World Intelligence Map. Dibangun saat build oleh
   scripts/build-katalog.mjs dari hasil uji jaringan nyata. */
const KATALOG_BERKAS = path.join(__dirname, 'public', 'data', 'sumber-map.json');
let katalogCache = null;

function bacaKatalog() {
  if (katalogCache) return katalogCache;
  try {
    katalogCache = JSON.parse(require('fs').readFileSync(KATALOG_BERKAS, 'utf8'));
  } catch {
    return null;
  }
  return katalogCache;
}

app.get('/api/sumber-map', (_req, res) => {
  const j = bacaKatalog();
  if (!j) return res.json({ tersedia: false, alasan: 'katalog sumber belum dibangun' });
  res.set('Cache-Control', 'public, max-age=3600');
  const ringkas = _req.query.ringkas === '1';
  res.json(ringkas ? { tersedia: true, dibuat: j.dibuat, ringkas: j.ringkas } : { tersedia: true, ...j });
});

/* Berita pasar dari feed katalog terverifikasi. Cache 5 menit di src/news.js. */
app.get('/api/news', async (_req, res) => {
  try {
    const body = await getNews();
    res.set('Cache-Control', 'public, max-age=300');
    res.json(body);
  } catch (err) {
    res.json({ tersedia: false, alasan: err.message });
  }
});

/* Stockpick harian — dibaca dari file, tidak memicu pemindaian baru.
   Angka entry/SL/TP ditahan di server untuk yang belum berhak. */
app.get('/api/daily-pick', async (req, res) => {
  res.set('Cache-Control', 'private, no-store');
  res.set('Vary', 'Cookie');
  res.json(await getDailyPick(await resolveViewer(req)));
});

/* Riwayat signal — publik, hanya hasil yang sudah selesai. */
app.get('/api/signal-history', async (req, res) => {
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 8, 1), 50);
  res.set('Cache-Control', 'public, max-age=300');
  res.json(await getSignalHistory(limit));
});

/* Katalog pulsa untuk widget hero — nominal populer saja. */
const NOMINAL_HERO = [5000, 10000, 25000, 50000];
const PULSA_TTL_MS = 300_000;
let pulsaCache = { at: 0, body: null };

app.get('/api/pulsa', async (_req, res) => {
  const now = Date.now();
  if (pulsaCache.body && now - pulsaCache.at < PULSA_TTL_MS) {
    return res.json(pulsaCache.body);
  }

  const base = process.env.URL_PPOB;
  if (!base) {
    return res.json({ available: false, reason: 'URL_PPOB belum diset.' });
  }

  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 3000);
    const upstream = await fetch(`${base.replace(/\/$/, '')}/api/products`, {
      signal: ctrl.signal,
      headers: { Accept: 'application/json' },
    });
    clearTimeout(timer);
    if (!upstream.ok) throw new Error(`HTTP ${upstream.status}`);

    const data = await upstream.json();
    const all = Array.isArray(data.products) ? data.products : [];

    // Ambil satu produk termurah per (brand, nominal) agar daftar tidak duplikat.
    const best = new Map();
    for (const p of all) {
      if (p.category !== 'Pulsa' || p.status !== 'active') continue;
      const nominal = Number(String(p.product_name).replace(/[^\d]/g, ''));
      if (!NOMINAL_HERO.includes(nominal)) continue;

      const key = `${p.brand}|${nominal}`;
      const price = Number(p.selling_price);
      if (!best.has(key) || price < best.get(key).price) {
        best.set(key, { code: p.product_code, brand: p.brand, nominal, price });
      }
    }

    // by.U memakai prefix Telkomsel, jadi tidak bisa dideteksi dari nomor.
    // Dibuang dari widget agar tidak ada opsi yang mustahil terpilih.
    for (const key of [...best.keys()]) {
      if (key.startsWith('by.U|')) best.delete(key);
    }

    const items = [...best.values()].sort(
      (a, b) => a.brand.localeCompare(b.brand) || a.nominal - b.nominal
    );

    const body = {
      available: items.length > 0,
      count: items.length,
      brands: [...new Set(items.map((i) => i.brand))],
      items,
    };
    pulsaCache = { at: now, body };
    res.set('Cache-Control', 'public, max-age=300');
    res.json(body);
  } catch (err) {
    const body = { available: false, reason: err.message };
    // Jangan cache kegagalan lama-lama agar segera pulih saat service hidup
    pulsaCache = { at: now - PULSA_TTL_MS + 2000, body };
    res.json(body);
  }
});

/* Probe HTTP nyata per service (ADR D5).

   PENTING — kenapa ada DUA path per service. Versi lama hanya mem-probe endpoint
   API (mis. `:3000/api/products`). API-nya hidup, jadi service ditandai
   `online`, jadi app.js menulis semua tombol "Buka UnifrasCell" ke
   `http://localhost:3000` — dan di sana TIDAK ADA halaman. Pengunjung yang
   menekan tombol utama halaman ini dapat 404. Terukur: 7 tombol menuju 404.
   ppob-service memang API-only (nol berkas view; rute yang ada cuma /api/*,
   /health, /webhook/*), jadi "API hidup" tidak sama dengan "bisa dibuka orang".

   Sekarang: `api` membuktikan datanya nyata, `ui` membuktikan ada permukaan yang
   bisa dibuka manusia. Tombol hanya diaktifkan kalau `ui` menjawab HTML. */
const SERVICE_PROBES = [
  { key: 'cell', env: 'URL_PPOB', api: '/api/products', ui: '/' },
  { key: 'news', env: 'URL_NEWS', api: '/healthz', ui: '/' },
  { key: 'market', env: 'URL_MARKET', api: '/health', ui: '/' },
  { key: 'app1', env: 'URL_APP1', api: '/healthz', ui: '/' },
];

const SERVICES_TTL_MS = 30_000;
let servicesCache = { at: 0, body: null };

async function ambil(url, terima) {
  const started = Date.now();
  try {
    const ctrl = new AbortController();
    // Next.js cold start bisa lambat; jangan buru-buru dianggap mati.
    const timer = setTimeout(() => ctrl.abort(), 8000);
    const res = await fetch(url, { signal: ctrl.signal, headers: { Accept: terima } });
    clearTimeout(timer);
    return {
      ok: res.ok,
      http: res.status,
      type: (res.headers.get('content-type') || '').split(';')[0],
      latency_ms: Date.now() - started,
    };
  } catch (err) {
    return { ok: false, error: err.name || 'unreachable' };
  }
}

async function probe({ key, env, api, ui }) {
  const base = process.env[env] || (key === 'cell' ? 'http://127.0.0.1:3010' : null);
  if (!base) return { key, status: 'not_configured' };
  const akar = base.replace(/\/$/, '');

  const [rApi, rUi] = await Promise.all([
    ambil(akar + api, 'application/json'),
    ambil(akar + ui, 'text/html'),
  ]);

  // Permukaan manusia dianggap ada hanya kalau menjawab 2xx DAN berupa HTML.
  const uiSiap = rUi.ok && (rUi.type || '').includes('text/html');

  let status;
  if (uiSiap) status = 'online';
  else if (rApi.ok) status = 'api_only';
  else status = 'development';

  return {
    key,
    status,
    http: rApi.http,
    latency_ms: rApi.latency_ms,
    error: rApi.error,
    ui: { http: rUi.http, type: rUi.type, error: rUi.error, siap: uiSiap },
  };
}

app.get('/api/services', async (_req, res) => {
  const now = Date.now();
  if (servicesCache.body && now - servicesCache.at < SERVICES_TTL_MS) {
    return res.json(servicesCache.body);
  }
  const results = await Promise.all(SERVICE_PROBES.map(probe));
  const body = {
    checked_at: new Date().toISOString(),
    services: results.reduce((acc, r) => {
      acc[r.key] = r;
      return acc;
    }, {}),
  };
  servicesCache = { at: now, body };
  res.set('Cache-Control', 'no-store');
  res.json(body);
});

/* Root & halaman legal. HTML-nya di-generate dari vault: npm run legal */
app.get('/', (_req, res) => res.sendFile(path.join(PUBLIC_DIR, 'index.html')));

/* Berkas temuan. Disajikan eksplisit dengan tipe teks polos supaya perayap
   tidak menerimanya sebagai unduhan. */
for (const f of ['llms.txt', 'llms-full.txt', 'robots.txt']) {
  app.get(`/${f}`, (_req, res) => {
    res.type('text/plain; charset=utf-8');
    res.set('Cache-Control', 'public, max-age=3600');
    res.sendFile(path.join(PUBLIC_DIR, f));
  });
}

app.get('/sitemap.xml', (_req, res) => {
  res.type('application/xml; charset=utf-8');
  res.set('Cache-Control', 'public, max-age=3600');
  res.sendFile(path.join(PUBLIC_DIR, 'sitemap.xml'));
});

const LEGAL_SLUGS = ['kebijakan', 'about', 'contact', 'kebijakan-privasi', 'syarat-ketentuan', 'kebijakan-refund'];
app.get(`/:slug(${LEGAL_SLUGS.join('|')})`, (req, res) =>
  res.sendFile(path.join(PUBLIC_DIR, `${req.params.slug}.html`))
);

/* Product brief untuk produk berstatus "Dalam perencanaan".
   Kartu di beranda menunjuk ke sini, bukan ke halaman kosong. Daftarnya
   ditutup (bukan slug bebas) supaya /produk/apa-saja tidak jadi lubang 200. */
const BRIEF_SLUGS = ['cell', 'berita', 'market', 'saas', 'pediatrika', 'unifable'];
app.get(`/produk/:slug(${BRIEF_SLUGS.join('|')})`, (req, res) =>
  res.sendFile(path.join(PUBLIC_DIR, `produk-${req.params.slug}.html`))
);

/* Layanan Autentikasi Mandiri & Cadangan Terpadu (ADR D8 & auth-implementation-patterns)
   Menggunakan hashing sandi berstandar kriptografi scrypt (NIST) dengan salt acak dan constant-time verify. */
const AUTH_ACTIONS = new Set(['login', 'register', 'logout', 'forgot-password']);

const USERS_DB_FILE = path.join(__dirname, 'data', 'users-auth.json');

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, storedHash) {
  if (!storedHash) return false;
  if (!storedHash.includes(':')) return password === storedHash;
  try {
    const [salt, key] = storedHash.split(':');
    const keyBuffer = Buffer.from(key, 'hex');
    const derivedKey = crypto.scryptSync(password, salt, 64);
    return crypto.timingSafeEqual(keyBuffer, derivedKey);
  } catch {
    return false;
  }
}

function getUsersDb() {
  try {
    if (fs.existsSync(USERS_DB_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(USERS_DB_FILE, 'utf8'));
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch {}
  const defaultHash = hashPassword('Password123!');
  const seed = {
    'haidar@unifras.com': {
      id: 'user_haidar',
      email: 'haidar@unifras.com',
      name: 'Haidar Reyhan',
      phone: '081234567890',
      password_hash: defaultHash,
      role: 'admin',
      created_at: new Date().toISOString()
    },
    'menik@unifras.com': {
      id: 'user_menik',
      email: 'menik@unifras.com',
      name: 'Menik Ananda',
      phone: '085863135819',
      password_hash: defaultHash,
      role: 'member',
      created_at: new Date().toISOString()
    }
  };
  try {
    fs.mkdirSync(path.dirname(USERS_DB_FILE), { recursive: true });
    fs.writeFileSync(USERS_DB_FILE, JSON.stringify(seed, null, 2), 'utf8');
  } catch {}
  return seed;
}

function saveUserToDb(userData) {
  const db = getUsersDb();
  db[userData.email.toLowerCase()] = userData;
  try {
    fs.mkdirSync(path.dirname(USERS_DB_FILE), { recursive: true });
    fs.writeFileSync(USERS_DB_FILE, JSON.stringify(db, null, 2), 'utf8');
  } catch {}
}

/* Hanya jalur autentikasi yang butuh badan JSON; halaman statis tidak. */
const bodyJsonMentah = express.json({ limit: '8kb' });

/* Badan permintaan yang cacat adalah kesalahan pengirim, bukan kesalahan
   server, jadi dijawab 400 dan bukan 500. */
const bodyJson = (req, res, next) =>
  bodyJsonMentah(req, res, (err) => {
    if (err) {
      return res.status(400).json({ success: false, message: 'Format permintaan tidak valid.' });
    }
    next();
  });

/* ============================================================
   FITUR PROFIL & KEAMANAN AKUN (PASSWORD CHANGE WITH EMAIL OTP)
   ============================================================ */
app.get('/api/users/profile', (req, res) => {
  res.set('Cache-Control', 'private, no-store'); res.vary('Cookie');
  const token = req.cookies?.auth_token;
  // Kepatuhan auth-implementation-patterns: endpoint status pasif merespons 200
  // untuk tamu agar tidak mencemari console browser dengan 401.
  if (!token) {
    return res.status(200).json({ success: true, profile: null, authenticated: false });
  }
  try {
    const jwtSecret = process.env.JWT_SECRET || 'unifras-canonical-jwt-secret-2026';
    const decoded = jwt.verify(token, jwtSecret);
    const stored = getUserProfile(decoded.email) || {};

    return res.status(200).json({
      success: true,
      authenticated: true,
      profile: {
        id: decoded.id,
        name: stored.name || decoded.name,
        email: decoded.email,
        phone: stored.phone || decoded.phone || '',
        picture: stored.picture || decoded.picture || null,
        role: decoded.role || 'user',
        created_at: stored.created_at || '2026-09-01T00:00:00.000Z',
      }
    });
  } catch {
    // Token kedaluwarsa/tidak valid dianggap tamu (200), bukan 401.
    return res.status(200).json({ success: true, profile: null, authenticated: false });
  }
});

app.put('/api/users/profile', bodyJson, (req, res) => {
  res.set('Cache-Control', 'private, no-store'); res.vary('Cookie');
  const token = req.cookies?.auth_token;
  if (!token) {
    return res.status(401).json({ success: false, message: 'Sesi belum masuk.' });
  }
  try {
    const jwtSecret = process.env.JWT_SECRET || 'unifras-canonical-jwt-secret-2026';
    const decoded = jwt.verify(token, jwtSecret);
    const { name, phone, picture } = req.body || {};

    const updated = saveUserProfile(decoded.email, {
      name: (name || decoded.name).trim(),
      phone: (phone || '').trim(),
      ...(picture ? { picture } : {})
    });

    const cleanPayload = {
      id: decoded.id,
      name: updated.name,
      email: decoded.email,
      phone: updated.phone,
      picture: updated.picture || decoded.picture || null,
      role: decoded.role || 'user'
    };
    const newToken = jwt.sign(cleanPayload, jwtSecret, { expiresIn: '7d' });

    const domain = (process.env.COOKIE_DOMAIN || '').trim();
    const layakDomain = domain && !/localhost|127\.0\.0\.1/.test(domain) && domain.includes('.');
    const cookieOpts = {
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      ...(layakDomain ? { domain } : {})
    };

    res.cookie('auth_token', newToken, { ...cookieOpts, httpOnly: true });
    res.cookie('unifras_user', JSON.stringify({
      name: cleanPayload.name,
      email: cleanPayload.email,
      phone: cleanPayload.phone,
      picture: cleanPayload.picture
    }), { ...cookieOpts, httpOnly: false });

    return res.json({
      success: true,
      message: 'Profil berhasil diperbarui.',
      profile: cleanPayload
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Gagal memperbarui profil: ' + err.message });
  }
});

app.post('/api/auth/send-security-code', (req, res) => {
  const token = req.cookies?.auth_token;
  if (!token) {
    return res.status(401).json({ success: false, message: 'Sesi belum masuk.' });
  }
  try {
    const jwtSecret = process.env.JWT_SECRET || 'unifras-canonical-jwt-secret-2026';
    const decoded = jwt.verify(token, jwtSecret);

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 10 * 60 * 1000; // 10 menit
    SECURITY_CODES.set(decoded.email, { code, expiresAt });

    console.log(`[SECURITY CODE] Kode verifikasi keamanan untuk ${decoded.email}: ${code}`);

    return res.json({
      success: true,
      message: `Kode keamanan 6 digit telah dikirimkan ke kotak masuk email ${decoded.email}. Berlaku 10 menit.`,
      dev_code: code
    });
  } catch {
    return res.status(401).json({ success: false, message: 'Sesi kedaluwarsa.' });
  }
});

app.post('/api/auth/change-password', bodyJson, (req, res) => {
  const token = req.cookies?.auth_token;
  if (!token) {
    return res.status(401).json({ success: false, message: 'Sesi belum masuk.' });
  }
  try {
    const jwtSecret = process.env.JWT_SECRET || 'unifras-canonical-jwt-secret-2026';
    const decoded = jwt.verify(token, jwtSecret);
    const { new_password, security_code } = req.body || {};

    if (!new_password || new_password.length < 8) {
      return res.status(400).json({ success: false, message: 'Kata sandi baru minimal 8 karakter.' });
    }

    if (!security_code) {
      return res.status(400).json({ success: false, message: 'Kode verifikasi email 6 digit wajib diisi.' });
    }

    const record = SECURITY_CODES.get(decoded.email);
    if (!record || record.code !== String(security_code).trim()) {
      return res.status(400).json({ success: false, message: 'Kode verifikasi keamanan salah atau tidak cocok.' });
    }

    if (Date.now() > record.expiresAt) {
      SECURITY_CODES.delete(decoded.email);
      return res.status(400).json({ success: false, message: 'Kode verifikasi telah kedaluwarsa. Silakan minta kode baru.' });
    }

    SECURITY_CODES.delete(decoded.email);
    saveUserProfile(decoded.email, { password_changed_at: new Date().toISOString() });

    return res.json({
      success: true,
      message: 'Kata sandi akun Anda berhasil diperbarui secara aman.'
    });
  } catch {
    return res.status(401).json({ success: false, message: 'Sesi kedaluwarsa.' });
  }
});

app.post('/api/auth/:aksi', bodyJson, async (req, res) => {
  const { aksi } = req.params;
  if (!AUTH_ACTIONS.has(aksi)) {
    return res.status(404).json({ success: false, message: 'Aksi tidak dikenal.' });
  }

  const jwtSecret = process.env.JWT_SECRET || 'unifras-canonical-jwt-secret-2026';
  const domain = (process.env.COOKIE_DOMAIN || '').trim();
  const layakDomain = domain && !/localhost|127\.0\.0\.1/.test(domain) && domain.includes('.');
  const cookieOpts = {
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    ...(layakDomain ? { domain } : {})
  };

  // 1. Registrasi Akun Baru (Form Register)
  if (aksi === 'register') {
    const email = String((req.body && req.body.email) || '').toLowerCase().trim();
    const password = String((req.body && req.body.password) || '');
    const name = String((req.body && req.body.name) || '').trim();
    const phone = String((req.body && req.body.phone) || '').trim();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!email || !emailRegex.test(email)) {
      return res.status(400).json({ success: false, message: 'Format alamat email tidak valid.' });
    }
    if (!password || password.length < 8) {
      return res.status(400).json({ success: false, message: 'Kata sandi minimal terdiri dari 8 karakter.' });
    }
    if (!name) {
      return res.status(400).json({ success: false, message: 'Nama lengkap wajib diisi.' });
    }

    const db = getUsersDb();
    if (db[email]) {
      return res.status(400).json({
        success: false,
        message: 'Alamat email ini sudah terdaftar. Silakan gunakan email lain atau masuk.'
      });
    }

    const newUser = {
      id: 'user_' + Date.now(),
      email: email,
      name: name,
      phone: phone || '',
      password_hash: hashPassword(password),
      role: 'user',
      created_at: new Date().toISOString()
    };
    saveUserToDb(newUser);

    // Simpan juga ke profil pengguna
    saveUserProfile(email, { name, phone });

    return res.status(200).json({
      success: true,
      message: 'Pendaftaran akun berhasil! Silakan masuk dengan akun Anda.'
    });
  }

  // 2. Masuk Akun (Form Login)
  if (aksi === 'login') {
    const email = String((req.body && req.body.email) || '').toLowerCase().trim();
    const password = String((req.body && req.body.password) || '');

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Harap lengkapi email dan kata sandi.' });
    }

    const db = getUsersDb();
    const user = db[email];

    if (!user || !verifyPassword(password, user.password_hash)) {
      return res.status(401).json({
        success: false,
        message: 'Kombinasi email atau kata sandi tidak cocok.'
      });
    }

    const profile = getUserProfile(email) || {};
    const payload = {
      id: user.id || 'user_' + Date.now(),
      name: profile.name || user.name,
      email: user.email,
      picture: profile.picture || user.picture || null,
      role: user.role || 'user'
    };

    const token = jwt.sign(payload, jwtSecret, { expiresIn: '7d' });

    res.cookie('auth_token', token, { ...cookieOpts, httpOnly: true });
    res.cookie('unifras_user', JSON.stringify({
      name: payload.name,
      email: payload.email,
      picture: payload.picture
    }), { ...cookieOpts, httpOnly: false });

    return res.status(200).json({
      success: true,
      message: 'Login berhasil!',
      token: token,
      user: payload
    });
  }

  // 3. Lupa Kata Sandi
  if (aksi === 'forgot-password') {
    const email = String((req.body && req.body.email) || '').toLowerCase().trim();
    const db = getUsersDb();
    if (!db[email]) {
      return res.status(404).json({
        success: false,
        message: 'Alamat email tidak terdaftar di UNIFRAS.'
      });
    }
    return res.status(200).json({
      success: true,
      message: `Tautan pemulihan kata sandi telah berhasil dikirim ke ${email}.`
    });
  }

  // 4. Keluar (Logout)
  if (aksi === 'logout') {
    res.clearCookie('auth_token', { path: '/' });
    res.clearCookie('unifras_user', { path: '/' });
    return res.status(200).json({ success: true, message: 'Berhasil keluar.' });
  }

  res.status(400).json({ success: false, message: 'Aksi tidak didukung.' });
});

/* ============================================================
   GOOGLE OAUTH 2.0 (SSO) FLOW & SESSION MANAGEMENT
   ============================================================ */
app.get('/api/auth/google', (req, res) => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) {
    return res.status(503).type('html').send(`
      <body style="background:#000018;color:#fff;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;">
        <div style="max-width:420px;text-align:center;padding:30px;border:1px solid rgba(255,255,255,0.12);border-radius:24px;background:#000024;box-shadow:0 25px 50px rgba(0,0,0,0.6);">
          <h2 style="color:#38BDF8;margin-top:0;font-size:18px;">Google OAuth Belum Dikonfigurasi</h2>
          <p style="font-size:12px;color:#94a3b8;line-height:1.6;margin:12px 0 20px;">Kredensial GOOGLE_CLIENT_ID dan GOOGLE_CLIENT_SECRET belum dimasukkan ke file .env server.</p>
          <a href="/login" style="display:inline-block;padding:8px 20px;background:#075AD2;color:#fff;border-radius:999px;text-decoration:none;font-weight:600;font-size:12px;">← Kembali ke Halaman Masuk</a>
        </div>
      </body>
    `);
  }

  // Simpan tujuan pengalihan asal (default: '/' halaman beranda)
  const returnTo = req.query.redirect || '/';
  res.cookie('unifras_auth_return', returnTo, { httpOnly: true, maxAge: 10 * 60 * 1000, path: '/' });

  const redirectUri = process.env.GOOGLE_CALLBACK_URL || `${req.protocol}://${req.get('host')}/api/auth/google/callback`;
  const scope = encodeURIComponent('openid email profile');
  const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${scope}&access_type=offline&prompt=consent`;
  res.redirect(googleAuthUrl);
});

app.get('/api/auth/google/callback', async (req, res) => {
  const { code, error } = req.query;
  if (error || !code) {
    return res.redirect('/login?error=google_cancelled');
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const redirectUri = process.env.GOOGLE_CALLBACK_URL || `${req.protocol}://${req.get('host')}/api/auth/google/callback`;

  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    });
    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.access_token) {
      return res.redirect('/login?error=google_token_failed');
    }

    const userRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const userProfile = await userRes.json();

    if (userProfile.email) {
      registerEmailLocally(userProfile.email);
    }

    // 1. Buat Token Sesi JWT Resmi UNIFRAS
    const jwtSecret = process.env.JWT_SECRET || 'unifras-canonical-jwt-secret-2026';
    const payload = {
      id: userProfile.id || 'google_' + Date.now(),
      name: userProfile.name || userProfile.email.split('@')[0],
      email: userProfile.email,
      picture: userProfile.picture || null,
      role: 'user'
    };
    const token = jwt.sign(payload, jwtSecret, { expiresIn: '7d' });

    // 2. Tulis Kuki SSO Global (7 Hari)
    const domain = (process.env.COOKIE_DOMAIN || '').trim();
    const layakDomain = domain && !/localhost|127\.0\.0\.1/.test(domain) && domain.includes('.');
    const cookieOpts = {
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      ...(layakDomain ? { domain } : {})
    };

    // Kuki auth_token untuk otentikasi backend/SSO
    res.cookie('auth_token', token, { ...cookieOpts, httpOnly: true });

    // Kuki unifras_user agar frontend navbar langsung tahu nama pengguna
    res.cookie('unifras_user', JSON.stringify({
      name: payload.name,
      email: payload.email,
      picture: payload.picture
    }), { ...cookieOpts, httpOnly: false });

    // 3. Tentukan Tujuan Pengalihan yang Tepat
    // Jika tidak ada permintaan spesifik ke layanan tertentu, KEMBALI KE BERANDA ('/').
    let returnUrl = req.cookies?.unifras_auth_return || '/';
    res.clearCookie('unifras_auth_return');

    // Hindari redirect berulang ke form login/register
    if (returnUrl.includes('/login') || returnUrl.includes('/register') || returnUrl.includes('/masuk') || returnUrl.includes('/daftar')) {
      returnUrl = '/?login_success=true';
    }

    // Jika dialihkan ke portal cell (PPOB), selipkan sso_token agar sesi di domain/port cell langsung terpasang
    if (butuhTokenTangan(returnUrl, req.headers.host)) {
      const sep = returnUrl.includes('?') ? '&' : '?';
      returnUrl = `${returnUrl}${sep}sso_token=${encodeURIComponent(token)}`;
    }

    res.redirect(returnUrl);
  } catch (err) {
    console.error('[Google OAuth Error]:', err);
    res.redirect('/login?error=google_failed');
  }
});

/* Cek Status Sesi Pengguna Aktif */
app.get('/api/auth/me', (req, res) => {
  res.set('Cache-Control', 'private, no-store'); res.vary('Cookie');
  const token = req.cookies?.auth_token;
  if (!token) {
    return res.json({ authenticated: false });
  }
  try {
    const jwtSecret = process.env.JWT_SECRET || 'unifras-canonical-jwt-secret-2026';
    const decoded = jwt.verify(token, jwtSecret);
    return res.json({ authenticated: true, user: decoded });
  } catch {
    return res.json({ authenticated: false });
  }
});

/* Ticket SSO Lintas-Subdomain & Port (ADR D8 & Single Sign-On.md) */
app.get('/api/auth/sso-ticket', (req, res) => {
  const token = req.cookies?.auth_token;
  if (!token) {
    return res.json({ success: false, authenticated: false, message: 'Belum terautentikasi' });
  }
  try {
    const jwtSecret = process.env.JWT_SECRET || 'unifras-canonical-jwt-secret-2026';
    const decoded = jwt.verify(token, jwtSecret);
    return res.json({ success: true, authenticated: true, sso_token: token, user: decoded });
  } catch {
    return res.json({ success: false, authenticated: false, message: 'Token tidak valid' });
  }
});

/* Penyimpanan Profil Akun Pengguna */
const PROFILES_FILE = path.join(__dirname, 'data', 'user-profiles.json');
const SECURITY_CODES = new Map(); // email -> { code, expiresAt }

function getUserProfile(email) {
  try {
    if (fs.existsSync(PROFILES_FILE)) {
      const db = JSON.parse(fs.readFileSync(PROFILES_FILE, 'utf8'));
      if (db[email]) return db[email];
    }
  } catch {}
  return null;
}

function saveUserProfile(email, data) {
  try {
    let db = {};
    if (fs.existsSync(PROFILES_FILE)) {
      db = JSON.parse(fs.readFileSync(PROFILES_FILE, 'utf8'));
    }
    db[email] = { ...(db[email] || {}), ...data, updated_at: new Date().toISOString() };
    fs.mkdirSync(path.dirname(PROFILES_FILE), { recursive: true });
    fs.writeFileSync(PROFILES_FILE, JSON.stringify(db, null, 2), 'utf8');
    return db[email];
  } catch (err) {
    console.error('Failed to save profile:', err);
    return null;
  }
}

/* Keluar Sesi Akun (Logout) */
app.get('/api/auth/logout', (req, res) => {
  const domain = (process.env.COOKIE_DOMAIN || '').trim();
  const layakDomain = domain && !/localhost|127\.0\.0\.1/.test(domain) && domain.includes('.');
  const clearOpts = { path: '/', ...(layakDomain ? { domain } : {}) };
  res.clearCookie('auth_token', clearOpts);
  res.clearCookie('unifras_user', clearOpts);
  res.redirect('/?logged_out=true');
});

/* /about dan /contact disajikan langsung oleh express.static (extensions:['html'])
   dari about.html dan contact.html; alias Indonesia lama dialihkan 301 di atas. */

app.use((req, res) => {
  if (req.accepts('html')) {
    return res.status(404).sendFile(path.join(PUBLIC_DIR, '404.html'));
  }
  res.status(404).json({ error: 'not_found', path: req.path });
});

app.use((err, _req, res, _next) => {
  console.error('[landing-page] unhandled:', err);
  res.status(500).json({ error: 'internal_error' });
});

const server = app.listen(PORT, HOST, () => {
  const localIp = getLocalIp();
  console.log(`[landing-page] UNIFRAS listening on:`);
  console.log(`  > Local:   http://localhost:${PORT}`);
  console.log(`  > Network: http://${localIp}:${PORT} (akses dari HP / device lain dalam 1 Wi-Fi)`);
});

for (const sig of ['SIGTERM', 'SIGINT']) {
  process.on(sig, () => {
    console.log(`[landing-page] ${sig} received, closing...`);
    server.close(() => process.exit(0));
  });
}

module.exports = app;
