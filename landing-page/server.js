/**
 * UNIFRAS Landing Page — unifras.com, port 3001 (ADR D5/D10).
 * Express static SSR, tanpa DB. Data live diambil dari service lain via API.
 */
require('dotenv').config({ path: require('path').join(__dirname, '.env') });

const crypto = require('crypto');
const path = require('path');
const fs = require('fs');
const os = require('os');
const express = require('express');
const cookieParser = require('cookie-parser');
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
const { createLocalAccounts } = require('./src/account-local.cjs');
const { createAccountEmailQueue } = require('./src/account-email-queue.cjs');
const accountMail = createAccountEmailQueue(process.env);
const accountSecret = process.env.JWT_SECRET || (NODE_ENV !== 'production' ? crypto.randomBytes(48).toString('hex') : undefined);
const accounts = createLocalAccounts({
  dataDir: process.env.AUTH_DATA_DIR || path.join(__dirname, 'data'), secret: accountSecret,
  cookieDomain: process.env.COOKIE_DOMAIN, nodeEnv: NODE_ENV, cellUrl: process.env.URL_PPOB,
  sendEmail: accountMail.sendEmail, emailReady: accountMail.ready,
});
const asyncRoute = fn => (req, res, next) => Promise.resolve(fn(req, res)).catch(next);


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
  let allowed = false;
  try { const u = new URL(origin); allowed = !u.username && !u.password && ((u.protocol === 'https:' && !u.port && (u.hostname === 'unifras.com' || u.hostname.endsWith('.unifras.com'))) || (NODE_ENV !== 'production' && ['http:', 'https:'].includes(u.protocol) && /^(localhost|127\.0\.0\.1|[\w-]+\.localhost)$/.test(u.hostname))); } catch {}
  if (allowed) {
    res.vary('Origin');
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

/* All account mutations and session checks share one implementation. */
app.use(accounts.middleware);
function cellDestination(req) {
  return process.env.URL_PPOB || (NODE_ENV === 'production' ? 'https://cell.unifras.com' : 'http://cell.localhost');
}
function appendSession(destination, token, req) {
  const target = new URL(destination, `${req.protocol}://${req.get('host')}`);
  const cell = new URL(cellDestination(req));
  if (token && target.origin === cell.origin) target.searchParams.set('sso_token', token);
  return target.href;
}
app.get(['/transaksi', '/cell'], asyncRoute(async (req, res) => {
  const session = await accounts.session(req);
  res.set('Cache-Control', 'private, no-store');
  res.redirect(appendSession(cellDestination(req), session?.token, req));
}));
app.get('/api/auth/sso-bounce', asyncRoute(async (req, res) => {
  const target = new URL(cellDestination(req));
  const requested = await accounts.destination(req.query.return || target.href, req);
  const destination = new URL(requested, `${req.protocol}://${req.get('host')}`);
  // A bounce can only hand a token to the configured Cell service.
  if (destination.origin !== target.origin) return res.status(400).json({ success: false, message: 'Tujuan SSO tidak valid.' });
  const session = await accounts.session(req);
  if (!session) destination.searchParams.set('guest', '1');
  res.set('Cache-Control', 'private, no-store');
  res.redirect(appendSession(destination.href, session?.token, req));
}));
app.get(['/login', '/register'], asyncRoute(async (req, res) => {
  res.set('Cache-Control', 'private, no-store'); res.vary('Cookie');
  const session = await accounts.session(req);
  if (session) return res.redirect(appendSession(await accounts.destination(req.query.redirect || '/profile', req), session.token, req));
  return res.sendFile(path.join(PUBLIC_DIR, req.path === '/register' ? 'register.html' : 'login.html'));
}));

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

/* Google OAuth retains existing accounts and creates a revocable session.
 * State and PKCE bind the callback to the browser which started the flow. */
const oauthCookie = { httpOnly: true, sameSite: 'lax', secure: NODE_ENV === 'production', path: '/api/auth/google', maxAge: 600000 };
app.get('/api/auth/google', asyncRoute(async (req, res) => {
  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) return res.status(503).set('Cache-Control', 'no-store').json({ success: false, message: 'Google OAuth belum dikonfigurasi.' });
  const state = crypto.randomBytes(32).toString('hex'), verifier = crypto.randomBytes(32).toString('base64url');
  res.cookie('unifras_oauth', JSON.stringify({ state, verifier, returnTo: await accounts.destination(req.query.redirect, req) }), oauthCookie);
  const redirectUri = process.env.GOOGLE_CALLBACK_URL || `${req.protocol}://${req.get('host')}/api/auth/google/callback`;
  const target = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  target.search = new URLSearchParams({ client_id: process.env.GOOGLE_CLIENT_ID, redirect_uri: redirectUri, response_type: 'code', scope: 'openid email profile', state, code_challenge: crypto.createHash('sha256').update(verifier).digest('base64url'), code_challenge_method: 'S256' });
  res.set('Cache-Control', 'private, no-store').redirect(target.href);
}));
app.get('/api/auth/google/callback', asyncRoute(async (req, res) => {
  res.set('Cache-Control', 'private, no-store');
  let flow;
  try { flow = JSON.parse(req.cookies?.unifras_oauth || 'null'); } catch {}
  res.clearCookie('unifras_oauth', { ...oauthCookie, maxAge: undefined });
  if (!flow || typeof req.query.state !== 'string' || req.query.state.length !== flow.state?.length || !crypto.timingSafeEqual(Buffer.from(req.query.state), Buffer.from(flow.state)) || typeof req.query.code !== 'string') return res.redirect('/login?error=google_cancelled');
  try {
    const redirectUri = process.env.GOOGLE_CALLBACK_URL || `${req.protocol}://${req.get('host')}/api/auth/google/callback`;
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST', signal: AbortSignal.timeout(12000), headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ code: req.query.code, client_id: process.env.GOOGLE_CLIENT_ID, client_secret: process.env.GOOGLE_CLIENT_SECRET, redirect_uri: redirectUri, grant_type: 'authorization_code', code_verifier: flow.verifier }),
    });
    const tokens = await tokenRes.json();
    if (!tokenRes.ok || !tokens.access_token) throw new Error('OAuth token unavailable');
    const userRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', { headers: { Authorization: `Bearer ${tokens.access_token}` }, signal: AbortSignal.timeout(12000) });
    const profile = await userRes.json();
    if (!userRes.ok || profile.verified_email !== true || typeof profile.email !== 'string' || !profile.id) throw new Error('Unverified identity');
    const email = profile.email.trim().toLowerCase();
    const api = await import('./src/account-api.mjs');
    const headers = new Headers();
    const request = new Request(`${req.protocol}://${req.get('host')}${req.originalUrl}`);
    const token = await accounts.exclusive(async () => {
      let user = await accounts.store.get(`user:${email}`, 'json');
      if (user?.google_sub && user.google_sub !== profile.id) throw new Error('Identity mismatch');
      user = user || { id: `google_${profile.id}`, email, name: String(profile.name || email.split('@')[0]).slice(0,100), role: 'user', auth_version: 0, created_at: new Date().toISOString() };
      user.google_sub = profile.id;
      await accounts.store.put(`user:${email}`, JSON.stringify(user));
      const saved = await api.publicProfile(accounts.store, user);
      return api.startAccountSession(headers, request, accounts.env, { ...user, name: saved.name });
    });
    res.setHeader('Set-Cookie', [...(res.getHeader('Set-Cookie') || []), ...headers.getSetCookie()]);
    return res.redirect(appendSession(await accounts.destination(flow.returnTo, req), token, req));
  } catch { return res.redirect('/login?error=google_failed'); }
}));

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

const server = require.main === module ? app.listen(PORT, HOST, () => {
  const localIp = getLocalIp();
  console.log(`[landing-page] UNIFRAS listening on:`);
  console.log(`  > Local:   http://localhost:${PORT}`);
  console.log(`  > Network: http://${localIp}:${PORT} (akses dari HP / device lain dalam 1 Wi-Fi)`);
}) : null;

for (const sig of ['SIGTERM', 'SIGINT']) {
  process.on(sig, () => {
    console.log(`[landing-page] ${sig} received, closing...`);
    if (server) server.close(async () => { await accountMail.close(); process.exit(0); });
  });
}

module.exports = app;
