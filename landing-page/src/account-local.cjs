/* Local adapter. Existing account/profile files are retained; no default users.
 * One Node process owns this directory. Production multi-process storage belongs
 * in Central Brain, not a shared network folder. */
const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');

function createLocalAccounts({ dataDir, secret, cookieDomain = '', sendEmail, emailReady = false, nodeEnv = 'development', cellUrl = 'http://cell.localhost' }) {
  const core = import('./account-api.mjs');
  let tail = Promise.resolve();
  function exclusive(action) {
    const result = tail.then(action);
    tail = result.catch(() => {});
    return result;
  }
  async function read(file) {
    try {
      const value = JSON.parse(await fs.readFile(path.join(dataDir, file), 'utf8'));
      if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Invalid account storage');
      return value;
    } catch (error) { if (error.code === 'ENOENT') return {}; throw error; }
  }
  async function write(file, data) {
    await fs.mkdir(dataDir, { recursive: true });
    const target = path.join(dataDir, file);
    const temp = `${target}.${crypto.randomUUID()}.tmp`;
    try {
      await fs.writeFile(temp, JSON.stringify(data), { encoding: 'utf8', mode: 0o600 });
      await fs.rename(temp, target);
    } finally { await fs.rm(temp, { force: true }); }
  }
  const address = key => key.startsWith('user:') ? ['users-auth.json', key.slice(5), true]
    : key.startsWith('profile:') ? ['user-profiles.json', key.slice(8), true]
      : ['auth-state.json', key, false];
  const store = {
    async get(key, type) {
      const [file, id, legacy] = address(key), db = await read(file);
      const record = Object.hasOwn(db, id) ? db[id] : null;
      if (record == null || (!legacy && record.expiresAt && record.expiresAt <= Date.now())) return null;
      const text = legacy ? JSON.stringify(record) : record.value;
      return type === 'json' ? JSON.parse(text) : text;
    },
    async put(key, value, options = {}) {
      const [file, id, legacy] = address(key), db = await read(file);
      // Reap expired transient keys on writes so rate-limit state stays bounded.
      if (!legacy) for (const [name, record] of Object.entries(db)) if (record.expiresAt && record.expiresAt <= Date.now()) delete db[name];
      Object.defineProperty(db, id, { configurable: true, enumerable: true, writable: true,
        value: legacy ? JSON.parse(value) : { value, expiresAt: options.expirationTtl ? Date.now() + options.expirationTtl * 1000 : null } });
      await write(file, db);
    },
    async delete(key) {
      const [file, id] = address(key), db = await read(file);
      delete db[id]; await write(file, db);
    },
  };
  const env = { JWT_SECRET: secret, COOKIE_DOMAIN: cookieDomain, UNIFRAS_KV: store, NODE_ENV: nodeEnv, URL_PPOB: cellUrl };
  const options = { sendEmail, emailReady, legacyVerify(password, stored) {
    if (!/^[a-f0-9]{32}:[a-f0-9]{128}$/.test(stored)) return false;
    const [salt, hash] = stored.split(':');
    return new Promise((resolve, reject) => crypto.scrypt(password, salt, 64, (error, actual) => {
      if (error) reject(error); else resolve(crypto.timingSafeEqual(Buffer.from(hash, 'hex'), actual));
    }));
  } };
  function toRequest(req, includeBody = true) {
    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) if (value != null) headers.set(key, Array.isArray(value) ? value.join(', ') : value);
    return new Request(`${req.protocol}://${req.get('host')}${req.originalUrl}`, {
      method: req.method, headers,
      ...(includeBody && !['GET', 'HEAD'].includes(req.method) ? { body: req, duplex: 'half' } : {}),
    });
  }
  return { store, env, exclusive,
    async session(req) { return exclusive(async () => (await core).authenticateAccount(toRequest(req, false), env)); },
    async destination(value, req) { return (await core).safeAccountDestination(value, toRequest(req, false), env); },
    async handle(request, clientIp = 'local') { return exclusive(async () => (await core).handleAccountRequest(request, env, { ...options, clientIp })); },
    middleware: async (req, res, next) => {
      try {
        if (!(await core).isAccountPath(req.path)) return next();
        const response = await exclusive(() => core.then(api => api.handleAccountRequest(toRequest(req), env, { ...options, clientIp: req.ip })));
        for (const [key, value] of response.headers) if (key !== 'set-cookie') res.setHeader(key, value);
        const cookies = response.headers.getSetCookie();
        if (cookies.length) res.setHeader('Set-Cookie', cookies);
        res.status(response.status).send(await response.text());
      } catch { res.status(503).set('Cache-Control', 'private, no-store').json({ success: false, message: 'Layanan akun belum tersedia.' }); }
    },
  };
}
module.exports = { createLocalAccounts };
