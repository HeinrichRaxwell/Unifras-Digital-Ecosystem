/**
 * Pembatas rute internal: hanya boleh dipanggil oleh layanan/penjadwal kita
 * sendiri, bukan oleh pengguna. Dipakai untuk unggah mutasi bank dan pemicu
 * pencocokan — dua operasi yang langsung menggerakkan saldo.
 *
 * Perbandingan pakai timingSafeEqual, bukan `!==`: perbandingan string biasa
 * berhenti di byte pertama yang beda, jadi waktu eksekusinya membocorkan
 * berapa banyak prefiks yang sudah benar.
 */

const crypto = require('node:crypto');

module.exports = function internalOnly(req, res, next) {
  const rahasia = process.env.INTERNAL_SERVICE_SECRET;

  if (!rahasia) {
    console.error('internalOnly: INTERNAL_SERVICE_SECRET tidak diset — rute internal ditutup');
    return res.status(503).json({ success: false, message: 'Rute internal tidak dikonfigurasi' });
  }

  const dikirim = req.headers['x-internal-secret'];
  if (typeof dikirim !== 'string' || dikirim.length === 0) {
    return res.status(401).json({ success: false, message: 'Tidak diizinkan' });
  }

  const a = Buffer.from(rahasia, 'utf8');
  const b = Buffer.from(dikirim, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return res.status(401).json({ success: false, message: 'Tidak diizinkan' });
  }

  return next();
};
