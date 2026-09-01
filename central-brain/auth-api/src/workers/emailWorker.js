const { Worker, Queue } = require('bullmq');
const axios = require('axios');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '..', '.env') });

const { buatPool } = require('../../../database/pg-adapter');

const redisConnection = {
  host: process.env.REDIS_HOST || '127.0.0.1',
  port: parseInt(process.env.REDIS_PORT || '6379')
};

/* Dulu mysql2 ke database `db_users`. Kini adapter Postgres ke schema `users`;
   antarmukanya identik jadi seluruh query di bawah tak berubah. */
const dbPool = buatPool({ schema: 'users', label: 'emailWorker (schema users)' });

// Queue Producer Export
const emailQueue = new Queue('email-notification', { connection: redisConnection });

/**
 * BullMQ Worker: Kirim Email Struk Transaksi / Notifikasi via Resend API
 * dengan Persistent Email Outbox State Machine (db_users.email_deliveries)
 */
const emailWorker = new Worker('email-notification', async (job) => {
  console.log(`[BullMQ emailWorker] 🔄 Processing Job #${job.id}: ${job.name}`);
  
  const { email, referenceId, amount, productName, targetNumber, snCode } = job.data;

  // 0. VALIDASI ALAMAT EMAIL PENERIMA
  if (!email || typeof email !== 'string' || !email.includes('@')) {
    const errorMsg = `Alamat email penerima tidak valid: "${email}"`;
    console.error(`[BullMQ emailWorker] ❌ ${errorMsg} (Job #${job.id})`);
    throw new Error(errorMsg);
  }

  if (!referenceId) {
    throw new Error('referenceId wajib diisi untuk email job');
  }

  // 1. PERSISTENT OUTBOX STATE MACHINE & STALE LOCK RECOVERY (db_users.email_deliveries)
  const connection = await dbPool.getConnection();

  try {
    await connection.beginTransaction();

    const [rows] = await connection.query(
      'SELECT * FROM email_deliveries WHERE reference_id = ? FOR UPDATE',
      [referenceId]
    );

    let deliveryRecord = null;

    if (rows.length > 0) {
      deliveryRecord = rows[0];

      if (deliveryRecord.status === 'SENT') {
        await connection.commit();
        connection.release();
        console.log(`[BullMQ emailWorker] ℹ️ Email untuk Ref ${referenceId} sudah berstatus SENT (Idempotent Outbox).`);
        return { success: true, message: 'Email sudah terkirim (Idempotent Outbox)', isDuplicate: true, providerMessageId: deliveryRecord.provider_message_id };
      }

      if (deliveryRecord.status === 'PROCESSING') {
        const lockAgeMs = Date.now() - new Date(deliveryRecord.locked_at).getTime();
        if (lockAgeMs < 60000) { // Lock masih aktif (< 60 detik)
          await connection.rollback();
          connection.release();
          console.warn(`[BullMQ emailWorker] ⚠️ Job untuk Ref ${referenceId} sedang diproses oleh worker lain.`);
          return { success: true, message: 'Job sedang diproses worker lain', isDuplicate: true };
        }
        
        // Stale Lock Recovery (> 60 detik): Worker sebelumnya crash di tengah proses!
        console.warn(`[BullMQ emailWorker] 🔄 Stale Lock Recovery active for Ref ${referenceId} (Age: ${Math.round(lockAgeMs/1000)}s). Retrying job...`);
      }

      // Update State -> PROCESSING & Increment attempt count
      await connection.query(
        `UPDATE email_deliveries 
         SET status = 'PROCESSING', attempt_count = attempt_count + 1, locked_at = NOW() 
         WHERE reference_id = ?`,
        [referenceId]
      );

    } else {
      // Record Baru -> Insert PENDING/PROCESSING
      const deliveryId = uuidv4();
      await connection.query(
        `INSERT INTO email_deliveries (id, reference_id, recipient_email, status, attempt_count, locked_at)
         VALUES (?, ?, ?, 'PROCESSING', 1, NOW())`,
        [deliveryId, referenceId, email]
      );
    }

    await connection.commit();
    connection.release();

  } catch (dbErr) {
    await connection.rollback();
    connection.release();
    console.error(`[BullMQ emailWorker] ❌ Database Outbox Error (Job #${job.id}):`, dbErr.message);
    throw dbErr;
  }

  // 2. INTEGRASI RESEND API SUNGGUHAN
  const resendApiKey = process.env.RESEND_API_KEY;
  console.log(`[BullMQ emailWorker] 🔑 API key configured: ${Boolean(resendApiKey)}`);

  if (!resendApiKey) {
    const errorMsg = 'RESEND_API_KEY tidak terkonfigurasi di environment (.env)';
    console.error(`[BullMQ emailWorker] ❌ ${errorMsg}`);
    throw new Error(errorMsg);
  }

  const isFailure = job.data.isFailure || job.data.ppobStatus === 'FAILED';
  const emailSubject = isFailure ? `Notifikasi Transaksi UNIFRAS: ${referenceId}` : `Struk Transaksi UNIFRAS: ${referenceId}`;
  const statusMessage = isFailure 
    ? 'Pembayaran diterima. Pesanan tidak dapat diproses oleh sistem. Dana telah dikembalikan secara otomatis ke saldo wallet Anda.' 
    : 'Terima kasih telah melakukan transaksi pada Ekosistem Digital UNIFRAS!';

  try {
    const response = await axios.post(
      'https://api.resend.com/emails',
      {
        from: 'UNIFRAS <onboarding@resend.dev>',
        to: [email],
        subject: emailSubject,
        html: `
          <div style="font-family: sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 8px;">
            <h2 style="color: ${isFailure ? '#dc2626' : '#2563eb'};">Notifikasi Transaksi UNIFRAS</h2>
            <p>${statusMessage}</p>
            <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
              <tr><td style="padding: 8px; border-bottom: 1px solid #ddd;"><strong>No. Referensi:</strong></td><td style="padding: 8px; border-bottom: 1px solid #ddd;">${referenceId}</td></tr>
              <tr><td style="padding: 8px; border-bottom: 1px solid #ddd;"><strong>Produk:</strong></td><td style="padding: 8px; border-bottom: 1px solid #ddd;">${productName || 'Produk Digital UNIFRAS'}</td></tr>
              <tr><td style="padding: 8px; border-bottom: 1px solid #ddd;"><strong>Nomor Tujuan:</strong></td><td style="padding: 8px; border-bottom: 1px solid #ddd;">${targetNumber || '-'}</td></tr>
              <tr><td style="padding: 8px; border-bottom: 1px solid #ddd;"><strong>Total Pembayaran:</strong></td><td style="padding: 8px; border-bottom: 1px solid #ddd;">Rp ${amount ? parseFloat(amount).toLocaleString('id-ID') : '0'}</td></tr>
              <tr><td style="padding: 8px; border-bottom: 1px solid #ddd;"><strong>Status Transaksi:</strong></td><td style="padding: 8px; border-bottom: 1px solid #ddd;">${isFailure ? 'GAGAL (REFUND DANA SAKTI)' : (snCode || 'SUKSES')}</td></tr>
            </table>
            <p style="margin-top: 20px; color: #666; font-size: 12px;">Pesan ini dikirimkan secara otomatis oleh sistem UNIFRAS.</p>
          </div>
        `
      },

      {
        headers: {
          'Authorization': `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const emailResult = response.data; // { id: "resend_msg_id" }
    
    // Update Outbox -> SENT & Store provider_message_id
    await dbPool.query(
      `UPDATE email_deliveries 
       SET status = 'SENT', provider_message_id = ?, sent_at = NOW(), last_error = NULL 
       WHERE reference_id = ?`,
      [emailResult.id, referenceId]
    );

    console.log(`[BullMQ emailWorker] ✅ Email Struk BERHASIL dikirim ke ${email} (Job #${job.id})`);
    return { success: true, message: `Email terkirim ke ${email}`, providerMessageId: emailResult.id };

  } catch (err) {
    const errorMsg = err.response?.data?.message || err.message;
    console.error(`[BullMQ emailWorker] ❌ Resend API Error (Job #${job.id}):`, errorMsg);

    // Update Outbox -> PENDING / FAILED for retry
    await dbPool.query(
      `UPDATE email_deliveries 
       SET status = CASE WHEN attempt_count >= 3 THEN 'FAILED' ELSE 'PENDING' END, last_error = ? 
       WHERE reference_id = ?`,
      [errorMsg, referenceId]
    );

    throw new Error(`Resend API Dispatch Failed: ${errorMsg}`);
  }
}, {
  connection: redisConnection,
  concurrency: 5
});

emailWorker.on('completed', (job, result) => {
  console.log(`[BullMQ emailWorker] 🎉 Job #${job.id} Status: COMPLETED`);
});

emailWorker.on('failed', (job, err) => {
  console.error(`[BullMQ emailWorker] 💥 Job #${job.id} Status: FAILED - ${err.message}`);
});

module.exports = { emailQueue, emailWorker, dbPool };
