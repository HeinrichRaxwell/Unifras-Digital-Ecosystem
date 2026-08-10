const db = require('../config/database');
const MidtransService = require('../services/MidtransService');
const DigiflazzService = require('../services/DigiflazzService');
const axios = require('axios');

const AUTH_API_URL = process.env.AUTH_API_URL || 'http://127.0.0.1:4000';

/**
 * 1. MIDTRANS WEBHOOK CALLBACK HANDLER
 * POST /api/webhook/midtrans
 */
exports.handleMidtransWebhook = async (req, res) => {
  const notification = req.body;

  const orderId = notification.order_id;
  const statusCode = notification.status_code;
  const grossAmount = notification.gross_amount;
  const signatureKey = notification.signature_key;
  const transactionStatus = notification.transaction_status;

  console.log(`📩 Midtrans Webhook Received: ${orderId} - Status: ${transactionStatus}`);

  // 1. Verifikasi SHA512 Signature Key (WAJIB KEAMANAN!)
  const isValidSignature = MidtransService.verifySignature(orderId, statusCode, grossAmount, signatureKey);
  if (!isValidSignature) {
    console.error(`🚨 FAKE WEBHOOK ATTACK DETECTED! Signature mismatch for order: ${orderId}`);
    return res.status(403).json({ success: false, message: 'Signature tidak sah!' });
  }

  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    // 2. Cari transaksi di db_ppob.transactions (FOR UPDATE row lock)
    const [transactions] = await connection.query(
      'SELECT * FROM transactions WHERE reference_id = ? FOR UPDATE',
      [orderId]
    );

    if (transactions.length === 0) {
      await connection.rollback();
      connection.release();
      return res.status(404).json({ success: false, message: 'Transaksi tidak ditemukan' });
    }

    const trx = transactions[0];

    // Jika pembayaran sudah bernilai PAID sebelumnya, abaikan (Idempotency)
    if (trx.payment_status === 'PAID') {
      await connection.rollback();
      connection.release();
      return res.json({ success: true, message: 'Transaksi sudah diproses sebelumnya' });
    }

    // 3. Evaluasi Status Pembayaran Midtrans
    if (transactionStatus === 'settlement' || transactionStatus === 'capture') {
      // Update Payment Status -> PAID
      await connection.query(
        'UPDATE transactions SET payment_status = "PAID" WHERE id = ?',
        [trx.id]
      );

      console.log(`✅ Pembayaran PAID untuk ${orderId}. Memulai pengisian Digiflazz...`);

      // 4. Eksekusi Pengisian PPOB ke Digiflazz
      let topupResult = null;
      let ppobStatus = 'PENDING';
      let snCode = null;

      try {
        topupResult = await DigiflazzService.topUp(trx.reference_id, trx.product_code, trx.target_number);
        
        const digiflazzStatus = topupResult.status; // 'Pengisian', 'Sukses', 'Gagal'
        snCode = topupResult.sn || null;

        if (digiflazzStatus === 'Sukses') ppobStatus = 'SUCCESS';
        if (digiflazzStatus === 'Gagal') ppobStatus = 'FAILED';

      } catch (digiErr) {
        console.error('⚠️ Digiflazz API Error:', digiErr.message);
        ppobStatus = 'FAILED';
        topupResult = { error: digiErr.message };
      }

      // Update status PPOB dan serial number
      await connection.query(
        'UPDATE transactions SET ppob_status = ?, sn_code = ? WHERE id = ?',
        [ppobStatus, snCode, trx.id]
      );

      // Catat Audit Log Digiflazz
      await connection.query(
        `INSERT INTO api_logs (transaction_id, provider, endpoint, request_payload, response_payload)
         VALUES (?, 'DIGIFLAZZ', '/v1/transaction', ?, ?)`,
        [trx.id, JSON.stringify({ refId: trx.reference_id }), JSON.stringify(topupResult)]
      );

      // Commit DB Transaction setelah seluruh perubahan data lokal konsisten
      await connection.commit();
      connection.release();

      // Jika Digiflazz FAILED -> Pemicu Auto Refund ke Saldo Wallet Central Brain
      if (ppobStatus === 'FAILED') {
        console.log(`⚠️ Digiflazz Gagal. Memproses Auto-Refund Rp ${trx.amount} ke User ${trx.user_id}`);
        try {
          const INTERNAL_SERVICE_SECRET = process.env.INTERNAL_SERVICE_SECRET || 'unifras_internal_secret_key_2026';
          await axios.post(`${AUTH_API_URL}/api/auth/wallets/credit`, {
            userId: trx.user_id,
            amount: trx.amount,
            referenceId: trx.reference_id
          }, {
            headers: { 'x-internal-secret': INTERNAL_SERVICE_SECRET }
          });


        } catch (refundErr) {
          console.error('❌ Auto-Refund HTTP Call Failed:', refundErr.message);
        }
      }

      // 5. Pemicu Queue Email Struk Transaksi ke User (Secara Dinamis Dari Database db_users)
      try {
        const [userRows] = await db.query(
          'SELECT email FROM db_users.users WHERE id = ?',
          [trx.user_id]
        );

        const userEmail = (userRows.length > 0 && userRows[0].email) ? userRows[0].email : null;

        if (userEmail) {
          const { Queue } = require('bullmq');
          const redisConnection = { host: process.env.REDIS_HOST || '127.0.0.1', port: parseInt(process.env.REDIS_PORT || '6379') };
          const emailQueue = new Queue('email-notification', { connection: redisConnection });
          await emailQueue.add('send-receipt', {
            email: userEmail,
            referenceId: trx.reference_id,
            amount: trx.amount,
            productName: trx.product_code,
            targetNumber: trx.target_number,
            snCode: snCode
          });
          await emailQueue.close();
          console.log(`[Webhook Midtrans] 📧 Job email receipt enqueued to BullMQ for ${userEmail}`);
        } else {
          console.warn(`[Webhook Midtrans] ⚠️ User email tidak ditemukan untuk user_id ${trx.user_id}, job email dilewati dengan aman.`);
        }
      } catch (qErr) {
        console.error('❌ Queue Email Error:', qErr.message);
      }

      return res.json({ success: true, message: 'Midtrans Webhook diproses sukses (PAID)' });

    } else if (transactionStatus === 'expire' || transactionStatus === 'cancel') {
      await connection.query(
        'UPDATE transactions SET payment_status = "EXPIRED" WHERE id = ?',
        [trx.id]
      );
      await connection.commit();
      connection.release();
      return res.json({ success: true, message: 'Transaksi Expired/Cancelled' });

    } else if (transactionStatus === 'deny') {
      await connection.query(
        'UPDATE transactions SET payment_status = "FAILED" WHERE id = ?',
        [trx.id]
      );
      await connection.commit();
      connection.release();
      return res.json({ success: true, message: 'Transaksi Denied' });

    } else {
      await connection.commit();
      connection.release();
      return res.json({ success: true, message: `Status ${transactionStatus} diterima` });
    }

  } catch (error) {
    await connection.rollback();
    connection.release();
    console.error('Midtrans Webhook Error (Transaction Rollback):', error);
    return res.status(500).json({ success: false, message: 'Gagal memproses webhook (Transaction Rollback)', error: error.message });
  }
};

