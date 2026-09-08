const db = require('../config/database');
const DigiflazzService = require('../services/DigiflazzService');
const registri = require('../payments/registri');
const { STATUS } = require('../payments/kontrak');
const axios = require('axios');

const AUTH_API_URL = process.env.AUTH_API_URL || 'http://127.0.0.1:4000';
const INTERNAL_SERVICE_SECRET = process.env.INTERNAL_SERVICE_SECRET || '';

/* ==========================================================================
   BAGIAN 1 · Pengisian produk (dipakai SEMUA gateway)
   ==========================================================================
   Dulu logika ini terkubur di dalam handler webhook Midtrans, jadi jalur
   pembayaran lain otomatis kehilangan pengisian, refund, dan email struk.
   Sekarang dipisah dan diekspor, sehingga checkout saldo maupun callback
   gateway apa pun memicu perilaku yang sama persis.
   ========================================================================== */

/** Kredit/debit saldo lewat auth-api. Idempoten via reference_id UNIQUE. */
async function ubahSaldo({ userId, amount, referenceId, description }) {
  await axios.post(
    `${AUTH_API_URL}/api/auth/wallets/credit`,
    { userId, amount, referenceId, description },
    { headers: { 'x-internal-secret': INTERNAL_SERVICE_SECRET }, timeout: 10_000 }
  );
}

/** Kirim job email struk. Kegagalan di sini tidak boleh menggagalkan transaksi. */
async function antreEmailStruk(trx, snCode, asal) {
  try {
    const [userRows] = await db.query('SELECT email FROM users.users WHERE id = ?', [trx.user_id]);
    const userEmail = userRows.length > 0 ? userRows[0].email : null;

    if (!userEmail) {
      console.warn(`[${asal}] email user ${trx.user_id} tidak ada, job email dilewati`);
      return;
    }

    const { Queue } = require('bullmq');
    const emailQueue = new Queue('email-notification', {
      connection: {
        host: process.env.REDIS_HOST || '127.0.0.1',
        port: parseInt(process.env.REDIS_PORT || '6379', 10),
      },
    });
    await emailQueue.add('send-receipt', {
      email: userEmail,
      referenceId: trx.reference_id,
      amount: trx.amount,
      productName: trx.product_code,
      targetNumber: trx.target_number,
      snCode,
    });
    await emailQueue.close();
    console.log(`[${asal}] job email struk masuk antrean untuk ${userEmail}`);
  } catch (e) {
    console.error(`[${asal}] antre email galat:`, e.message);
  }
}

/**
 * Eksekusi pengisian ke agregator untuk transaksi yang SUDAH lunas.
 * Aman dipanggil berulang: transaksi yang ppob_status-nya bukan PENDING
 * langsung dilewati.
 *
 * @param {string} transactionId
 * @returns {Promise<{dilewati?:string, ppobStatus?:string, snCode?:string|null}>}
 */
async function prosesPengisian(transactionId) {
  const [rows] = await db.query('SELECT * FROM transactions WHERE id = ?', [transactionId]);
  if (rows.length === 0) return { dilewati: 'transaksi tidak ada' };

  const trx = rows[0];
  if (trx.payment_status !== 'PAID') return { dilewati: `belum lunas (${trx.payment_status})` };
  if (trx.ppob_status !== 'PENDING') return { dilewati: `sudah diproses (${trx.ppob_status})` };

  let hasil = null;
  let ppobStatus = 'PENDING';
  let snCode = null;

  try {
    hasil = await DigiflazzService.topUp(trx.reference_id, trx.product_code, trx.target_number);
    snCode = hasil.sn || null;
    if (hasil.status === 'Sukses') ppobStatus = 'SUCCESS';
    if (hasil.status === 'Gagal') ppobStatus = 'FAILED';
  } catch (e) {
    console.error('Digiflazz API galat:', e.message);
    ppobStatus = 'FAILED';
    hasil = { error: e.message };
  }

  await db.query('UPDATE transactions SET ppob_status = ?, sn_code = ? WHERE id = ?', [
    ppobStatus,
    snCode,
    trx.id,
  ]);

  await db.query(
    `INSERT INTO api_logs (transaction_id, provider, endpoint, request_payload, response_payload)
     VALUES (?, 'DIGIFLAZZ', '/v1/transaction', ?, ?)`,
    [trx.id, JSON.stringify({ refId: trx.reference_id }), JSON.stringify(hasil)]
  );

  if (ppobStatus === 'FAILED') {
    console.log(`pengisian gagal, refund Rp ${trx.amount} ke user ${trx.user_id}`);
    try {
      await ubahSaldo({
        userId: trx.user_id,
        amount: parseFloat(trx.amount),
        referenceId: `REFUND-${trx.reference_id}`,
        description: `Refund pengisian gagal ${trx.reference_id}`,
      });
      await db.query("UPDATE transactions SET refund_status = 'SUCCESS' WHERE id = ?", [trx.id]);
    } catch (e) {
      console.error('refund otomatis gagal:', e.message);
      await db.query("UPDATE transactions SET refund_status = 'FAILED' WHERE id = ?", [trx.id]);
    }
  }

  await antreEmailStruk(trx, snCode, 'pengisian');
  return { ppobStatus, snCode };
}

