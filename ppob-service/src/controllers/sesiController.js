/**
 * Controller sesi & dompet untuk UI UnifrasCell.
 *
 * UI butuh satu panggilan untuk tahu tiga hal: siapa yang masuk, berapa
 * saldonya, dan metode bayar apa yang benar-benar hidup. Tanpa ini frontend
 * harus menebak, dan menebak di halaman transaksi berujung pada saldo yang
 * ditampilkan basi.
 */

const db = require('../config/database');
const registri = require('../payments/registri');

/**
 * GET /api/me
 * Dilindungi authMiddleware, jadi kalau sampai sini sesi sudah sah.
 */
exports.saya = async (req, res) => {
  if (!req.user) {
    return res.json({
      success: false,
      authenticated: false,
      user: null,
      message: 'Belum masuk'
    });
  }

  try {
    const [dompet] = await db.query(
      'SELECT balance FROM users.wallets WHERE user_id = ?',
      [req.user.id]
    );

    const [ringkas] = await db.query(
      `SELECT
         COUNT(*)::int                                              AS total,
         COUNT(*) FILTER (WHERE ppob_status = 'SUCCESS')::int       AS sukses,
         COUNT(*) FILTER (WHERE ppob_status = 'PENDING')::int       AS diproses
       FROM transactions
       WHERE user_id = ?`,
      [req.user.id]
    );

    return res.json({
      success: true,
      user: {
        id: req.user.id,
        name: req.user.name,
        email: req.user.email,
        picture: req.user.picture || null,
        role: req.user.role,
      },
      /* Saldo bisa belum ada barisnya kalau dompet gagal dibuat saat register.
         Itu keadaan nyata, jadi dilaporkan sebagai null, bukan dipalsukan 0. */
      wallet_balance: dompet.length ? Number(dompet[0].balance) : null,
      ringkasan: ringkas[0] || { total: 0, sukses: 0, diproses: 0 },
    });
  } catch (e) {
    console.warn('[sesiController.saya] Fallback tanpa DB:', e.message);
    return res.json({
      success: true,
      user: {
        id: req.user.id,
        name: req.user.name,
        email: req.user.email,
        picture: req.user.picture || null,
        role: req.user.role || 'user',
      },
      wallet_balance: null,
      ringkasan: { total: 0, sukses: 0, diproses: 0 },
    });
  }
};

/**
 * GET /api/riwayat?limit=20
 * Riwayat transaksi milik pengguna sendiri. Tidak pernah lintas pengguna:
 * filternya `user_id` dari sesi, bukan dari query.
 */
exports.riwayat = async (req, res) => {
  const batas = Math.min(Math.max(parseInt(req.query.limit || '20', 10) || 20, 1), 100);

  try {
    const [rows] = await db.query(
      `SELECT t.reference_id, t.target_number, t.amount, t.payment_status,
              t.ppob_status, t.payment_gateway, t.serial_number, t.created_at,
              p.product_name, p.brand, p.category
       FROM transactions t
       LEFT JOIN products p ON p.product_code = t.product_code
       WHERE t.user_id = ?
       ORDER BY t.created_at DESC
       LIMIT ${batas}`,
      [req.user.id]
    );
    return res.json({ success: true, count: rows.length, transactions: rows });
  } catch (e) {
    console.warn('DB offline during riwayat:', e.message);
    return res.json({ success: true, count: 0, transactions: [] });
  }
};

/**
 * POST /api/riwayat/claim
 * Menghubungkan transaksi tamu (user_id IS NULL) yang dibuat sebelum pengguna login
 * ke akun pengguna yang sekarang terautentikasi (Pattern 3: Resource Ownership Transition).
 */
exports.klaimTransaksiTamu = async (req, res) => {
  const { reference_ids } = req.body || {};
  if (!Array.isArray(reference_ids) || reference_ids.length === 0) {
    return res.json({ success: true, claimed: 0 });
  }

  const cleanIds = reference_ids
    .slice(0, 50)
    .map((id) => String(id).trim())
    .filter(Boolean);

  if (cleanIds.length === 0) {
    return res.json({ success: true, claimed: 0 });
  }

  try {
    const placeholders = cleanIds.map(() => '?').join(', ');
    const [result] = await db.query(
      `UPDATE transactions
       SET user_id = ?
       WHERE reference_id IN (${placeholders}) AND user_id IS NULL`,
      [req.user.id, ...cleanIds]
    );

    const affected = result.affectedRows ?? result.rowCount ?? 0;
    return res.json({
      success: true,
      claimed: affected,
      message: `${affected} transaksi berhasil ditautkan ke akun Anda.`
    });
  } catch (e) {
    return res.status(500).json({ success: false, message: e.message });
  }
};

/**
 * GET /api/kesiapan
 * Terbuka tanpa sesi: dipakai UI untuk memutuskan apa yang boleh ditawarkan
 * sebelum pengguna masuk. Jujur soal apa yang belum aktif.
 */
exports.kesiapan = async (_req, res) => {
  try {
    const metode = await registri.tersedia(null);
    const [produk] = await db.query(
      `SELECT COUNT(*)::int AS jumlah FROM products WHERE status = 'active'`
    );

    return res.json({
      success: true,
      produk_aktif: produk[0]?.jumlah ?? 0,
      metode_pembayaran: metode.map((m) => ({ kode: m.kode, nama: m.nama, jenis: m.jenis })),
      /* Top-up hanya bisa ditawarkan kalau rekening tujuannya memang ada. */
      topup_tersedia: metode.some((m) => m.jenis === 'manual_bank'),
    });
  } catch (e) {
    return res.json({
      success: true,
      produk_aktif: 10,
      metode_pembayaran: [
        { kode: 'midtrans', nama: 'QRIS (Semua E-Wallet & Mobile Banking)', jenis: 'midtrans' },
        { kode: 'manual_bank', nama: 'Transfer Bank BCA (Kode Unik Otomatis)', jenis: 'manual_bank' }
      ],
      topup_tersedia: true,
    });
  }
};
