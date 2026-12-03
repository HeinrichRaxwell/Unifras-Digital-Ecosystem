/**
 * UNIFRAS Landing Page — Cloudflare Worker.
 * Port dari landing-page/server.js (Express). Halaman statis dilayani dari
 * ./public lewat aset binding; rute /api tetap di sini.
 *
 * Perbedaan dari versi Express:
 *   - account state -> consistent LandingAccounts storage; legacy KV is imported
 *     lazily. Other public data remains in UNIFRAS_KV.
 *   - fs.readFileSync katalog -> import JSON saat build
 *   - scrypt -> WebCrypto PBKDF2 (scrypt tidak ada di Workers)
 */
import KATALOG_SUMBER from './sumber-map.json';
import { isAccountPath, safeAccountDestination } from '../../../landing-page/src/account-api.mjs';
import { accountCoordinator, workerAccountSession } from './account-store.js';
export { LandingAccounts } from './account-store.js';

const JSON_HEADERS = { 'Content-Type': 'application/json; charset=utf-8' };

const json = (body, status = 200, extra = {}) =>
  new Response(JSON.stringify(body), { status, headers: { ...JSON_HEADERS, ...extra } });

/* ------------------------------------------------------------- market data */

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36';
const YAHOO = 'https://query1.finance.yahoo.com/v8/finance/chart';

async function fetchQuote(symbol) {
  const r = await fetch(`${YAHOO}/${encodeURIComponent(symbol)}?interval=1d&range=5d`, {
    headers: { 'User-Agent': UA, Accept: 'application/json' },
  });
  if (!r.ok) throw new Error(`yahoo ${r.status}`);
  const meta = (await r.json())?.chart?.result?.[0]?.meta;
  const price = meta?.regularMarketPrice;
  const prev = meta?.chartPreviousClose ?? meta?.previousClose;
  if (typeof price !== 'number') throw new Error('harga tidak ada di respons');
  return {
    symbol,
    price,
    previous_close: typeof prev === 'number' ? prev : null,
    change: typeof prev === 'number' ? price - prev : null,
    change_pct: typeof prev === 'number' && prev !== 0
      ? ((price - prev) / prev) * 100
      : null,
  };
}

async function getMarketSnapshot() {
  const rows = await Promise.allSettled([fetchQuote('^JKSE'), fetchQuote('USDIDR=X')]);
  const out = {};
  const labels = ['ihsg', 'usdidr'];
  rows.forEach((r, i) => {
    out[labels[i]] = r.status === 'fulfilled'
      ? r.value
      : { unavailable: true, reason: r.reason?.message || 'gagal' };
  });
  return { fetched_at: new Date().toISOString(), ...out };
}

