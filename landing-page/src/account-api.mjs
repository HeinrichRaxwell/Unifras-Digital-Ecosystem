/* Shared account API for Express and Workers. Storage and delivery are injected;
 * tests execute these handlers with isolated stores, never production accounts. */
const encoder = new TextEncoder();
const SESSION_SECONDS = 7 * 86400;
const MAX_BODY_BYTES = 400_000;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const routes = new Map([
  ['/api/auth/me', ['GET']], ['/api/auth/sso-ticket', ['GET']],
  ['/api/auth/login', ['POST']], ['/api/auth/register', ['POST']],
  ['/api/auth/logout', ['POST', 'GET']], ['/api/auth/forgot-password', ['POST']],
  ['/api/auth/reset-password', ['POST']], ['/api/auth/send-security-code', ['POST']],
  ['/api/auth/change-password', ['POST']], ['/api/users/profile', ['GET', 'PUT']],
]);
export const isAccountPath = path => routes.has(path);
const fail = (status, message, code) => Object.assign(new Error(message), { status, code });
const normalEmail = value => typeof value === 'string' ? value.trim().toLowerCase() : '';
const hex = bytes => [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2, '0')).join('');
const random = size => hex(crypto.getRandomValues(new Uint8Array(size)));
const digest = async value => hex(await crypto.subtle.digest('SHA-256', encoder.encode(value)));
const equal = (a, b) => {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
};
const b64 = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = value => Uint8Array.from(atob(value.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const key = secret => crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);

export function parseAccountCookies(header) {
  const result = {};
  for (const part of String(header || '').split(';')) {
    const index = part.indexOf('=');
    if (index < 0) continue;
    try { result[part.slice(0, index).trim()] = decodeURIComponent(part.slice(index + 1).trim()); }
    catch { /* A malformed unrelated cookie must not turn the API into a 500. */ }
  }
  return result;
}

export async function signAccountToken(user, secret) {
  const now = Math.floor(Date.now() / 1000);
  const claims = { id: user.id, email: user.email, name: user.name, role: user.role || 'user',
    av: user.auth_version || 0, purpose: 'session', iat: now, exp: now + SESSION_SECONDS, jti: random(16) };
  const data = `${b64(encoder.encode(JSON.stringify({ alg: 'HS256', typ: 'JWT' })))}.${b64(encoder.encode(JSON.stringify(claims)))}`;
  return `${data}.${b64(await crypto.subtle.sign('HMAC', await key(secret), encoder.encode(data)))}`;
}

async function verifyToken(token, secret) {
  try {
    if (typeof token !== 'string' || token.length > 8192) return null;
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const header = JSON.parse(new TextDecoder().decode(unb64(parts[0])));
    if (header.alg !== 'HS256') return null;
    if (!await crypto.subtle.verify('HMAC', await key(secret), unb64(parts[2]), encoder.encode(parts.slice(0, 2).join('.')))) return null;
    const body = JSON.parse(new TextDecoder().decode(unb64(parts[1])));
    if (!Number.isFinite(body.exp) || body.exp <= Date.now() / 1000 || !body.id || !EMAIL.test(body.email)) return null;
    if (body.purpose && body.purpose !== 'session') return null;
    return body;
  } catch { return null; }
}

export async function authenticateAccount(request, env) {
  if (!env.JWT_SECRET || !env.UNIFRAS_KV) return null;
  const token = parseAccountCookies(request.headers.get('Cookie')).auth_token;
  const claims = await verifyToken(token, env.JWT_SECRET);
  if (!claims) return null;
  const user = await env.UNIFRAS_KV.get(`user:${normalEmail(claims.email)}`, 'json');
  if (!user || user.id !== claims.id || (user.auth_version || 0) !== (claims.av || 0)) return null;
  if (await env.UNIFRAS_KV.get(`auth:revoked:${await digest(token)}`)) return null;
  return { user, token, claims };
}

export async function hashAccountPassword(password, saltHex = random(16)) {
  const salt = Uint8Array.from(saltHex.match(/../g).map(b => parseInt(b, 16)));
  const material = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 100_000, hash: 'SHA-256' }, material, 512);
  return `pbkdf2:${saltHex}:${hex(bits)}`;
}

