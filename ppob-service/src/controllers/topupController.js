/**
 * Controller top-up saldo lewat mutasi bank + kode unik.
 * Logika sebenarnya ada di ../payments/topup-mutasi.js; berkas ini hanya
 * lapisan HTTP.
 */

const topup = require('../payments/topup-mutasi');
const db = require('../config/database');

/**
 * POST /api/topup/request   { amount }
 * Mengembalikan nominal-yang-harus-ditransfer (sudah termasuk kode unik).
 */
exports.buatPermintaan = async (req, res) => {
  try {
    const hasil = await topup.buatPermintaan({
      userId: req.user.id,
      amount: req.body.amount,
    });
    return res.status(201).json({ success: true, topup: hasil });
  } catch (e) {
    return res
      .status(e.status || 500)
      .json({ success: false, message: e.message, code: e.kodeGalat || null });
  }
};

/** GET /api/topup/requests — riwayat permintaan top-up milik user sendiri. */
exports.daftarPermintaan = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT id, reference_id, amount_requested, unique_code, amount_expected,
              bank_code, bank_account_no, bank_account_name, status,
              matched_at, expires_at, created_at
       FROM users.topup_requests
       WHERE user_id = ?
       ORDER BY created_at DESC
       LIMIT 50`,
      [req.user.id]
    );
    return res.json({ success: true, requests: rows });
  } catch (e) {
    return res.status(500).json({ success: false, message: e.message });
  }
};

/**
 * POST /api/internal/mutasi   { mutations: [...] }
 * Menerima baris rekening koran. Idempoten per (bank, rekening, ref).
 */
exports.unggahMutasi = async (req, res) => {
  const daftar = Array.isArray(req.body.mutations) ? req.body.mutations : [];
  if (daftar.length === 0) {
    return res.status(400).json({ success: false, message: 'mutations wajib berupa array tak kosong' });
  }

  const ringkasan = { baru: 0, sudah_ada: 0, galat: 0, pesan: [] };

  for (const m of daftar) {
    if (!m.bank_code || !m.account_no || !m.mutation_ref || m.amount == null || !m.value_date) {
      ringkasan.galat++;
      ringkasan.pesan.push(`baris tidak lengkap: ${JSON.stringify(m).slice(0, 120)}`);
      continue;
    }
    try {
      const h = await topup.catatMutasi(m);
      ringkasan[h]++;
    } catch (e) {
      ringkasan.galat++;
      ringkasan.pesan.push(`${m.mutation_ref}: ${e.message}`);
    }
  }

  return res.json({ success: true, ringkasan });
};

/** POST /api/internal/mutasi/cocokkan — jalankan pencocokan + kredit saldo. */
exports.cocokkan = async (req, res) => {
  try {
    const kedaluwarsa = await topup.kedaluwarsakan();
    const hasil = await topup.cocokkan({ batas: req.body.batas || 200 });
    return res.json({ success: true, dikedaluwarsakan: kedaluwarsa, ...hasil });
  } catch (e) {
    return res.status(500).json({ success: false, message: e.message });
  }
};
