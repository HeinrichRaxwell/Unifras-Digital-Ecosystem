/**
 * UNIFRAS Landing Page — Cloudflare Worker.
 * Port dari landing-page/server.js (Express). Halaman statis dilayani dari
 * ./public lewat aset binding; rute /api tetap di sini.
 *
 * Perbedaan dari versi Express:
 *   - data/users-auth.json & user-profiles.json -> KV (UNIFRAS_KV)
 *   - fs.readFileSync katalog -> import JSON saat build
 *   - scrypt -> WebCrypto PBKDF2 (scrypt tidak ada di Workers)
 */
import KATALOG_SUMBER from './sumber-map.json';
import { kirimEmail, templateResetSandi, emailShell } from './email.js';

const JSON_HEADERS = { 'Content-Type': 'application/json; charset=utf-8' };

const json = (body, status = 200, extra = {}) =>
  new Response(JSON.stringify(body), { status, headers: { ...JSON_HEADERS, ...extra } });

/* ---------------------------------------------------------------- JWT (HS256) */

const enc = new TextEncoder();

function b64url(bytes) {
  let s = '';
  for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64urlDecode(str) {
  const s = atob(str.replace(/-/g, '+').replace(/_/g, '/'));
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}

async function hmacKey(secret) {
  return crypto.subtle.importKey(
    'raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']
  );
}

async function signJwt(payload, secret, expiresInSec = 7 * 24 * 3600) {
  const header = { alg: 'HS256', typ: 'JWT' };
  const now = Math.floor(Date.now() / 1000);
  const body = { ...payload, iat: now, exp: now + expiresInSec };
  const data = `${b64url(enc.encode(JSON.stringify(header)))}.${b64url(enc.encode(JSON.stringify(body)))}`;
  const sig = await crypto.subtle.sign('HMAC', await hmacKey(secret), enc.encode(data));
  return `${data}.${b64url(sig)}`;
}