async function verifyPassword(password, stored, legacyVerify) {
  if (typeof stored !== 'string') return false;
  if (/^pbkdf2:[a-f0-9]{32}:[a-f0-9]{128}$/.test(stored)) return equal(await hashAccountPassword(password, stored.split(':')[1]), stored);
  // Compatibility with the previous Worker: a successful legacy login is
  // immediately rehashed below. Registration/reset never store plaintext.
  if (!stored.includes(':') && stored.length >= 8 && stored.length <= 128) return equal(await digest(password), await digest(stored));
  return legacyVerify ? Boolean(await legacyVerify(password, stored)) : false;
}

function response(value, status = 200, headers = new Headers()) {
  headers.set('Content-Type', 'application/json; charset=utf-8');
  headers.set('Cache-Control', 'private, no-store, must-revalidate');
  headers.set('Vary', 'Cookie');
  headers.set('X-Content-Type-Options', 'nosniff');
  return new Response(JSON.stringify(value), { status, headers });
}

function addCookie(headers, name, value, request, env, maxAge, domain) {
  let text = `${name}=${encodeURIComponent(value)}; Path=/; SameSite=Lax; Max-Age=${maxAge}`;
  if (maxAge === 0) text += '; Expires=Thu, 01 Jan 1970 00:00:00 GMT';
  if (new URL(request.url).protocol === 'https:') text += '; Secure';
  if (name === 'auth_token') text += '; HttpOnly';
  if (domain) text += `; Domain=${domain}`;
  headers.append('Set-Cookie', text);
}

function domainFor(request, env) {
  const domain = String(env.COOKIE_DOMAIN || '').replace(/^\./, '').toLowerCase();
  const host = new URL(request.url).hostname;
  return domain && (host === domain || host.endsWith('.' + domain)) && !/localhost|127\.0\.0\.1/.test(domain) ? '.' + domain : undefined;
}

function clearSession(headers, request, env) {
  const domain = domainFor(request, env);
  for (const name of ['auth_token', 'unifras_user']) {
    addCookie(headers, name, '', request, env, 0);
    if (domain) addCookie(headers, name, '', request, env, 0, domain);
  }
}

export async function startAccountSession(headers, request, env, user) {
  const token = await signAccountToken(user, env.JWT_SECRET);
  const domain = domainFor(request, env);
  // Remove old host-only shadows before setting the domain cookie.
  if (domain) for (const name of ['auth_token', 'unifras_user']) addCookie(headers, name, '', request, env, 0);
  addCookie(headers, 'auth_token', token, request, env, SESSION_SECONDS, domain);
  addCookie(headers, 'unifras_user', JSON.stringify({ name: user.name, email: user.email }), request, env, SESSION_SECONDS, domain);
  return token;
}

export function safeAccountDestination(value, request, env) {
  try {
    const origin = new URL(request.url).origin;
    const url = new URL(value || '/profile', origin);
    const publicHosts = ['unifras.com', 'www.unifras.com', 'cell.unifras.com', 'news.unifras.com', 'market.unifras.com', 'app1.unifras.com'];
    if (url.username || url.password) return '/profile';
    let localCell = false;
    if (env.NODE_ENV !== 'production' && env.URL_PPOB) {
      const configured = new URL(env.URL_PPOB);
      localCell = /^(localhost|127\.0\.0\.1|[\w-]+\.localhost)$/.test(configured.hostname) && url.origin === configured.origin;
    }
    if (url.origin !== origin && !localCell && !(url.protocol === 'https:' && publicHosts.includes(url.hostname) && !url.port)) return '/profile';
    if (url.origin === origin && (/^\/api(?:\/|$)/.test(url.pathname) || ['/login', '/register', '/reset-sandi', '/masuk', '/daftar'].includes(url.pathname.replace(/(?:\.html)?\/$|\.html$/, '')))) return '/profile';
    return url.origin === origin ? url.pathname + url.search + url.hash : url.href;
  } catch { return '/profile'; }
}

