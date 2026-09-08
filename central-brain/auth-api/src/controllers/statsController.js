/**
 * UNIFRAS · Statistik publik (agregat, tanpa data pribadi)
 * ---------------------------------------------------------------------------
 * Dipanggil oleh landing-page lewat `${BRAIN}/api/public/stats`. Sebelum ini
 * endpointnya tidak ada, jadi landing-page selalu membalas
 * `available:false, reason: "brain responded 404"`.
 *
 * Aturan zero-dummy: setiap angka di sini hasil COUNT/SUM nyata dari Postgres.
 * Kalau query gagal, endpoint membalas 503 — TIDAK pernah mengarang angka.
 *
 * Yang TIDAK boleh keluar dari sini: email, nama, nomor telepon, saldo per
 * pengguna, nominal transaksi individual. Hanya hitungan agregat.
 */

const db = require('../config/database');

/* Cache singkat: landing-page sudah punya cache 60 detik sendiri, tapi
   endpoint ini bisa dipanggil beberapa layanan sekaligus. 30 detik cukup
   untuk menahan hujan query COUNT tanpa membuat angka terasa basi. */
const TTL_MS = 30_000;
let cache = { at: 0, body: null };

exports.publicStats = async (_req, res) => {
  const now = Date.now();
  if (cache.body && now - cache.at < TTL_MS) {
    return res.json({ ...cache.body, cached: true });
  }

  try {
    /* Satu query untuk semua agregat: lebih murah daripada 5 round-trip,
       dan semua angka konsisten pada satu titik waktu. */
    const [rows] = await db.query(`
      SELECT
        (SELECT COUNT(*) FROM users.users)                                   AS pengguna,
        (SELECT COUNT(*) FROM ppob.products WHERE status = 'active')         AS produk_aktif,
        (SELECT COUNT(DISTINCT brand) FROM ppob.products WHERE status = 'active') AS brand_aktif,
        (SELECT COUNT(DISTINCT category) FROM ppob.products WHERE status = 'active') AS kategori_aktif,
        (SELECT COUNT(*) FROM ppob.transactions WHERE ppob_status = 'SUCCESS') AS transaksi_sukses,
        (SELECT COUNT(*) FROM ppob.transactions)                              AS transaksi_total,
        (SELECT COUNT(*) FROM ppob.transactions
           WHERE created_at >= NOW() - INTERVAL '24 hours')                   AS transaksi_24j,
        (SELECT MIN(created_at) FROM users.users)                             AS sejak
    `);

    const r = rows[0] || {};
    const n = (v) => (v === null || v === undefined ? 0 : Number(v));

    const sukses = n(r.transaksi_sukses);
    const total = n(r.transaksi_total);

    const body = {
      /* Angka mentah. Frontend yang memutuskan mana yang ditampilkan. */
      pengguna: n(r.pengguna),
      produk_aktif: n(r.produk_aktif),
      brand_aktif: n(r.brand_aktif),
      kategori_aktif: n(r.kategori_aktif),
      transaksi_sukses: sukses,
      transaksi_total: total,
      transaksi_24j: n(r.transaksi_24j),
      /* Rasio keberhasilan hanya bermakna kalau ada transaksi. null, bukan
         100%, saat belum ada satu pun — supaya tidak terbaca sebagai klaim. */
      rasio_sukses: total > 0 ? Number(((sukses / total) * 100).toFixed(1)) : null,
      sejak: r.sejak || null,
      dihitung_pada: new Date().toISOString(),
    };

    cache = { at: now, body };
    return res.json(body);
  } catch (error) {
    console.error('Public Stats Error:', error.message);
    /* 503, bukan 200-dengan-nol: landing-page harus bisa membedakan
       "belum ada data" dari "gagal mengambil data". */
    return res.status(503).json({
      success: false,
      message: 'Statistik publik sementara tidak tersedia',
    });
  }
};