async function verifyJwt(token, secret) {
  try {
    const [h, p, s] = String(token).split('.');
    if (!h || !p || !s) return null;
    const ok = await crypto.subtle.verify(
      'HMAC', await hmacKey(secret), b64urlDecode(s), enc.encode(`${h}.${p}`)
    );
    if (!ok) return null;
    const payload = JSON.parse(new TextDecoder().decode(b64urlDecode(p)));
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

/* ------------------------------------------------------- cookie helpers */

function parseCookies(header) {
  const out = {};
  for (const part of String(header || '').split(';')) {
    const i = part.indexOf('=');
    if (i < 0) continue;
    out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}

function cookie(name, value, { maxAge, httpOnly = true, domain } = {}) {
  let c = `${name}=${encodeURIComponent(value)}; Path=/; SameSite=Lax`;
  if (maxAge) c += `; Max-Age=${maxAge}`;
  if (httpOnly) c += '; HttpOnly';
  c += '; Secure';
  if (domain) c += `; Domain=${domain}`;
  return c;
}

/* ---------------------------------------------------------- password hash */

/* PBKDF2-SHA256 100k iterasi — scrypt tidak tersedia di Workers runtime. */
async function hashPassword(password, saltHex) {
  const salt = saltHex ? hexToBytes(saltHex) : crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: 100_000, hash: 'SHA-256' }, key, 512
  );
  return `pbkdf2:${bytesToHex(salt)}:${bytesToHex(new Uint8Array(bits))}`;
}

async function verifyPassword(password, stored) {
  if (!stored) return false;
  if (!String(stored).startsWith('pbkdf2:')) return password === stored;
  const [, saltHex, hashHex] = String(stored).split(':');
  const calc = await hashPassword(password, saltHex);
  const got = hexToBytes(hashHex);
  const want = hexToBytes(calc.split(':')[2]);
  if (got.length !== want.length) return false;
  let diff = 0;
  for (let i = 0; i < got.length; i++) diff |= got[i] ^ want[i];
  return diff === 0;
}

const hexToBytes = (hex) =>
  new Uint8Array(String(hex).match(/.{1,2}/g)?.map((b) => parseInt(b, 16)) || []);

const bytesToHex = (bytes) =>
  [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');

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
    const cookies = parseCookies(request.headers.get('Cookie'));
    const secret = env.JWT_SECRET;
    const cookieDomain = (env.COOKIE_DOMAIN || '').trim();
    const layakDomain = cookieDomain && !/localhost|127\.0\.0\.1/.test(cookieDomain) && cookieDomain.includes('.');

    const cookieOpts = {
      maxAge: 7 * 24 * 3600,
      httpOnly: true,
      ...(layakDomain ? { domain: cookieDomain } : {}),
    };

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
      const viewer = await resolveViewer(cookies, secret);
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

    /* ---------------------------------------------------- /api/auth/sso-bounce */
    if (path === '/api/auth/sso-bounce') {
      const target = env.URL_PPOB || 'https://cell.unifras.com';
      const token = cookies.auth_token;
      if (!token) return redirectWithGuest(target);
      const url2 = new URL(target);
      url2.searchParams.set('sso_token', token);
      return redirectNoStore(url2.toString());
    }

    /* --------------------------------------------------------- /transaksi, /cell */
    if (path === '/transaksi' || path === '/cell') {
      const target = env.URL_PPOB || 'https://cell.unifras.com';
      const token = cookies.auth_token;
      if (!token) return redirectNoStore(new URL(target).toString());
      const url2 = new URL(target);
      url2.searchParams.set('sso_token', token);
      return redirectNoStore(url2.toString());
    }

    /* ------------------------------------------------------------ /api/auth/* */
    if (path === '/api/auth/me') {
      const decoded = cookies.auth_token ? await verifyJwt(cookies.auth_token, secret) : null;
      return json(decoded ? { authenticated: true, user: decoded } : { authenticated: false }, 200, { 'Cache-Control': 'private, no-store', Vary: 'Cookie' });
    }

    if (path === '/api/auth/sso-ticket') {
      const decoded = cookies.auth_token ? await verifyJwt(cookies.auth_token, secret) : null;
      if (!decoded) return json({ success: false, authenticated: false, message: 'Belum terautentikasi' });
      return json({ success: true, authenticated: true, sso_token: cookies.auth_token, user: decoded });
    }

    if (path === '/api/auth/logout') {
      /* Tautan logout dipakai sebagai navigasi biasa, jadi balas redirect 303
         ke beranda setelah sesi dihapus agar browser kembali ke halaman web.
         Frontend menulis unifras_user sebagai host-only (tanpa Domain), sedangkan
         auth_token ber-Domain. Hapus KEDUA varian unifras_user — hanya menghapus
         varian ber-Domain membuat cookie host-only selamat dan UI tetap tampak
         "masih login" setelah logout. */
      const headers = new Headers({ 'Cache-Control': 'no-store' });
      headers.append('Set-Cookie', cookie('auth_token', '', { maxAge: 0, ...(layakDomain ? { domain: cookieDomain } : {}) }));
      headers.append('Set-Cookie', cookie('unifras_user', '', { maxAge: 0, httpOnly: false, ...(layakDomain ? { domain: cookieDomain } : {}) }));
      headers.append('Set-Cookie', 'unifras_user=; Path=/; Max-Age=0; SameSite=Lax');

      if (request.method === 'GET') {
        headers.set('Location', new URL('/', url).toString());
        return new Response(null, { status: 303, headers });
      }
      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { ...headers, 'Content-Type': 'application/json; charset=utf-8' },
      });
    }

    if (path === '/api/auth/login' && request.method === 'POST') {
      return handleLogin(request, env, secret, cookieOpts);
    }

    if (path === '/api/auth/register' && request.method === 'POST') {
      return handleRegister(request, env, secret, cookieOpts);
    }

    if (path === '/api/auth/forgot-password' && request.method === 'POST') {
      return handleForgotPassword(request, env);
    }

    if (path === '/api/auth/reset-password' && request.method === 'POST') {
      return handleResetPassword(request, env);
    }

    if (path === '/api/auth/change-password' && request.method === 'POST') {
      return handleChangePassword(request, env, secret);
    }

    if (path === '/api/auth/send-security-code' && request.method === 'POST') {
      return handleSendSecurityCode(request, env, secret);
    }

    if (path === '/api/users/profile') {
      const decoded = cookies.auth_token ? await verifyJwt(cookies.auth_token, secret) : null;
      if (!decoded) return json({ success: false, message: 'Sesi belum masuk.' }, 401);

      if (request.method === 'GET') {
        const stored = await env.UNIFRAS_KV?.get(`profile:${decoded.email}`, 'json') || {};
        return json({
          success: true,
          profile: {
            id: decoded.id,
            name: stored.name || decoded.name,
            email: decoded.email,
            phone: stored.phone || decoded.phone || '',
            picture: stored.picture || decoded.picture || null,
            role: decoded.role || 'user',
            created_at: stored.created_at || decoded.created_at || null,
          },
        }, 200, { 'Cache-Control': 'private, no-store', Vary: 'Cookie' });
      }

      if (request.method === 'PUT') {
        const body = await request.json().catch(() => null);
        if (!body) return json({ success: false, message: 'Format permintaan tidak valid.' }, 400);
        const lama = await env.UNIFRAS_KV?.get(`profile:${decoded.email}`, 'json') || {};
        const baru = {
          ...lama,
          name: (body.name || decoded.name || '').trim(),
          phone: (body.phone || '').trim(),
          ...(body.picture ? { picture: body.picture } : {}),
          updated_at: new Date().toISOString(),
        };
        await env.UNIFRAS_KV?.put(`profile:${decoded.email}`, JSON.stringify(baru));
        return json({ success: true, message: 'Profil berhasil diperbarui.', profile: { ...decoded, ...baru } }, 200, { 'Cache-Control': 'private, no-store', Vary: 'Cookie' });
      }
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

    return env.ASSETS.fetch(request);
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

function redirectWithGuest(target) {
  const u = new URL(target);
  u.searchParams.set('guest', '1');
  return redirectNoStore(u.toString());
}

async function resolveViewer(cookies, secret) {
  const decoded = cookies.auth_token ? await verifyJwt(cookies.auth_token, secret) : null;
  return decoded || { role: 'guest' };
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

async function handleLogin(request, env, secret, cookieOpts) {
  const body = await request.json().catch(() => null);
  if (!body?.email || !body?.password) {
    return json({ success: false, message: 'Email dan kata sandi wajib diisi.' }, 400);
  }
  const email = String(body.email).toLowerCase().trim();
  const user = await env.UNIFRAS_KV?.get(`user:${email}`, 'json');
  if (!user || !(await verifyPassword(body.password, user.password_hash))) {
    return json({ success: false, message: 'Email atau kata sandi salah.' }, 401);
  }
  const payload = { id: user.id, name: user.name, email: user.email, role: user.role || 'user' };
  const token = await signJwt(payload, secret);

  const dest = tujuanSah(body.redirect, env) || '/';
  const butuhToken = butuhTokenTangan(dest, new URL(request.url).host);

  const headers = new Headers(JSON_HEADERS);
  headers.append('Set-Cookie', cookie('auth_token', token, cookieOpts));
  headers.append('Set-Cookie', cookie('unifras_user', JSON.stringify({ name: payload.name, email: payload.email }), { ...cookieOpts, httpOnly: false }));
  return new Response(JSON.stringify({ success: true, redirect: butuhToken ? withToken(dest, token) : dest }), { status: 200, headers });
}

async function handleRegister(request, env, secret, cookieOpts) {
  const body = await request.json().catch(() => null);
  if (!body?.email || !body?.password) {
    return json({ success: false, message: 'Email dan kata sandi wajib diisi.' }, 400);
  }
  if (String(body.password).length < 8) {
    return json({ success: false, message: 'Kata sandi minimal 8 karakter.' }, 400);
  }
  const email = String(body.email).toLowerCase().trim();
  if (await env.UNIFRAS_KV?.get(`user:${email}`)) {
    return json({ success: false, message: 'Email sudah terdaftar.' }, 409);
  }
  const user = {
    id: `user_${Date.now()}`,
    email,
    name: (body.name || email.split('@')[0]).trim(),
    phone: (body.phone || '').trim(),
    password_hash: await hashPassword(body.password),
    role: 'user',
    created_at: new Date().toISOString(),
  };
  await env.UNIFRAS_KV?.put(`user:${email}`, JSON.stringify(user));

  const payload = { id: user.id, name: user.name, email: user.email, role: user.role };
  const token = await signJwt(payload, secret);

  const headers = new Headers(JSON_HEADERS);
  headers.append('Set-Cookie', cookie('auth_token', token, cookieOpts));
  headers.append('Set-Cookie', cookie('unifras_user', JSON.stringify({ name: user.name, email: user.email }), { ...cookieOpts, httpOnly: false }));
  return new Response(JSON.stringify({ success: true, redirect: '/' }), { status: 200, headers });
}

/* Permintaan reset kata sandi: kirim link reset via email (Resend).
   Selalu balas 200 agar tidak membocorkan apakah email terdaftar. */
async function handleForgotPassword(request, env) {
  const body = await request.json().catch(() => null);
  const email = String(body?.email || '').toLowerCase().trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json({ success: false, message: 'Alamat email tidak valid.' }, 400);
  }

  const userRaw = await env.UNIFRAS_KV?.get(`user:${email}`);
  if (userRaw) {
    // Batasi permintaan reset: maksimal 3 per 10 menit per email, cegah spam email.
    const rlKey = `pwreset:rl:${email}`;
    const hitRaw = await env.UNIFRAS_KV?.get(rlKey);
    const hit = hitRaw ? parseInt(hitRaw, 10) : 0;
    if (hit >= 3) {
      return json({
        success: true,
        message: 'Jika email terdaftar, tautan reset sudah dikirim. Periksa kotak masuk Anda.',
      });
    }
    await env.UNIFRAS_KV?.put(rlKey, String(hit + 1), { expirationTtl: 600 });

    const user = JSON.parse(userRaw);
    const token = await signJwt(
      { id: user.id, email, purpose: 'reset' },
      env.JWT_SECRET,
      60 * 60 // 1 jam
    );
    const link = `https://unifras.com/reset-sandi?token=${encodeURIComponent(token)}`;
    try {
      await kirimEmail(env, {
        kepada: email,
        subjek: 'Reset Kata Sandi UNIFRAS',
        html: templateResetSandi({ nama: user.name, linkReset: link, kedaluwarsaMenit: 60 }),
      });
    } catch (err) {
      console.error('Gagal kirim email reset:', err.message);
      return json({ success: false, message: 'Gagal mengirim email. Coba lagi nanti.' }, 502);
    }
  }

  return json({
    success: true,
    message: 'Jika email terdaftar, tautan reset sudah dikirim. Periksa kotak masuk Anda.',
  });
}

/* Terapkan kata sandi baru memakai token reset dari email. */
async function handleResetPassword(request, env) {
  const body = await request.json().catch(() => null);
  const token = String(body?.token || '');
  const password = String(body?.password || '');
  if (!token) return json({ success: false, message: 'Tautan reset tidak valid.' }, 400);
  if (password.length < 8) return json({ success: false, message: 'Kata sandi minimal 8 karakter.' }, 400);

  const payload = await verifyJwt(token, env.JWT_SECRET);
  if (!payload || payload.purpose !== 'reset') {
    return json({ success: false, message: 'Tautan reset kedaluwarsa atau tidak valid.' }, 401);
  }

  const email = String(payload.email).toLowerCase();
  const raw = await env.UNIFRAS_KV?.get(`user:${email}`);
  if (!raw) return json({ success: false, message: 'Akun tidak ditemukan.' }, 404);

  const user = JSON.parse(raw);
  user.password_hash = await hashPassword(password);
  await env.UNIFRAS_KV?.put(`user:${email}`, JSON.stringify(user));

  return json({ success: true, message: 'Kata sandi berhasil diatur ulang. Silakan masuk.' });
}

/* Ubah kata sandi akun yang sedang masuk (perlu sandi lama). */
async function handleChangePassword(request, env, secret) {
  const parsedCookies = parseCookies(request.headers.get('Cookie') || '');
  const token = parsedCookies.auth_token;
  const decoded = token ? await verifyJwt(token, secret) : null;
  if (!decoded) return json({ success: false, message: 'Sesi belum masuk.' }, 401);

  const body = await request.json().catch(() => null);
  const kode = String(body?.security_code || '').trim();
  const baru = String(body?.new_password || '');
  if (!kode || !baru) return json({ success: false, message: 'Kode verifikasi dan kata sandi baru wajib diisi.' }, 400);
  if (baru.length < 8) return json({ success: false, message: 'Kata sandi baru minimal 8 karakter.' }, 400);

  const email = String(decoded.email).toLowerCase();
  const raw = await env.UNIFRAS_KV?.get(`user:${email}`);
  if (!raw) return json({ success: false, message: 'Akun tidak ditemukan.' }, 404);

  const user = JSON.parse(raw);

  // Verifikasi kode keamanan yang dikirim ke email.
  const kodeRaw = await env.UNIFRAS_KV?.get(`seccode:${email}`);
  if (!kodeRaw) return json({ success: false, message: 'Kode verifikasi kedaluwarsa. Minta kode baru.' }, 401);
  const kodeData = JSON.parse(kodeRaw);
  if (Date.now() > kodeData.exp) {
    await env.UNIFRAS_KV?.delete(`seccode:${email}`);
    return json({ success: false, message: 'Kode verifikasi kedaluwarsa. Minta kode baru.' }, 401);
  }
  if (!(await verifyPassword(kode, kodeData.hash))) {
    return json({ success: false, message: 'Kode verifikasi salah.' }, 401);
  }
  await env.UNIFRAS_KV?.delete(`seccode:${email}`);

  user.password_hash = await hashPassword(baru);
  await env.UNIFRAS_KV?.put(`user:${email}`, JSON.stringify(user));
  return json({ success: true, message: 'Kata sandi berhasil diubah.' });
}

/* Kirim kode keamanan 6 digit ke email user (untuk konfirmasi ganti sandi). */
async function handleSendSecurityCode(request, env, secret) {
  const parsedCookies = parseCookies(request.headers.get('Cookie') || '');
  const decoded = parsedCookies.auth_token ? await verifyJwt(parsedCookies.auth_token, secret) : null;
  if (!decoded) return json({ success: false, message: 'Sesi belum masuk.' }, 401);

  const email = String(decoded.email).toLowerCase();
  const raw = await env.UNIFRAS_KV?.get(`user:${email}`);
  if (!raw) return json({ success: false, message: 'Akun tidak ditemukan.' }, 404);
  const user = JSON.parse(raw);

  // Batasi pengiriman: maksimal 1 kode per 60 detik.
  const throttleKey = `seccode:throttle:${email}`;
  const lastSent = await env.UNIFRAS_KV?.get(throttleKey);
  if (lastSent) return json({ success: false, message: 'Tunggu sebentar sebelum meminta kode baru.' }, 429);

  // Buat kode 6 digit.
  const bytes = crypto.getRandomValues(new Uint8Array(3));
  const kode = Array.from(bytes).map((b) => String(b % 10)).join('');

  // Simpan hash kode + masa berlaku 10 menit.
  const kodeHash = await hashPassword(kode);
  await env.UNIFRAS_KV?.put(`seccode:${email}`, JSON.stringify({ hash: kodeHash, exp: Date.now() + 10 * 60 * 1000 }));
  await env.UNIFRAS_KV?.put(throttleKey, '1', { expirationTtl: 60 });

  try {
    await kirimEmail(env, {
      kepada: email,
      subjek: 'Kode Verifikasi UNIFRAS',
      html: kodeVerifikasiShell({
        nama: user.name,
        kode,
      }),
    });
  } catch (err) {
    console.error('Gagal kirim kode keamanan:', err.message);
    return json({ success: false, message: 'Gagal mengirim kode. Coba lagi nanti.' }, 502);
  }

  return json({ success: true, message: `Kode verifikasi dikirim ke ${email}.` });
}

/* Template email kode verifikasi. */
function kodeVerifikasiShell({ nama, kode }) {
  const digitBox = kode.split('').map((d) =>
    `<td style="width:46px; height:56px; background-color:#F2F4F8; border-radius:10px; text-align:center; font-size:24px; font-weight:700; color:#000036;">${d}</td>`
  ).join('');

  return emailShell({
    judul: 'Kode Verifikasi UNIFRAS',
    preview: 'Gunakan kode berikut untuk mengubah kata sandi akun Anda.',
    isiHTML: `
      <p style="margin:0 0 12px; font-size:14px; color:#1F2937; line-height:1.65;">Halo <strong>${nama ?? 'Pengguna'}</strong>,</p>
      <p style="margin:0 0 20px; font-size:14px; color:#5B6B84; line-height:1.65;">
        Masukkan kode verifikasi di bawah ini di halaman profil untuk melanjutkan pengubahan kata sandi.
      </p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:24px 0;">
        <tr align="center">${digitBox}</tr>
      </table>
      <p style="margin:0; font-size:13px; color:#5B6B84; line-height:1.6;">
        Kode berlaku <strong>10 menit</strong>. Jangan bagikan kode ini kepada siapa pun, termasuk pihak yang mengaku petugas UNIFRAS.
      </p>
    `,
  });
}

/* Destinasi pengalihan hanya boleh origin ekosistem sendiri. */
function tujuanSah(raw, env) {
  if (!raw) return null;
  try {
    const u = new URL(raw, 'https://unifras.com');
    const sah = [
      'unifras.com', 'www.unifras.com', 'cell.unifras.com',
      'news.unifras.com', 'market.unifras.com', 'app1.unifras.com',
    ];
    if (u.hostname === 'unifras.com' || sah.includes(u.hostname)) return u.toString();
    return null;
  } catch {
    return null;
  }
}

function butuhTokenTangan(dest, hostPermintaan) {
  try {
    return new URL(dest, 'https://unifras.com').host !== hostPermintaan;
  } catch {
    return false;
  }
}

function withToken(dest, token) {
  const u = new URL(dest, 'https://unifras.com');
  u.searchParams.set('sso_token', token);
  return u.toString();
}