async function readBody(request) {
  if (!request.headers.get('Content-Type')?.toLowerCase().startsWith('application/json')) throw fail(415, 'Gunakan format JSON.', 'JSON_REQUIRED');
  const reader = request.body?.getReader();
  if (!reader) throw fail(400, 'Format permintaan tidak valid.', 'INVALID_JSON');
  const chunks = []; let size = 0;
  const deadline = Date.now() + 10_000;
  while (true) {
    let timer;
    let result;
    try {
      result = await Promise.race([reader.read(), new Promise((_, reject) => { timer = setTimeout(() => reject(fail(408, 'Permintaan terlalu lama. Silakan coba lagi.', 'REQUEST_TIMEOUT')), Math.max(1, deadline - Date.now())); })]);
    } catch (error) { reader.cancel().catch(() => {}); throw error; }
    finally { clearTimeout(timer); }
    const { done, value } = result;
    if (done) break;
    size += value.length;
    if (size > MAX_BODY_BYTES) { await reader.cancel(); throw fail(413, 'Ukuran permintaan terlalu besar.', 'BODY_TOO_LARGE'); }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size); let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
  try {
    const value = JSON.parse(new TextDecoder().decode(bytes));
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error();
    return value;
  } catch { throw fail(400, 'Format permintaan tidak valid.', 'INVALID_JSON'); }
}

async function limit(store, keyName, max, seconds) {
  const now = Date.now();
  const record = await store.get(keyName, 'json');
  const current = record?.until > now ? record : { hits: 0, until: now + seconds * 1000 };
  if (current.hits >= max) throw fail(429, 'Terlalu banyak percobaan. Tunggu sebentar lalu coba kembali.', 'RATE_LIMITED');
  current.hits++;
  await store.put(keyName, JSON.stringify(current), { expirationTtl: seconds });
}

function passwordValue(value) {
  if (typeof value !== 'string' || value.length < 8 || value.length > 128) throw fail(400, 'Kata sandi harus terdiri dari 8 sampai 128 karakter.', 'INVALID_PASSWORD');
  return value;
}

function nameValue(value) {
  if (typeof value !== 'string' || value.trim().length < 2 || value.trim().length > 100 || /[\u0000-\u001f]/.test(value)) throw fail(400, 'Nama harus terdiri dari 2 sampai 100 karakter.', 'INVALID_NAME');
  return value.trim();
}

function phoneValue(value = '') {
  if (typeof value !== 'string' || value.length > 20 || !/^[+\d\s()-]*$/.test(value)) throw fail(400, 'Nomor telepon tidak valid.', 'INVALID_PHONE');
  return value.trim();
}

function pictureValue(value) {
  if (value === null) return null;
  if (typeof value !== 'string') throw fail(400, 'Format foto tidak valid.', 'INVALID_PICTURE');
  const match = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
  if (!match) throw fail(400, 'Pilih foto PNG, JPG atau WebP.', 'INVALID_PICTURE');
  let bytes;
  try { bytes = atob(match[2]); } catch { throw fail(400, 'Foto tidak dapat dibaca.', 'INVALID_PICTURE'); }
  if (bytes.length > 256 * 1024) throw fail(413, 'Foto hasil pemrosesan terlalu besar.', 'PICTURE_TOO_LARGE');
  const valid = match[1] === 'png' ? bytes.startsWith('\x89PNG\r\n\x1a\n') : match[1] === 'jpeg' ? bytes.startsWith('\xff\xd8\xff') : bytes.startsWith('RIFF') && bytes.slice(8, 12) === 'WEBP';
  if (!valid) throw fail(400, 'Isi file tidak sesuai format foto.', 'INVALID_PICTURE');
  return value;
}

export async function publicProfile(store, user) {
  const saved = await store.get(`profile:${user.email}`, 'json') || {};
  return { id: user.id, email: user.email, name: saved.name ?? user.name,
    phone: saved.phone ?? user.phone ?? '', picture: saved.picture !== undefined ? saved.picture : user.picture || null,
    role: user.role || 'user', created_at: user.created_at || null };
}

const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
function emailContent(name, content) {
  return `<!doctype html><html lang="id"><body><h1>UNIFRAS</h1><p>Halo ${escape(name || 'Pengguna')},</p>${content}<p>Jangan bagikan tautan atau kode ini. Jika Anda tidak memintanya, abaikan email ini.</p><p>Bantuan: support@unifras.com</p></body></html>`;
}

