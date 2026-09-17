const axios = require('axios');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const AUTH_API_URL = process.env.AUTH_API_URL || 'http://127.0.0.1:4000';
const JWT_SECRET = process.env.JWT_SECRET || 'unifras-canonical-jwt-secret-2026';
const URL_MASUK = process.env.URL_MASUK || 'http://localhost:3001/login';

/** Atribut kuki harus identik dengan yang dipakai Central Brain saat menulis,
 *  kalau tidak penghapusan sesi tidak berefek di peramban. */
function opsiKuki() {
  const domain = (process.env.COOKIE_DOMAIN || '').trim();
  const layakDomain = domain && !/localhost|127\.0\.0\.1/.test(domain) && domain.includes('.');
  return { httpOnly: true, sameSite: 'lax', path: '/', ...(layakDomain ? { domain } : {}) };
}

/** Apakah pemanggil mengharapkan JSON (fetch/XHR) atau sebuah halaman? */
function mintaJson(req) {
  return (
    req.xhr ||
    (req.originalUrl && req.originalUrl.startsWith('/api')) ||
    (req.baseUrl && req.baseUrl.startsWith('/api')) ||
    (req.path && req.path.startsWith('/api')) ||
    (req.headers.accept || '').includes('json')
  );
}

/**
 * Verifikasi kuki `auth_token` ke Central Brain.
 *
 * Perilaku saat sesi tidak ada:
 *   - permintaan API  -> 401 JSON (klien yang memutuskan tampilannya)
 *   - permintaan HTML -> redirect ke halaman masuk + ?redirect=<tujuan>
 */
async function verifySSO(req, res, next) {
  const token = req.cookies.auth_token || req.headers.authorization?.replace('Bearer ', '');

  if (!token) {
    if (mintaJson(req)) {
      return res
        .status(401)
        .json({ success: false, message: 'Belum masuk.', code: 'BELUM_MASUK' });
    }
    return res.redirect(`${URL_MASUK}?redirect=${encodeURIComponent(alamatPenuh(req))}`);
  }

  // 1. Verifikasi Kriptografis JWT Lokal Langsung (< 1ms, Tanpa Latensi Jaringan — ADR D8)
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded && decoded.id) {
      req.user = {
        id: decoded.id,
        name: decoded.name,
        email: decoded.email,
        picture: decoded.picture || null,
        role: decoded.role || 'user',
      };
      return next();
    }
  } catch (_jwtErr) {
    // Jika JWT gagal secara lokal, periksa apakah ada server pusat sebelum menolak
  }

  try {
    const response = await axios.post(
      `${AUTH_API_URL}/api/auth/verify`,
      { token },
      { timeout: 2000 }
    );

    if (response.data && response.data.valid) {
      req.user = response.data.user; // { id, name, email, role }
      return next();
    }

    res.clearCookie('auth_token', opsiKuki());
    if (mintaJson(req)) {
      return res
        .status(401)
        .json({ success: false, message: 'Sesi sudah tidak berlaku.', code: 'SESI_HABIS' });
    }
    return res.redirect(`${URL_MASUK}?redirect=${encodeURIComponent(alamatPenuh(req))}`);
  } catch (error) {
    res.clearCookie('auth_token', opsiKuki());
    if (mintaJson(req)) {
      return res.status(401).json({ success: false, message: 'Token otentikasi tidak valid.', code: 'TOKEN_INVALID' });
    }
    return res.redirect(`${URL_MASUK}?redirect=${encodeURIComponent(alamatPenuh(req))}`);
  }
}

/**
 * Verifikasi kuki `auth_token` ke Central Brain secara opsional.
 * Jika pengguna memiliki sesi valid -> req.user terisi.
 * Jika tamu / tanpa sesi -> req.user = null, tetap lanjut (next()).
 */
async function optionalAuth(req, res, next) {
  const token = req.cookies.auth_token || req.headers.authorization?.replace('Bearer ', '');

  if (!token) {
    req.user = null;
    return next();
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded && decoded.id) {
      req.user = {
        id: decoded.id,
        name: decoded.name,
        email: decoded.email,
        picture: decoded.picture || null,
        role: decoded.role || 'user',
      };
      return next();
    }
  } catch (_err) {}

  req.user = null;
  return next();
}

function alamatPenuh(req) {
  const proto = req.headers['x-forwarded-proto'] || req.protocol;
  return `${proto}://${req.get('host')}${req.originalUrl}`;
}

module.exports = verifySSO;
module.exports.optionalAuth = optionalAuth;
module.exports.opsiKuki = opsiKuki;

