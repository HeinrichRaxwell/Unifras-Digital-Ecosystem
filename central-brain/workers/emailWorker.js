const { Worker, Queue } = require('bullmq');
const axios = require('axios');
require('dotenv').config({ path: '../auth-api/.env' });

/* CATATAN: berkas ini versi LAMA emailWorker (idempotency in-memory Set) dan
   hanya dipakai scratch_test_bullmq.js. Versi produksi yang dipakai auth-api
   adalah auth-api/src/workers/emailWorker.js (outbox persisten di Postgres).
   Impor mysql2 dihapus karena tak pernah dipakai di berkas ini. */

const redisConnection = {
  host: process.env.REDIS_HOST || '127.0.0.1',
  port: parseInt(process.env.REDIS_PORT || '6379')
};

// Queue Producer Export
const emailQueue = new Queue('email-notification', { connection: redisConnection });

// Set level Idempotency: Lacak email referenceId yang sudah terkirim di Redis / In-Memory Set
const sentEmails = new Set();

/**
 * BullMQ Worker: Kirim Email Struk Transaksi / Notifikasi via Resend API
 */
const emailWorker = new Worker('email-notification', async (job) => {
  console.log(`[BullMQ emailWorker] 🔄 Processing Job #${job.id}: ${job.name}`);
  
  const { email, referenceId, amount, productName, targetNumber, snCode } = job.data;

  // 1. IDEMPOTENCY CHECK: Mencegah Pengiriman Email Dobel saat Job Retry!
  if (referenceId && sentEmails.has(referenceId)) {
    console.warn(`[BullMQ emailWorker] ⚠️ IDEMPOTENCY GUARD: Email untuk referenceId ${referenceId} sudah pernah terkirim sebelumnya.`);
    return { success: true, message: 'Email sudah terkirim (Idempotent)', isDuplicate: true };
  }

  // 2. Integrasi Resend API / Fallback Transaksional Struk Email
  const resendApiKey = process.env.RESEND_API_KEY || 're_sandbox_example';

  try {
    let emailResult = null;

    if (process.env.RESEND_API_KEY) {
      const response = await axios.post(
        'https://api.resend.com/emails',
        {
          from: 'UNIFRAS <no-reply@domainanda.com>',
          to: [email],
          subject: `Struk Pembayaran UNIFRAS: ${referenceId}`,
          html: `
            <div style="font-family: sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 8px;">
              <h2>Struk Transaksi UNIFRAS</h2>
              <p>Terima kasih telah melakukan pembelian di UNIFRAS Ekosistem!</p>
              <ul>
                <li><strong>No. Referensi:</strong> ${referenceId}</li>
                <li><strong>Produk:</strong> ${productName || 'Produk Digital'}</li>
                <li><strong>Tujuan:</strong> ${targetNumber || '-'}</li>
                <li><strong>Total Bayar:</strong> Rp ${amount ? parseFloat(amount).toLocaleString('id-ID') : '0'}</li>
                <li><strong>SN / Token:</strong> ${snCode || 'Sukses'}</li>
              </ul>
              <p>Salam hangat,<br><strong>Tim UNIFRAS Digital Ecosystem</strong></p>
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
      emailResult = response.data;
    } else {
      // Mock simulation mode bila RESEND_API_KEY belum terpasang di dev
      console.log(`[BullMQ emailWorker] 📧 MOCK RESEND EMAIL SENT TO ${email} FOR REF ${referenceId}`);
      emailResult = { id: `msg_${Date.now()}`, status: 'sent_simulated' };
    }

    // Catat referenceId ke Sent Set Idempotency Guard
    if (referenceId) {
      sentEmails.add(referenceId);
    }

    console.log(`[BullMQ emailWorker] ✅ Email Struk BERHASIL dikirim ke ${email} (Job #${job.id})`);
    return { success: true, message: `Email terkirim ke ${email}`, emailResult };

  } catch (err) {
    console.error(`[BullMQ emailWorker] ❌ Gagal mengirim email (Job #${job.id}):`, err.response?.data || err.message);
    throw err;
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

module.exports = { emailQueue, emailWorker };
