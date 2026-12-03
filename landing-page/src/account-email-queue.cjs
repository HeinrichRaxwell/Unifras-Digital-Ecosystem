const crypto = require('node:crypto');
function redisConnection(value) {
  const url = new URL(value);
  if (!['redis:', 'rediss:'].includes(url.protocol)) throw new Error('Invalid account queue URL');
  return { host: url.hostname, port: Number(url.port || 6379), username: decodeURIComponent(url.username) || undefined,
    password: decodeURIComponent(url.password) || undefined, db: Number(url.pathname.slice(1) || 0),
    ...(url.protocol === 'rediss:' ? { tls: {} } : {}), maxRetriesPerRequest: null };
}
function createAccountEmailQueue(env) {
  const ready = Boolean(env.ACCOUNT_EMAIL_REDIS_URL && env.RESEND_API_KEY && env.EMAIL_FROM);
  let queue;
  return { ready, async sendEmail(mail) {
    if (!ready) throw new Error('ACCOUNT_EMAIL_UNCONFIGURED');
    if (!queue) {
      const { Queue } = require('bullmq');
      queue = new Queue('landing-account-email', { connection: { ...redisConnection(env.ACCOUNT_EMAIL_REDIS_URL), maxRetriesPerRequest: 1, enableOfflineQueue: false } });
      queue.on('error', () => {});
    }
    let timer;
    try { await Promise.race([queue.waitUntilReady(), new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('ACCOUNT_EMAIL_QUEUE_UNAVAILABLE')), 3500); })]); }
    finally { clearTimeout(timer); }
    const deliveryId = crypto.randomUUID();
    await queue.add('account-email', { ...mail, deliveryId }, { jobId: deliveryId, attempts: 5, backoff: { type: 'exponential', delay: 3000 }, removeOnComplete: true, removeOnFail: { age: 3600, count: 50 } });
  }, async close() { if (queue) await queue.close(); } };
}
module.exports = { createAccountEmailQueue, redisConnection };