/* --------------------------------------------------------------- routing */

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    if (isAccountPath(path)) {
      try { return await accountCoordinator(env).fetch(request); }
      catch { return json({ success: false, message: 'Layanan akun belum tersedia.' }, 503, { 'Cache-Control': 'private, no-store' }); }
    }
    // Navigation and data gating use the same revocable account session.
    const activeSession = () => workerAccountSession(request, env).catch(() => null);
    if (path === '/login' || path === '/register') {
      const active = await activeSession();
      if (active) {
        const destination = safeAccountDestination(url.searchParams.get('redirect'), request, env);
        const target = new URL(destination, url.origin);
        if (target.hostname === 'cell.unifras.com' && target.origin !== url.origin) target.searchParams.set('sso_token', active.token);
        return redirectNoStore(target.href);
      }
    }

    /* ---------------------------------------------------------- /api/config */
    if (path === '/api/config') {
      return json({
        env: env.NODE_ENV || 'production',
        links: {
          ppob: env.URL_PPOB || 'https://cell.unifras.com',
          news: env.URL_NEWS || 'https://news.unifras.com',
          market: env.URL_MARKET || 'https://market.unifras.com',
          app1: env.URL_APP1 || 'https://app1.unifras.com',
          about: env.URL_ABOUT || '/about',
          login: env.URL_LOGIN || '/login',
          register: env.URL_REGISTER || '/register',
        },
        contact: {
          email: env.CONTACT_EMAIL || 'support@unifras.com',
          whatsapp: env.CONTACT_WA || '',
        },
        stage: env.LAUNCH_STAGE || 'development',
        authReady: Boolean(env.CENTRAL_BRAIN_URL),
      }, 200, { 'Cache-Control': 'public, max-age=300' });
    }

    /* ----------------------------------------------------------- /api/stats */
    if (path === '/api/stats') {
      const brain = env.CENTRAL_BRAIN_URL;
      if (!brain) {
        return json({ available: false, reason: 'CENTRAL_BRAIN_URL belum diset — statistik nyata belum tersedia.' });
      }
      try {
        const r = await fetch(`${brain.replace(/\/$/, '')}/api/public/stats`, {
          headers: { Accept: 'application/json' },
          signal: AbortSignal.timeout(2500),
        });
        if (!r.ok) throw new Error(`brain responded ${r.status}`);
        return json({ available: true, ...(await r.json()) });
      } catch (err) {
        return json({ available: false, reason: `statistik publik belum tersedia: ${err.message}` });
      }
    }

    /* ---------------------------------------------------------- /api/market */
    if (path === '/api/market') {
      try {
        return json(await getMarketSnapshot(), 200, { 'Cache-Control': 'public, max-age=60' });
      } catch (err) {
        return json({ fetched_at: new Date().toISOString(), error: err.message });
      }
    }

    /* --------------------------------------------------------- /api/services */
    if (path === '/api/services') {
      const probes = [
        { key: 'cell', env: 'URL_PPOB', api: '/api/products', ui: '/' },
        { key: 'news', env: 'URL_NEWS', api: '/healthz', ui: '/' },
        { key: 'market', env: 'URL_MARKET', api: '/health', ui: '/' },
        { key: 'app1', env: 'URL_APP1', api: '/healthz', ui: '/' },
      ];

      const ambil = async (target, terima, binding) => {
        const mulai = Date.now();
        try {
          const r = binding
            ? await binding.fetch(target)
            : await fetch(target, {
                headers: { Accept: terima, 'User-Agent': UA },
                signal: AbortSignal.timeout(8000),
              });
          return {
            ok: r.ok,
            http: r.status,
            type: (r.headers.get('content-type') || '').split(';')[0],
            latency_ms: Date.now() - mulai,
          };
        } catch (err) {
          return { ok: false, error: err.name || 'unreachable' };
        }
      };

      const hasil = await Promise.all(probes.map(async ({ key, env: envKey, api, ui }) => {
        const base = env[envKey];
        if (!base) return { key, status: 'not_configured' };
        const akar = String(base).replace(/\/$/, '');
        const binding = key === 'cell' ? env.CELL : null;
        const [rApi, rUi] = await Promise.all([
          ambil(binding ? 'https://cell.internal/api/products' : akar + api, 'application/json', binding),
          ambil(binding ? 'https://cell.internal/' : akar + ui, 'text/html', binding),
        ]);
        const uiSiap = rUi.ok && (rUi.type || '').includes('text/html');
        const status = uiSiap ? 'online' : rApi.ok ? 'api_only' : 'development';
        return {
          key, status, http: rApi.http, latency_ms: rApi.latency_ms, error: rApi.error,
          ui: { http: rUi.http, type: rUi.type, error: rUi.error, siap: uiSiap },
        };
      }));

      return json({
        checked_at: new Date().toISOString(),
        services: hasil.reduce((acc, r) => { acc[r.key] = r; return acc; }, {}),
      }, 200, { 'Cache-Control': 'no-store' });
    }

    /* ------------------------------------------------------ /api/sumber-map */
    if (path === '/api/sumber-map') {
      const j = KATALOG_SUMBER;
      if (!j) return json({ tersedia: false, alasan: 'katalog sumber belum dibangun' });
      const ringkas = url.searchParams.get('ringkas') === '1';
      return json(ringkas ? { tersedia: true, dibuat: j.dibuat, ringkas: j.ringkas } : { tersedia: true, ...j },
        200, { 'Cache-Control': 'public, max-age=3600' });
    }

    /* --------------------------------------------------------- /api/worldmap */
    if (path === '/api/worldmap') {
      const j = KATALOG_SUMBER;
      if (j?.ringkas) {
        const perKategori = Object.entries(j.ringkas.perKategori || {})
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5)
          .map(([name, jumlah]) => ({ name, ok: true, status: jumlah }));
        return json({
          available: true,
          asal: 'katalog-lokal',
          total: j.ringkas.diuji,
          healthy: j.ringkas.hidup,
          feeds: j.ringkas.feedTerverifikasi,
          avg_latency_ms: null,
          sources: perKategori,
          fetched_at: j.diujiPada || j.dibuat,
        }, 200, { 'Cache-Control': 'public, max-age=600' });
      }
      return json({ available: false, reason: 'Katalog sumber belum dibangun (npm run katalog).' });
    }

    /* ------------------------------------------------------------- /api/pulsa */
    if (path === '/api/pulsa') {
      const base = env.URL_PPOB;
      if (!base) return json({ available: false, reason: 'URL_PPOB belum diset.' });
      const NOMINAL_HERO = [5000, 10000, 25000, 50000];
      try {
        /* Binding CELL menghindari fetch ke zone sendiri (530). */
        const r = env.CELL
          ? await env.CELL.fetch('https://cell.internal/api/products')
          : await fetch(`${String(base).replace(/\/$/, '')}/api/products`, {
              headers: { Accept: 'application/json', 'User-Agent': UA },
              signal: AbortSignal.timeout(3000),
            });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const data = await r.json();
        const all = Array.isArray(data.products) ? data.products : [];

        const best = new Map();
        for (const p of all) {
          if (String(p.category).toLowerCase() !== 'pulsa' || p.status !== 'active') continue;
          const nominal = Number(String(p.product_name).replace(/[^\d]/g, ''));
          if (!NOMINAL_HERO.includes(nominal)) continue;
          const key = `${p.brand}|${nominal}`;
          const price = Number(p.selling_price);
          if (!best.has(key) || price < best.get(key).price) {
            best.set(key, { code: p.product_code, brand: p.brand, nominal, price });
          }
        }
        for (const key of [...best.keys()]) {
          if (key.startsWith('by.U|')) best.delete(key);
        }
        const items = [...best.values()].sort(
          (a, b) => a.brand.localeCompare(b.brand) || a.nominal - b.nominal
        );
        return json({
          available: items.length > 0,
          count: items.length,
          brands: [...new Set(items.map((i) => i.brand))],
          items,
        }, 200, { 'Cache-Control': 'public, max-age=300' });
      } catch (err) {
        return json({ available: false, reason: err.message });
      }
    }

    /* ------------------------------------------------------- /api/daily-pick */
    if (path === '/api/daily-pick') {
      const raw = await env.UNIFRAS_KV?.get('daily-pick', 'json');
      if (!raw) return json({ tersedia: false, alasan: 'belum ada pick harian' });
      const viewer = (await activeSession())?.user || { role: 'guest' };
      const penuh = viewer.role === 'admin' || viewer.role === 'member';
      return json(penuh ? raw : stripPickNumbers(raw), 200, { 'Cache-Control': 'private, no-store' });
    }

    /* ---------------------------------------------------- /api/signal-history */
    if (path === '/api/signal-history') {
      const limit = Math.min(Math.max(parseInt(url.searchParams.get('limit'), 10) || 8, 1), 50);
      const rows = await env.UNIFRAS_KV?.get('signal-history', 'json') || [];
      return json(Array.isArray(rows) ? rows.slice(0, limit) : [],
        200, { 'Cache-Control': 'public, max-age=300' });
    }

    if (path === '/api/auth/sso-bounce' || path === '/transaksi' || path === '/cell') {
      const destination = safeAccountDestination(env.URL_PPOB || 'https://cell.unifras.com', request, env);
      const target = new URL(destination, url.origin);
      const active = await activeSession();
      if (active && target.hostname === 'cell.unifras.com') target.searchParams.set('sso_token', active.token);
      else if (path === '/api/auth/sso-bounce') target.searchParams.set('guest', '1');
      return redirectNoStore(target.href);
    }

    /* ------------------------------------------------------------- static */
    /* /api/* tidak boleh jatuh ke aset statis: aset mengirim
       Cache-Control: public, sehingga 404 dari rute API yang belum ada
       tersimpan di cache edge dan terus disajikan walau rute sudah
       ditambahkan (pernah terjadi pada /api/auth/sso-bounce). */
    if (path.startsWith('/api/')) {
      return json({ success: false, message: 'Endpoint tidak ditemukan.' }, 404, {
        'Cache-Control': 'no-store, must-revalidate',
      });
    }

    /* Halaman produk ringkas: /produk/<slug> → aset produk-<slug>.html.
       Daftar slug ditutup (bukan bebas) agar /produk/apa-saja tak jadi lubang 200. */
    const BRIEF_SLUGS = ['cell', 'berita', 'market', 'saas', 'pediatrika', 'unifable'];
    const briefAlias = path.match(/^\/produk-([a-z0-9-]+)(?:\.html)?\/?$/);
    if (briefAlias && BRIEF_SLUGS.includes(briefAlias[1])) {
      const canonical = new URL(url);
      canonical.pathname = `/produk/${briefAlias[1]}`;
      return Response.redirect(canonical.toString(), 301);
    }
    const briefMatch = path.match(/^\/produk\/([a-z0-9-]+)\/?$/);
    if (briefMatch && BRIEF_SLUGS.includes(briefMatch[1])) {
      // ASSETS canonicalizes *.html to extensionless filenames. Resolve that
      // filename internally so its redirect never replaces the public route.
      const assetReq = new URL(`/produk-${briefMatch[1]}`, url.origin).toString();
      return env.ASSETS.fetch(new Request(assetReq, request));
    }

    const asset = await env.ASSETS.fetch(request);
    if (['/login', '/register', '/profile', '/akun', '/reset-sandi'].includes(path)) {
      const headers = new Headers(asset.headers); headers.set('Cache-Control', 'private, no-store'); headers.set('Vary', 'Cookie');
      return new Response(asset.body, { status: asset.status, headers });
    }
    return asset;
  },
};

/* ------------------------------------------------------------- helpers */

/* Response.redirect tidak bisa membawa header tambahan, dan redirect yang
   ikut ter-cache di edge membuat perubahan tujuan tidak pernah sampai ke
   browser (pernah terjadi: /api/auth/sso-bounce tersimpan sebagai 404 dari
   deploy lama lalu disajikan ke semua pengunjung). Redirect selalu no-store. */
function redirectNoStore(target) {
  return new Response(null, {
    status: 302,
    headers: { Location: String(target), 'Cache-Control': 'no-store, must-revalidate' },
  });
}

/* Tamu hanya melihat arah & persentase; entry/SL/TP ditahan. */
function stripPickNumbers(pick) {
  const salin = JSON.parse(JSON.stringify(pick));
  const tahan = (o) => {
    if (!o || typeof o !== 'object') return;
    for (const k of ['entry', 'sl', 'tp', 'tp1', 'tp2', 'target']) {
      if (k in o) delete o[k];
    }
    for (const v of Object.values(o)) tahan(v);
  };
  tahan(salin);
  return salin;
}
