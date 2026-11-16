/* Migrasi users-auth.json -> KV dengan hash PBKDF2 (Workers tidak punya scrypt).
   Sandi hanya bisa dipulihkan bila masih sama dengan seed awal; selain itu
   user wajib reset. Skrip menulis payload JSON ke out/ untuk diunggah wrangler. */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const SUMBER = path.join(__dirname, '..', '..', '..', 'landing-page', 'data', 'users-auth.json');
const KELUAR = path.join(__dirname, '..', 'out');

const PBKDF2_ITER = 100_000;
const PBKDF2_LEN = 64;

function buatHash(sandi) {
  const salt = crypto.randomBytes(16);
  const kunci = crypto.pbkdf2Sync(sandi, salt, PBKDF2_ITER, PBKDF2_LEN, 'sha256');
  return `pbkdf2:${salt.toString('hex')}:${kunci.toString('hex')}`;
}

function cocokScrypt(sandi, tersimpan) {
  if (!tersimpan || !tersimpan.includes(':')) return sandi === tersimpan;
  const [salt, kunciHex] = tersimpan.split(':');
  const kunci = Buffer.from(kunciHex, 'hex');
  const turunan = crypto.scryptSync(sandi, salt, kunci.length);
  return crypto.timingSafeEqual(kunci, turunan);
}

const seed = JSON.parse(fs.readFileSync(SUMBER, 'utf8'));
const kandidat = ['Password123!'];

fs.mkdirSync(KELUAR, { recursive: true });
const ringkasan = [];

for (const [email, user] of Object.entries(seed)) {
  const sandiCocok = kandidat.find((s) => cocokScrypt(s, user.password_hash));
  if (!sandiCocok) {
    ringkasan.push({ email, status: 'PERLU_RESET', alasan: 'sandi bukan seed, hash scrypt tak bisa diport' });
    continue;
  }
  const payload = {
    id: user.id,
    email: user.email || email,
    name: user.name,
    phone: user.phone || '',
    role: user.role || 'user',
    password_hash: buatHash(sandiCocok),
    created_at: user.created_at || new Date().toISOString(),
  };
  fs.writeFileSync(path.join(KELUAR, `user-${email}.json`), JSON.stringify(payload), 'utf8');
  ringkasan.push({ email, status: 'SIAP', role: payload.role });
}

fs.writeFileSync(path.join(KELUAR, 'ringkasan.json'), JSON.stringify(ringkasan, null, 2), 'utf8');
console.log(JSON.stringify(ringkasan, null, 2));