/* ==========================================================================
   BAGIAN 2 · Webhook pembayaran generik (satu rute untuk semua gateway)
   ==========================================================================
   POST /api/webhook/payment/:gateway

   Rute lama /api/webhook/midtrans dipertahankan sebagai alias supaya
   konfigurasi callback yang sudah terdaftar di dashboard PG tidak langsung
   mati saat deploy.
   ========================================================================== */

exports.handlePaymentWebhook = async (req, res) => {
  const kodeGateway = req.params.gateway;

  let driver;
  try {
    driver = registri.driverCallback(kodeGateway);
  } catch (e) {
    return res.status(e.status || 404).json({ success: false, message: e.message });
  }

  const hasil = driver.verifikasiCallback(req.body, req.headers);

  if (!hasil.sah) {
    /* Alasan ditulis ke log, TIDAK dikembalikan ke pemanggil: memberi tahu
       penyerang mengapa tanda tangannya salah = membantu dia memperbaikinya. */
    console.error(`WEBHOOK DITOLAK [${kodeGateway}]: ${hasil.alasan}`);
    return res.status(403).json({ success: false, message: 'Callback tidak sah' });
  }

  const { referenceId, status, paymentRef } = hasil;
  console.log(`webhook ${kodeGateway}: ${referenceId} -> ${status}`);

  const koneksi = await db.getConnection();
  let idUntukDiisi = null;

  try {
    await koneksi.beginTransaction();

    const [rows] = await koneksi.query(
      'SELECT * FROM transactions WHERE reference_id = ? FOR UPDATE',
      [referenceId]
    );

    if (rows.length === 0) {
      await koneksi.rollback();
      koneksi.release();
      return res.status(404).json({ success: false, message: 'Transaksi tidak ditemukan' });
    }

    const trx = rows[0];

    /* Idempotency: sudah PAID, callback ulang tidak boleh memicu pengisian kedua. */
    if (trx.payment_status === 'PAID') {
      await koneksi.rollback();
      koneksi.release();
      return res.json({ success: true, message: 'Transaksi sudah diproses sebelumnya' });
    }

    /* Guard silang-gateway: callback dari gateway A tidak boleh melunasi
       transaksi yang dibuat lewat gateway B. Tanpa ini, satu gateway yang
       bocor kuncinya bisa melunasi transaksi gateway lain. */
    if (trx.payment_gateway && trx.payment_gateway !== kodeGateway) {
      await koneksi.rollback();
      koneksi.release();
      console.error(
        `WEBHOOK SILANG DITOLAK: ${referenceId} milik ${trx.payment_gateway}, callback dari ${kodeGateway}`
      );
      return res.status(409).json({ success: false, message: 'Gateway tidak cocok' });
    }

    if (status === STATUS.PAID) {
      await koneksi.query(
        "UPDATE transactions SET payment_status = 'PAID', payment_ref = COALESCE(?, payment_ref) WHERE id = ?",
        [paymentRef, trx.id]
      );
      idUntukDiisi = trx.id;
    } else if (status === STATUS.EXPIRED) {
      await koneksi.query("UPDATE transactions SET payment_status = 'EXPIRED' WHERE id = ?", [trx.id]);
    } else if (status === STATUS.FAILED) {
      await koneksi.query("UPDATE transactions SET payment_status = 'FAILED' WHERE id = ?", [trx.id]);
    }

    await koneksi.query(
      `INSERT INTO api_logs (transaction_id, provider, endpoint, request_payload, response_payload)
       VALUES (?, ?, ?, ?, ?)`,
      [
        trx.id,
        kodeGateway,
        `/webhook/payment/${kodeGateway}`,
        JSON.stringify({ referenceId, status }),
        JSON.stringify(req.body ?? {}),
      ]
    );

    await koneksi.commit();
    koneksi.release();
  } catch (error) {
    await koneksi.rollback();
    koneksi.release();
    console.error(`webhook ${kodeGateway} galat (rollback):`, error);
    return res
      .status(500)
      .json({ success: false, message: 'Gagal memproses webhook', error: error.message });
  }

  /* Pengisian di luar transaksi DB — panggilan ke agregator bisa lambat dan
     tidak boleh menahan row lock. Callback dibalas cepat supaya gateway
     tidak menganggapnya timeout lalu mengulang. */
  if (idUntukDiisi) {
    prosesPengisian(idUntukDiisi).catch((e) =>
      console.error(`pengisian ${referenceId} galat:`, e.message)
    );
  }

  return res.json({ success: true, message: `Webhook ${kodeGateway} diproses (${status})` });
};

