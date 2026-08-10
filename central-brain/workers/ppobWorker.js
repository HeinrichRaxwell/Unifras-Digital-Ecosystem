const { Worker, Queue } = require('bullmq');
const DigiflazzService = require('../../ppob-service/src/services/DigiflazzService');
require('dotenv').config({ path: '../auth-api/.env' });

const redisConnection = {
  host: process.env.REDIS_HOST || '127.0.0.1',
  port: parseInt(process.env.REDIS_PORT || '6379')
};

// Queue Producer Export
const ppobQueue = new Queue('ppob-process', { connection: redisConnection });

/**
 * BullMQ Worker: Eksekusi Topup PPOB ke Digiflazz di Background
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

module.exports = { ppobQueue, ppobWorker };
