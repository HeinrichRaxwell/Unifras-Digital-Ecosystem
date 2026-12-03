require('dotenv').config();
const { Worker } = require('bullmq');
const { redisConnection } = require('../src/account-email-queue.cjs');
if (!process.env.ACCOUNT_EMAIL_REDIS_URL || !process.env.RESEND_API_KEY || !process.env.EMAIL_FROM) throw new Error('Configure ACCOUNT_EMAIL_REDIS_URL, RESEND_API_KEY and EMAIL_FROM first.');
const delivery = import('../src/account-delivery.mjs');
const worker = new Worker('landing-account-email', async job => (await delivery).deliverAccountEmail(process.env, job.data), {
  connection: redisConnection(process.env.ACCOUNT_EMAIL_REDIS_URL), concurrency: 2,
});
worker.on('error', () => console.error('[account-email] Queue connection failed.'));
worker.on('failed', () => console.error('[account-email] Delivery attempt failed.'));
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, async () => { await worker.close(); process.exit(0); });
