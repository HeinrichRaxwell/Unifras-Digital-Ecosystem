require('dotenv').config();

/**
 * Middleware Otorisasi Service-to-Service Internal UNIFRAS
 * Melindungi endpoint sensitif (seperti refund/credit wallet) agar hanya dapat dipanggil oleh service internal.
 */
module.exports = (req, res, next) => {
  const isProduction = process.env.NODE_ENV === 'production';
  const expectedSecret = process.env.INTERNAL_SERVICE_SECRET;

  if (isProduction && (!expectedSecret || expectedSecret.trim() === '')) {
    console.error('🚨 CRITICAL SECURITY ERROR: INTERNAL_SERVICE_SECRET wajib diisi di environment produksi!');
    return res.status(500).json({ success: false, message: 'Internal Server Error: Service secret missing' });
  }

  const effectiveSecret = expectedSecret || 'unifras_internal_secret_key_2026';
  const rawHeader = req.headers['x-internal-secret'] || req.headers['authorization'];

  if (!rawHeader || typeof rawHeader !== 'string' || rawHeader.trim() === '') {
    return res.status(401).json({ success: false, message: 'Akses ditolak: Header x-internal-secret wajib diisi' });
  }

  const cleanSecret = rawHeader.replace(/^Bearer\s+/i, '').trim();

  if (cleanSecret !== effectiveSecret) {
    return res.status(401).json({ success: false, message: 'Akses ditolak: Internal secret key tidak sah' });
  }

  next();
};
