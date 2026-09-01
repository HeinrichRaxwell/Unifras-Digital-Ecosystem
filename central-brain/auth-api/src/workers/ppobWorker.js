const { Worker, Queue } = require('bullmq');
const axios = require('axios');
const path = require('path');
const DigiflazzService = require(path.resolve(__dirname, '../../../../ppob-service/src/services/DigiflazzService'));
require('dotenv').config({ path: path.join(__dirname, '..', '..', '..', '.env') });

const { buatPool } = require('../../../database/pg-adapter');

const redisConnection = {
  host: process.env.REDIS_HOST || '127.0.0.1',
  port: parseInt(process.env.REDIS_PORT || '6379')
};

const AUTH_API_URL = process.env.AUTH_API_URL || 'http://127.0.0.1:4000';
const INTERNAL_SERVICE_SECRET = process.env.INTERNAL_SERVICE_SECRET || 'unifras_internal_secret_key_2026';

/* Dulu mysql2 ke database `db_ppob`. Kini adapter Postgres ke schema `ppob`.
   search_path juga memuat `users`, jadi query `users.users` tetap sah. */
const dbPpobPool = buatPool({ schema: 'ppob', label: 'ppobWorker (schema ppob)' });

// Queue Producer Export
const ppobQueue = new Queue('ppob-process', { connection: redisConnection });

/**
 * 1. BullMQ Worker: Eksekusi Topup PPOB ke Digiflazz di Background
 */
const ppobWorker = new Worker('ppob-process', async (job) => {
  console.log(`[BullMQ ppobWorker] 🔄 Processing PPOB Job #${job.id}: ${job.name}`);
  const { refId, productCode, targetNumber } = job.data;

  if (!refId || !productCode || !targetNumber) {
    throw new Error('Data job tidak lengkap (refId, productCode, targetNumber)');
  }

  try {
    console.log(`[BullMQ ppobWorker] ⚡ Tembak TopUp API Digiflazz untuk Ref: ${refId}`);
    const result = await DigiflazzService.topUp(refId, productCode, targetNumber);
    console.log(`[BullMQ ppobWorker] ✅ TopUp Digiflazz Response (Job #${job.id}):`, JSON.stringify(result));
    return result;
  } catch (err) {
    console.error(`[BullMQ ppobWorker] ❌ Digiflazz TopUp Error (Job #${job.id}):`, err.response?.data || err.message);
    throw err;
  }
}, {
  connection: redisConnection,
  concurrency: 5
});

ppobWorker.on('completed', (job, result) => {
  console.log(`[BullMQ ppobWorker] 🎉 PPOB Job #${job.id} Status: COMPLETED`);
});

ppobWorker.on('failed', (job, err) => {
  console.error(`[BullMQ ppobWorker] 💥 PPOB Job #${job.id} Status: FAILED - ${err.message}`);
});

/**
 * 2. Digiflazz Status Inquiry / Polling Runner untuk Transaksi PENDING
 * Memeriksa status transaksi PENDING yang sudah dibayar (PAID) secara berkala
 */