export async function handleAccountRequest(request, env, options = {}) {
  const url = new URL(request.url), path = url.pathname;
  if (!routes.has(path)) return null;
  try {
    const store = env.UNIFRAS_KV;
    if (!store || !env.JWT_SECRET) throw fail(503, 'Layanan akun belum tersedia. Coba kembali nanti.', 'ACCOUNT_UNAVAILABLE');
    if (!routes.get(path).includes(request.method)) return response({ success: false, message: 'Metode tidak didukung.' }, 405, new Headers({ Allow: routes.get(path).join(', ') }));
    const origin = request.headers.get('Origin');
    if ((request.method !== 'GET' || path === '/api/auth/logout') && ((origin && origin !== url.origin) || request.headers.get('Sec-Fetch-Site') === 'cross-site')) throw fail(403, 'Asal permintaan tidak diizinkan.', 'INVALID_ORIGIN');
    const headers = new Headers();
    const session = () => authenticateAccount(request, env);
    const requiredSession = async () => { const result = await session(); if (!result) throw fail(401, 'Sesi berakhir. Silakan masuk kembali.', 'SESSION_REQUIRED'); return result; };
    if (path === '/api/auth/me') {
      const active = await session();
      return response(active ? { authenticated: true, user: await publicProfile(store, active.user) } : { authenticated: false }, 200, headers);
    }
    if (path === '/api/auth/sso-ticket') {
      const active = await requiredSession();
      return response({ success: true, authenticated: true, sso_token: active.token, user: await publicProfile(store, active.user) });
    }
    if (path === '/api/auth/logout') {
      const active = await session();
      if (active) await store.put(`auth:revoked:${await digest(active.token)}`, '1', { expirationTtl: Math.max(60, Math.ceil(active.claims.exp - Date.now() / 1000)) });
      clearSession(headers, request, env);
      if (request.method === 'GET') { headers.set('Location', '/'); headers.set('Cache-Control', 'private, no-store'); return new Response(null, { status: 303, headers }); }
      return response({ success: true }, 200, headers);
    }
    if (path === '/api/users/profile' && request.method === 'GET') {
      const active = await requiredSession();
      return response({ success: true, profile: await publicProfile(store, active.user) });
    }
    const body = await readBody(request);
    const ip = options.clientIp || request.headers.get('CF-Connecting-IP') || 'local';
    await limit(store, `auth:rate:ip:${path}:${await digest(ip)}`, 60, 600);
    if (path === '/api/auth/register') {
      const email = normalEmail(body.email), password = passwordValue(body.password);
      if (!EMAIL.test(email) || email.length > 254) throw fail(400, 'Alamat email tidak valid.', 'INVALID_EMAIL');
      const name = nameValue(body.name), phone = phoneValue(body.phone);
      if (body.terms !== true) throw fail(400, 'Persetujuan syarat penggunaan diperlukan.', 'CONSENT_REQUIRED');
      await limit(store, `auth:rate:register:${await digest(ip)}`, 10, 3600);
      if (await store.get(`user:${email}`)) throw fail(409, 'Email sudah terdaftar. Silakan masuk.', 'EMAIL_EXISTS');
      const user = { id: `user_${crypto.randomUUID()}`, email, name, phone, password_hash: await hashAccountPassword(password), role: 'user', auth_version: 0, created_at: new Date().toISOString() };
      await store.put(`user:${email}`, JSON.stringify(user));
      await startAccountSession(headers, request, env, user);
      return response({ success: true, redirect: '/profile' }, 200, headers);
    }
    if (path === '/api/auth/login') {
      const email = normalEmail(body.email);
      if (!EMAIL.test(email) || typeof body.password !== 'string' || !body.password || body.password.length > 128) throw fail(400, 'Lengkapi email dan kata sandi yang valid.', 'INVALID_CREDENTIALS');
      const throttle = `auth:rate:login:${await digest(email + ':' + ip)}`;
      await limit(store, throttle, 8, 600);
      await limit(store, `auth:rate:login-account:${await digest(email)}`, 30, 600);
      const user = await store.get(`user:${email}`, 'json');
      if (!user || !await verifyPassword(body.password, user.password_hash, options.legacyVerify)) throw fail(401, 'Email atau kata sandi salah.', 'INVALID_CREDENTIALS');
      if (!user.password_hash.startsWith('pbkdf2:')) { user.password_hash = await hashAccountPassword(body.password); await store.put(`user:${email}`, JSON.stringify(user)); }
      await store.delete(throttle);
      const profile = await publicProfile(store, user);
      const token = await startAccountSession(headers, request, env, { ...user, name: profile.name });
      let redirect = safeAccountDestination(body.redirect, request, env);
      const target = new URL(redirect, url.origin);
      const isCell = target.hostname === 'cell.unifras.com' || (env.NODE_ENV !== 'production' && env.URL_PPOB && target.origin === new URL(env.URL_PPOB).origin);
      if (isCell && target.origin !== url.origin) { target.searchParams.set('sso_token', token); redirect = target.href; }
      return response({ success: true, redirect }, 200, headers);
    }
    if (path === '/api/auth/forgot-password') {
      const email = normalEmail(body.email);
      if (!EMAIL.test(email) || email.length > 254) throw fail(400, 'Alamat email tidak valid.', 'INVALID_EMAIL');
      if (!options.sendEmail || options.emailReady === false) throw fail(503, 'Layanan email belum tersedia. Coba lagi nanti.', 'EMAIL_UNAVAILABLE');
      await limit(store, `auth:rate:reset:${await digest(email)}`, 3, 600);
      const user = await store.get(`user:${email}`, 'json');
      if (user) {
        const token = random(32), tokenKey = `auth:reset:${await digest(token)}`;
        await store.put(tokenKey, JSON.stringify({ email, av: user.auth_version || 0, exp: Date.now() + 3600_000 }), { expirationTtl: 3600 });
        const link = new URL('/reset-sandi', url.origin); link.searchParams.set('token', token);
        try { await options.sendEmail({ kepada: email, subjek: 'Reset Kata Sandi UNIFRAS', expiresAt: Date.now() + 3600_000, html: emailContent(user.name, `<p><a href="${escape(link.href)}">Atur ulang kata sandi</a></p><p>Tautan berlaku 60 menit dan hanya dapat digunakan satu kali.</p>`) }); }
        catch { await store.delete(tokenKey); throw fail(502, 'Email belum dapat dikirim. Coba kembali nanti.', 'EMAIL_DELIVERY_FAILED'); }
      } else {
        // Exercise queue availability for unknown addresses too; a provider/queue
        // outage must not distinguish registered accounts. No email is sent.
        try { await options.sendEmail({ skip: true, expiresAt: Date.now() + 600_000 }); }
        catch { throw fail(502, 'Email belum dapat dikirim. Coba kembali nanti.', 'EMAIL_DELIVERY_FAILED'); }
      }
      return response({ success: true, message: 'Jika email terdaftar, tautan reset akan dikirim. Periksa kotak masuk dan folder spam.' });
    }
    if (path === '/api/auth/reset-password') {
      const password = passwordValue(body.password);
      if (typeof body.token !== 'string' || !/^[a-f0-9]{64}$/.test(body.token)) throw fail(400, 'Tautan reset tidak valid. Minta tautan baru.', 'INVALID_RESET_TOKEN');
      const tokenKey = `auth:reset:${await digest(body.token)}`;
      const record = await store.get(tokenKey, 'json');
      const user = record ? await store.get(`user:${record.email}`, 'json') : null;
      if (!record || record.exp <= Date.now() || !user || record.av !== (user.auth_version || 0)) throw fail(400, 'Tautan reset kedaluwarsa atau sudah digunakan.', 'INVALID_RESET_TOKEN');
      user.password_hash = await hashAccountPassword(password); user.auth_version = (user.auth_version || 0) + 1;
      user.password_changed_at = new Date().toISOString();
      await store.put(`user:${user.email}`, JSON.stringify(user));
      await store.delete(tokenKey); await store.delete(`auth:code:${user.email}`);
      clearSession(headers, request, env);
      return response({ success: true, message: 'Kata sandi diperbarui. Silakan masuk kembali.' }, 200, headers);
    }
    const active = await requiredSession(), user = active.user;
    if (path === '/api/users/profile') {
      const previous = await store.get(`profile:${user.email}`, 'json') || {};
      const updated = { ...previous, ...(body.name !== undefined ? { name: nameValue(body.name) } : {}), ...(body.phone !== undefined ? { phone: phoneValue(body.phone) } : {}), ...(body.picture !== undefined ? { picture: pictureValue(body.picture) } : {}), updated_at: new Date().toISOString() };
      await store.put(`profile:${user.email}`, JSON.stringify(updated));
      const profile = await publicProfile(store, user);
      await startAccountSession(headers, request, env, { ...user, name: profile.name });
      return response({ success: true, profile, message: 'Profil berhasil diperbarui.' }, 200, headers);
    }
    if (path === '/api/auth/send-security-code') {
      if (!options.sendEmail || options.emailReady === false) throw fail(503, 'Layanan email belum tersedia.', 'EMAIL_UNAVAILABLE');
      const throttle = `auth:code-throttle:${user.email}`;
      await limit(store, throttle, 1, 60);
      let number; do { number = crypto.getRandomValues(new Uint32Array(1))[0]; } while (number >= 4294000000);
      const code = String(number % 1000000).padStart(6, '0');
      const nonce = random(16);
      await store.put(`auth:code:${user.email}`, JSON.stringify({ hash: await digest(env.JWT_SECRET + nonce + code), nonce, av: user.auth_version || 0, attempts: 0, exp: Date.now() + 600_000 }), { expirationTtl: 600 });
      try { await options.sendEmail({ kepada: user.email, subjek: 'Kode Verifikasi UNIFRAS', expiresAt: Date.now() + 600_000, html: emailContent(user.name, `<p>Kode verifikasi: <strong>${code}</strong></p><p>Berlaku 10 menit untuk perubahan kata sandi.</p>`) }); }
      catch { await store.delete(`auth:code:${user.email}`); await store.delete(throttle); throw fail(502, 'Kode belum dapat dikirim. Coba kembali nanti.', 'EMAIL_DELIVERY_FAILED'); }
      return response({ success: true, message: 'Pengiriman kode verifikasi dijadwalkan. Periksa email akun Anda.' });
    }
    if (path === '/api/auth/change-password') {
      const password = passwordValue(body.new_password);
      if (typeof body.security_code !== 'string' || !/^\d{6}$/.test(body.security_code)) throw fail(400, 'Masukkan kode verifikasi 6 digit.', 'INVALID_SECURITY_CODE');
      const codeKey = `auth:code:${user.email}`, record = await store.get(codeKey, 'json');
      if (!record || record.exp <= Date.now() || record.av !== (user.auth_version || 0)) throw fail(400, 'Kode kedaluwarsa. Minta kode baru.', 'EXPIRED_SECURITY_CODE');
      if (record.attempts >= 5) throw fail(429, 'Batas percobaan kode tercapai. Minta kode baru.', 'CODE_ATTEMPTS_EXCEEDED');
      record.attempts++;
      if (!equal(await digest(env.JWT_SECRET + record.nonce + body.security_code), record.hash)) { await store.put(codeKey, JSON.stringify(record), { expirationTtl: Math.max(60, Math.ceil((record.exp - Date.now()) / 1000)) }); throw fail(400, 'Kode verifikasi salah. Periksa kembali.', 'INVALID_SECURITY_CODE'); }
      user.password_hash = await hashAccountPassword(password); user.auth_version = (user.auth_version || 0) + 1; user.password_changed_at = new Date().toISOString();
      await store.put(`user:${user.email}`, JSON.stringify(user)); await store.delete(codeKey);
      const profile = await publicProfile(store, user);
      await startAccountSession(headers, request, env, { ...user, name: profile.name });
      return response({ success: true, message: 'Kata sandi diperbarui. Sesi lain pada portal ini perlu masuk kembali.' }, 200, headers);
    }
    return response({ success: false, message: 'Endpoint tidak ditemukan.' }, 404);
  } catch (error) {
    return response({ success: false, code: error.code || 'ACCOUNT_UNAVAILABLE', message: error.status ? error.message : 'Layanan akun mengalami kendala. Coba lagi nanti.' }, error.status || 503);
  }
}