/** Alias mundur untuk callback yang sudah terdaftar di dashboard Midtrans. */
exports.handleMidtransWebhook = (req, res) => {
  req.params.gateway = 'midtrans';
  return exports.handlePaymentWebhook(req, res);
};

/* ==========================================================================
   BAGIAN 3 · Webhook agregator produk (Digiflazz) — tidak berubah perannya
   ========================================================================== */

exports.handleDigiflazzWebhook = async (req, res) => {
  const payload = req.body.data || req.body;
  const refId = payload.ref_id;
  const status = payload.status;
  const sn = payload.sn && payload.sn.trim() !== '' ? payload.sn : null;
  const rc = payload.rc;

  console.log(`webhook digiflazz: ${refId} -> ${status}, SN ${sn}`);

  if (!refId) {
    return res.status(400).json({ success: false, message: 'ref_id wajib diisi' });
  }

  const koneksi = await db.getConnection();
  let perluRefund = null;
  let trxSukses = null;

  try {
    await koneksi.beginTransaction();

    const [rows] = await koneksi.query(
      'SELECT * FROM transactions WHERE reference_id = ? FOR UPDATE',
      [refId]
    );

    if (rows.length === 0) {
      await koneksi.rollback();
      koneksi.release();
      return res.status(404).json({ success: false, message: 'Transaksi tidak ditemukan' });
    }

    const trx = rows[0];

    if (trx.ppob_status === 'SUCCESS') {
      await koneksi.rollback();
      koneksi.release();
      return res.json({ success: true, message: 'Transaksi sudah SUCCESS (idempotent)' });
    }

    let ppobStatus = 'PENDING';
    if ((status === 'Sukses' || rc === '00') && sn) ppobStatus = 'SUCCESS';
    else if (status === 'Gagal') ppobStatus = 'FAILED';

    const snSah = ppobStatus === 'SUCCESS' ? sn : null;

    await koneksi.query('UPDATE transactions SET ppob_status = ?, sn_code = ? WHERE id = ?', [
      ppobStatus,
      snSah,
      trx.id,
    ]);

    await koneksi.query(
      `INSERT INTO api_logs (transaction_id, provider, endpoint, request_payload, response_payload)
       VALUES (?, 'DIGIFLAZZ', '/v1/webhook', ?, ?)`,
      [trx.id, JSON.stringify({ refId }), JSON.stringify(payload)]
    );

    await koneksi.commit();
    koneksi.release();

    if (ppobStatus === 'FAILED') perluRefund = trx;
    if (ppobStatus === 'SUCCESS') trxSukses = trx;
  } catch (error) {
    await koneksi.rollback();
    koneksi.release();
    console.error('webhook digiflazz galat:', error);
    return res
      .status(500)
      .json({ success: false, message: 'Gagal memproses webhook Digiflazz', error: error.message });
  }

  if (perluRefund) {
    try {
      await ubahSaldo({
        userId: perluRefund.user_id,
        amount: parseFloat(perluRefund.amount),
        referenceId: `REFUND-${perluRefund.reference_id}`,
        description: `Refund pengisian gagal ${perluRefund.reference_id}`,
      });
      await db.query("UPDATE transactions SET refund_status = 'SUCCESS' WHERE id = ?", [
        perluRefund.id,
      ]);
    } catch (e) {
      console.error('refund otomatis gagal:', e.message);
      await db.query("UPDATE transactions SET refund_status = 'FAILED' WHERE id = ?", [
        perluRefund.id,
      ]);
    }
  }

  if (trxSukses) await antreEmailStruk(trxSukses, sn, 'webhook digiflazz');

  return res.json({ success: true, message: 'Webhook Digiflazz diproses' });
};

exports.prosesPengisian = prosesPengisian;