/**
 * 2. DIGIFLAZZ WEBHOOK CALLBACK HANDLER (Async Status & SN Update)
 * POST /api/webhook/digiflazz
 */
exports.handleDigiflazzWebhook = async (req, res) => {
  const payload = req.body.data || req.body;
  const refId = payload.ref_id;
  const status = payload.status; // 'Sukses', 'Gagal', 'Pending'
  const sn = (payload.sn && payload.sn.trim() !== '') ? payload.sn : null;
  const rc = payload.rc;

  console.log(`📩 Digiflazz Webhook Received: Ref ${refId} - Status: ${status}, SN: ${sn}`);

  if (!refId) {
    return res.status(400).json({ success: false, message: 'ref_id wajib diisi' });
  }

  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    const [transactions] = await connection.query(
      'SELECT * FROM transactions WHERE reference_id = ? FOR UPDATE',
      [refId]
    );

    if (transactions.length === 0) {
      await connection.rollback();
      connection.release();
      return res.status(404).json({ success: false, message: 'Transaksi tidak ditemukan' });
    }

    const trx = transactions[0];

    // Status Regression Guard: Jika transaksi sudah SUCCESS, abaikan callback lanjutan (Idempotent)
    if (trx.ppob_status === 'SUCCESS') {
      await connection.rollback();
      connection.release();
      console.log(`ℹ️ Digiflazz Webhook Ignored: Reference ${refId} sudah berstatus SUCCESS.`);
      return res.json({ success: true, message: 'Transaksi sudah berstatus SUCCESS (Idempotent)' });
    }

    let ppobStatus = 'PENDING';
    // HANYA menjadi SUCCESS jika status Sukses DAN Memiliki Serial Number (sn) Asli yang tidak kosong!
    if ((status === 'Sukses' || rc === '00') && sn && sn.trim() !== '') {
      ppobStatus = 'SUCCESS';
    } else if (status === 'Gagal') {
      ppobStatus = 'FAILED';
    } else {
      ppobStatus = 'PENDING';
    }

    const validSn = (ppobStatus === 'SUCCESS') ? sn : null;

    await connection.query(
      'UPDATE transactions SET ppob_status = ?, sn_code = ? WHERE id = ?',
      [ppobStatus, validSn, trx.id]
    );


    await connection.query(
      `INSERT INTO api_logs (transaction_id, provider, endpoint, request_payload, response_payload)
       VALUES (?, 'DIGIFLAZZ', '/v1/webhook', ?, ?)`,
      [trx.id, JSON.stringify({ refId }), JSON.stringify(payload)]
    );

    await connection.commit();
    connection.release();

    // Auto-refund jika status Gagal
    if (ppobStatus === 'FAILED') {
      console.log(`⚠️ Digiflazz Webhook Status Gagal. Memproses Auto-Refund Rp ${trx.amount} ke User ${trx.user_id}`);
      try {
        await axios.post(`${AUTH_API_URL}/api/wallets/credit`, {
          userId: trx.user_id,
          amount: trx.amount,
          referenceId: trx.reference_id
        });
      } catch (refundErr) {
        console.error('❌ Auto-Refund HTTP Call Failed:', refundErr.message);
      }
    }

    // Trigger BullMQ Email Worker if SUCCESS (Dinamis dari db_users)
    if (ppobStatus === 'SUCCESS') {
      try {
        const [userRows] = await db.query(
          'SELECT email FROM db_users.users WHERE id = ?',
          [trx.user_id]
        );
        const userEmail = (userRows.length > 0 && userRows[0].email) ? userRows[0].email : null;

        if (userEmail) {
          const { Queue } = require('bullmq');
          const redisConnection = { host: process.env.REDIS_HOST || '127.0.0.1', port: parseInt(process.env.REDIS_PORT || '6379') };
          const emailQueue = new Queue('email-notification', { connection: redisConnection });
          await emailQueue.add('send-receipt', {
            email: userEmail,
            referenceId: trx.reference_id,
            amount: trx.amount,
            productName: trx.product_code,
            targetNumber: trx.target_number,
            snCode: sn
          });
          await emailQueue.close();
          console.log(`[Digiflazz Webhook] 📧 Job email receipt enqueued to BullMQ for ${userEmail}`);
        } else {
          console.warn(`[Digiflazz Webhook] ⚠️ User email tidak ditemukan untuk user_id ${trx.user_id}`);
        }
      } catch (qErr) {
        console.error('Queue trigger error:', qErr.message);
      }
    }

    return res.json({ success: true, message: 'Digiflazz Webhook diproses' });

  } catch (error) {
    await connection.rollback();
    connection.release();
    console.error('Digiflazz Webhook Error:', error);
    return res.status(500).json({ success: false, message: 'Gagal memproses webhook Digiflazz', error: error.message });
  }
};


