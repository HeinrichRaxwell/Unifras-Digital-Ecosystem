import { handleAccountRequest, authenticateAccount, publicProfile } from '../../../landing-page/src/account-api.mjs';
import { deliverAccountEmail } from '../../../landing-page/src/account-delivery.mjs';

/* A single account coordinator provides consistent session versions, reset
 * consumption and rate limits. KV is read only for lazy legacy migration.
 * Public assets/catalogue still use KV normally; no cross-service DB access. */
export class LandingAccounts {
  constructor(state, env) {
    this.state = state; this.env = env; this.tail = Promise.resolve();
    const storage = state.storage;
    const write = async (key, text, expiresAt = null) => storage.transaction(async txn => {
      const previous = await txn.get(`meta:${key}`);
      const chunks = Math.ceil(text.length / 24000) || 1;
      for (let i = 0; i < chunks; i++) await txn.put(`part:${key}:${i}`, text.slice(i * 24000, (i + 1) * 24000));
      for (let i = chunks; i < (previous?.chunks || 0); i++) await txn.delete(`part:${key}:${i}`);
      await txn.put(`meta:${key}`, { chunks, expiresAt });
    });
    this.store = {
      get: async (key, type) => {
        let meta = await storage.get(`meta:${key}`);
        if (!meta && /^(user|profile):/.test(key)) {
          if (!env.UNIFRAS_KV) throw new Error('Legacy account storage unavailable');
          const original = await env.UNIFRAS_KV.get(key);
          // Persist misses as well, so a deleted identity cannot reappear.
          await write(key, original ?? 'null');
          meta = await storage.get(`meta:${key}`);
        }
        if (!meta || (meta.expiresAt && meta.expiresAt <= Date.now())) return null;
        const keys = Array.from({ length: meta.chunks }, (_, i) => `part:${key}:${i}`);
        const parts = await storage.get(keys);
        if (keys.some(key => !parts.has(key))) throw new Error('Incomplete account storage');
        const text = keys.map(key => parts.get(key)).join('');
        return text === 'null' ? null : type === 'json' ? JSON.parse(text) : text;
      },
      put: (key, text, options = {}) => write(key, text, options.expirationTtl ? Date.now() + options.expirationTtl * 1000 : null),
      delete: key => write(key, 'null', /^(user|profile):/.test(key) ? null : Date.now() + 60000),
    };
  }
  serial(action) {
    const result = this.tail.then(action);
    this.tail = result.catch(() => {});
    return result;
  }
  async fetch(request) {
    return this.serial(async () => {
      const env = { ...this.env, UNIFRAS_KV: this.store };
      try {
        if (new URL(request.url).pathname === '/__account-session') {
          const active = await authenticateAccount(request, env);
          return Response.json(active ? { token: active.token, user: await publicProfile(this.store, active.user) } : null, { headers: { 'Cache-Control': 'private, no-store' } });
        }
        const result = await handleAccountRequest(request, env, {
          emailReady: Boolean(env.RESEND_API_KEY && env.EMAIL_FROM),
          sendEmail: async mail => {
            const deliveryId = crypto.randomUUID();
            await this.state.storage.put(`outbox:${deliveryId}`, { ...mail, deliveryId, attempts: 0, nextAt: Date.now() });
            try { await this.state.storage.setAlarm(Date.now() + 100); }
            catch (error) { await this.state.storage.delete(`outbox:${deliveryId}`); throw error; }
          },
        });
        if (!await this.state.storage.getAlarm()) await this.state.storage.setAlarm(Date.now() + 3600_000);
        return result || new Response(null, { status: 404 });
      } catch {
        return Response.json({ success: false, message: 'Layanan akun belum tersedia.' }, { status: 503, headers: { 'Cache-Control': 'private, no-store' } });
      }
    });
  }
  async alarm() {
    const storage = this.state.storage;
    let nextAt = Date.now() + 3600_000;
    // Provider latency must not hold the account request lock.
    for (const [key, mail] of await storage.list({ prefix: 'outbox:', limit: 10 })) {
      if (mail.expiresAt <= Date.now()) { await storage.delete(key); continue; }
      if (mail.nextAt > Date.now()) { nextAt = Math.min(nextAt, mail.nextAt); continue; }
      try { await deliverAccountEmail(this.env, mail); await storage.delete(key); }
      catch {
        mail.attempts++;
        if (mail.attempts >= 5) { await storage.delete(key); console.error('[account-email] Delivery retries exhausted.'); }
        else {
          mail.nextAt = Date.now() + Math.min(60000, 3000 * 2 ** mail.attempts);
          await storage.put(key, mail); nextAt = Math.min(nextAt, mail.nextAt);
        }
      }
    }
    return this.serial(async () => {
      // Storage alarms also reap expired rate limits, codes and revocations.
      let startAfter;
      do {
        const entries = await storage.list({ prefix: 'meta:', limit: 128, ...(startAfter ? { startAfter } : {}) });
        if (!entries.size) break;
        for (const [key, meta] of entries) {
          startAfter = key;
          if (meta.expiresAt && meta.expiresAt <= Date.now()) {
            const valueKey = key.slice(5);
            await storage.delete([key, ...Array.from({ length: meta.chunks }, (_, i) => `part:${valueKey}:${i}`)]);
          }
        }
        if (entries.size < 128) break;
      } while (true);
      if ((await storage.list({ prefix: 'outbox:', limit: 1 })).size) nextAt = Math.min(nextAt, Date.now() + 6000);
      const scheduled = await storage.getAlarm();
      await storage.setAlarm(Math.min(nextAt, scheduled || nextAt));
    });
  }
}

export function accountCoordinator(env) {
  if (!env.ACCOUNTS) throw new Error('Account coordinator not configured');
  return env.ACCOUNTS.get(env.ACCOUNTS.idFromName('landing-accounts-v1'));
}
export async function workerAccountSession(request, env) {
  const url = new URL(request.url); url.pathname = '/__account-session'; url.search = '';
  const response = await accountCoordinator(env).fetch(new Request(url, { headers: request.headers }));
  if (!response.ok) throw new Error('Account session unavailable');
  return response.json();
}
