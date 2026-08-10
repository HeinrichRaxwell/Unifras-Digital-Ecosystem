const axios = require('axios');
require('dotenv').config();

const AUTH_API_URL = process.env.AUTH_API_URL || 'http://127.0.0.1:4000';

/**
 * Shared SSO Middleware: Verifikasi kuki auth_token ke Central Brain
 */
async function verifySSO(req, res, next) {
  const token = req.cookies.auth_token || req.headers['authorization']?.replace('Bearer ', '');

  if (!token) {
    if (req.xhr || req.headers.accept?.indexOf('json') > -1) {
      return res.status(401).json({ success: false, message: 'Belum login (Sesi SSO tidak ditemukan)' });
    }
    return res.redirect('https://domainanda.com/login?redirect=' + encodeURIComponent(req.originalUrl));
  }

  try {
    // Tembak HTTP POST ke Central Brain Auth API di port 4000
    const response = await axios.post(`${AUTH_API_URL}/api/auth/verify`, { token });

    if (response.data && response.data.valid) {
      req.user = response.data.user; // { id, name, email, role }
      return next();
    } else {
      return res.status(401).json({ success: false, message: 'Sesi SSO tidak valid' });
    }
  } catch (error) {
    console.error('SSO Verification Error:', error.message);
    const cookieDomain = process.env.COOKIE_DOMAIN || '.domainlokal.test';
    res.clearCookie('auth_token', { domain: cookieDomain });
    return res.status(401).json({ success: false, message: 'Otentikasi SSO gagal' });
  }
}

module.exports = verifySSO;