async function inquirePendingTransactions() {
  console.log('[ppobWorker Polling] 🔍 Memulai pencarian transaksi PENDING yang sudah PAID...');

  try {
    const [rows] = await dbPpobPool.query(
      `SELECT * FROM transactions 
       WHERE payment_status = 'PAID' AND ppob_status = 'PENDING'
       AND created_at >= NOW() - INTERVAL '24 hours'
       LIMIT 20`
    );

    console.log(`[ppobWorker Polling] Ditemukan ${rows.length} transaksi PENDING untuk di-check.`);

    for (const trxItem of rows) {
      const connection = await dbPpobPool.getConnection();

      try {
        await connection.beginTransaction();

        const [txs] = await connection.query(
          'SELECT * FROM transactions WHERE id = ? FOR UPDATE',
          [trxItem.id]
        );

        if (txs.length === 0) {
          await connection.rollback();
          connection.release();
          continue;
        }

        const trx = txs[0];

        if (trx.ppob_status === 'SUCCESS') {
          await connection.rollback();
          connection.release();
          console.log(`[ppobWorker Polling] ℹ️ Transaksi ${trx.reference_id} sudah SUCCESS. Lewati.`);
          continue;
        }

        console.log(`[ppobWorker Polling] Checking status Digiflazz untuk Ref: ${trx.reference_id}`);
        const statusRes = await DigiflazzService.checkStatus(trx.reference_id, trx.product_code, trx.target_number);

        const status = statusRes.status || 'Gagal';
        const rc = statusRes.rc || '42';
        const message = statusRes.message || 'Gagal memproses transaksi provider';
        const sn = (statusRes.sn && statusRes.sn.trim() !== '') ? statusRes.sn : null;

        let finalPpobStatus = 'PENDING';
        let validSn = null;

        if ((status === 'Sukses' || rc === '00') && sn) {
          finalPpobStatus = 'SUCCESS';
          validSn = sn;
        } else if (status === 'Gagal' || rc === '42') {
          finalPpobStatus = 'FAILED';
          validSn = null;
        } else {
          finalPpobStatus = 'PENDING';
          validSn = null;
        }

        await connection.query(
          `UPDATE transactions 
           SET ppob_status = ?, sn_code = ?, provider_status = ?, provider_rc = ?, provider_message = ?
           WHERE id = ?`,
          [finalPpobStatus, validSn, status, rc, message, trx.id]
        );

        // Audit Log
        await connection.query(
          `INSERT INTO api_logs (transaction_id, provider, endpoint, request_payload, response_payload)
           VALUES (?, 'DIGIFLAZZ', '/v1/transaction/inquiry', ?, ?)`,
          [trx.id, JSON.stringify({ refId: trx.reference_id }), JSON.stringify(statusRes)]
        );

        await connection.commit();
        connection.release();

        console.log(`[ppobWorker Polling] 📝 Transaksi ${trx.reference_id} Persisted -> ppob_status: ${finalPpobStatus}, RC: ${rc}`);

        // Jika status FAILED -> Pemicu Auto-Refund Idempotent ke Saldo Wallet User
        if (finalPpobStatus === 'FAILED') {
          console.log(`[ppobWorker Polling] ⚠️ Transaksi ${trx.reference_id} FAILED. Memproses Auto-Refund...`);
          try {
            const refundRes = await axios.post(`${AUTH_API_URL}/api/auth/wallets/credit`, {
              userId: trx.user_id,
              amount: trx.amount,
              referenceId: trx.reference_id
            }, {
              headers: { 'x-internal-secret': INTERNAL_SERVICE_SECRET }
            });


            await dbPpobPool.query(
              "UPDATE transactions SET refund_status = 'SUCCESS' WHERE id = ?",
              [trx.id]
            );

            console.log(`[ppobWorker Polling] ✅ Auto-Refund SUCCESS untuk Ref ${trx.reference_id}:`, JSON.stringify(refundRes.data));

          } catch (rErr) {
            await dbPpobPool.query(
              "UPDATE transactions SET refund_status = 'FAILED' WHERE id = ?",
              [trx.id]
            );
            console.error(`[ppobWorker Polling] ❌ Auto-Refund Failed untuk Ref ${trx.reference_id}:`, rErr.message);
          }
        }

        // Jika status SUCCESS -> Enqueue Email Struk
        if (finalPpobStatus === 'SUCCESS') {
          try {
            const { emailQueue } = require('./emailWorker');
            const [userRows] = await dbPpobPool.query('SELECT email FROM users.users WHERE id = ?', [trx.user_id]);
            const userEmail = (userRows.length > 0 && userRows[0].email) ? userRows[0].email : null;

            if (userEmail) {
              await emailQueue.add('send-receipt', {
                email: userEmail,
                referenceId: trx.reference_id,
                amount: trx.amount,
                productName: trx.product_code,
                targetNumber: trx.target_number,
                snCode: validSn
              });
            }
          } catch (eErr) {
            console.error('[ppobWorker Polling] Queue Email Error:', eErr.message);
          }
        }

      } catch (inqErr) {
        await connection.rollback();
        connection.release();
        console.error(`[ppobWorker Polling] Error inquiry Ref ${trxItem.reference_id}:`, inqErr.message);
      }
    }

  } catch (err) {
    console.error('[ppobWorker Polling] Database Query Error:', err.message);
  }
}

module.exports = { ppobQueue, ppobWorker, inquirePendingTransactions };
