/* Uji alur Cell Worker end-to-end tanpa jaringan:
 *   node cloudflare/cell-worker/uji-alur.mjs
 * D1 ditiru dengan node:sqlite (in-memory), fetch ke Digiflazz/Midtrans dipalsukan. */
import { DatabaseSync } from 'node:sqlite';
import { createHmac } from 'node:crypto';
import worker from './src/index.js';
import { normalisasiTujuan } from './src/tujuan.js';
import { tafsirkanHasil } from './src/digiflazz.js';

/* ---------------------------------------------------------- tiruan D1 */
function buatD1() {
  const raw = new DatabaseSync(':memory:');
  /* Disalin dari schema D1 production (sqlite_master). */
  raw.exec(`
    CREATE TABLE products (product_code TEXT PRIMARY KEY, product_name TEXT NOT NULL, category TEXT NOT NULL, brand TEXT NOT NULL, cost_price REAL NOT NULL DEFAULT 0, selling_price REAL NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT 'active', updated_at TEXT NOT NULL DEFAULT (datetime('now')));
    CREATE TABLE transactions (id TEXT PRIMARY KEY, reference_id TEXT UNIQUE NOT NULL, user_id TEXT NOT NULL, target_number TEXT NOT NULL, product_code TEXT NOT NULL, amount REAL NOT NULL DEFAULT 0, payment_status TEXT NOT NULL DEFAULT 'PENDING', ppob_status TEXT NOT NULL DEFAULT 'PENDING', sn_code TEXT, provider_status TEXT, provider_rc TEXT, provider_message TEXT, refund_status TEXT NOT NULL DEFAULT 'NONE', created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')), payment_method TEXT NOT NULL DEFAULT 'qris');
    CREATE TABLE wallets (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, balance REAL NOT NULL DEFAULT 0, updated_at TEXT NOT NULL DEFAULT (datetime('now')));
    CREATE TABLE wallet_transactions (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, reference_id TEXT UNIQUE NOT NULL, amount REAL NOT NULL, type TEXT NOT NULL, description TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')));`);
  const stmt = (sql, args = []) => ({
    sql, args,
    bind: (...a) => stmt(sql, a),
    first: async () => raw.prepare(sql).get(...args) ?? null,
    all: async () => ({ results: raw.prepare(sql).all(...args) }),
    run: async () => ({ meta: { changes: Number(raw.prepare(sql).run(...args).changes) } }),
  });
  return {
    raw,
    prepare: (sql) => stmt(sql),
    batch: async (list) => {
      raw.exec('BEGIN');
      try {
        const out = list.map((s) => ({ meta: { changes: Number(raw.prepare(s.sql).run(...s.args).changes) } }));
        raw.exec('COMMIT');
        return out;
      } catch (e) { raw.exec('ROLLBACK'); throw e; }
    },
  };
}

/* ------------------------------------------------------ fetch palsu */
const jawabanDigiflazz = new Map(); // ref_id -> data | 'THROW'
let priceList = [];
const order = [];
let terakhirSnap = null;
globalThis.fetch = async (url, init = {}) => {
  const u = String(url);
  const body = init.body ? JSON.parse(init.body) : {};
  const resp = (o) => new Response(JSON.stringify(o), { status: 200 });
  if (u.endsWith('/v1/price-list')) return resp({ data: priceList });
  if (u.endsWith('/v1/transaction')) {
    order.push(body);
    const j = jawabanDigiflazz.get(body.ref_id) ?? { status: 'Sukses', rc: '00', sn: 'SN-' + body.ref_id };
    if (j === 'THROW') throw new Error('network down');
    return resp({ data: { ref_id: body.ref_id, ...j } });
  }
  if (u.endsWith('/v1/inquiry-pln')) {
    const b = JSON.parse(init.body);
    return new Response(JSON.stringify({ data: b.customer_no === '99999999999'
      ? { rc: '61', message: 'Nomor meter tidak terdaftar' }
      : { rc: '00', name: 'BUDI', segment_power: 'R1 /000001300' } }));
  }
  if (u.includes('midtrans.com/snap')) { terakhirSnap = JSON.parse(init.body); return new Response(JSON.stringify({ token: 'tok', redirect_url: 'https://snap/x' }), { status: 201 }); }
  if (u.includes('midtrans.com/v2/')) return resp({ transaction_status: 'settlement' });
  throw new Error('fetch tak terduga: ' + u);
};

/* ------------------------------------------------------------ helper */
const SECRET = 'jwt-uji';
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
function jwt(payload) {
  const h = b64({ alg: 'HS256', typ: 'JWT' });
  const p = b64({ ...payload, exp: Math.floor(Date.now() / 1000) + 3600 });
  return `${h}.${p}.${createHmac('sha256', SECRET).update(`${h}.${p}`).digest('base64url')}`;
}
const USER = jwt({ id: 'u1', name: 'Uji', email: 'u@x', role: 'user' });
const ADMIN = jwt({ id: 'adm', name: 'Admin', role: 'admin' });

const db = buatD1();
const env = {
  DB: db, JWT_SECRET: SECRET, WALLET_ENABLED: 'true',
  DIGIFLAZZ_USERNAME: 'usr', DIGIFLAZZ_API_KEY: 'key', MIDTRANS_SERVER_KEY: 'SB-Mid-server-x',
};
let tunggu = [];
const ctx = { waitUntil: (p) => tunggu.push(p) };
const selesai = async () => { const t = tunggu; tunggu = []; await Promise.all(t); };

async function panggil(method, path, body, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Cookie = `auth_token=${token}`;
  const res = await worker.fetch(new Request('https://cell.unifras.com/api' + path, {
    method, headers, body: body ? JSON.stringify(body) : undefined,
  }), env, ctx);
  await selesai();
  return { status: res.status, data: await res.json() };
}
const trx = (ref) => db.raw.prepare('SELECT * FROM transactions WHERE reference_id = ?').get(ref);
const saldo = () => db.raw.prepare("SELECT balance FROM wallets WHERE user_id = 'u1'").get().balance;

let lulus = 0, gagal = 0;
const t = (nama, cond) => { if (cond) { lulus++; console.log('OK  ', nama); } else { gagal++; console.log('FAIL', nama); } };

/* ================================================================ uji */
const item = (sku, brand, cat, price, extra = {}) => ({
  buyer_sku_code: sku, product_name: `${brand} ${price}`, category: cat, brand, price,
  buyer_product_status: true, seller_product_status: true, unlimited_stock: true, stock: 0, ...extra,
});

// --- sinkron katalog
priceList = [
  item('tsel10', 'TELKOMSEL', 'Pulsa', 10200),
  item('tsel5', 'TELKOMSEL', 'Pulsa', 5200, { seller_product_status: false }),
  item('ml86', 'MOBILE LEGENDS', 'Games', 20000),
  item('xl10', 'XL', 'Pulsa', 10300, { unlimited_stock: false, stock: 0 }),
];
db.raw.exec("INSERT INTO products (product_code, product_name, category, brand) VALUES ('lama1','Lama','pulsa','XL')");
t('sync ditolak non-admin', (await panggil('POST', '/products/sync', null, USER)).status === 403);
let r = await panggil('POST', '/products/sync', null, ADMIN);
t('sync admin sukses', r.data.success && r.data.total === 4 && r.data.aktif === 2);
const st = (c) => db.raw.prepare('SELECT status FROM products WHERE product_code = ?').get(c)?.status;
t('seller nonaktif -> inactive', st('tsel5') === 'inactive');
t('stok habis -> inactive', st('xl10') === 'inactive');
t('SKU hilang dari price list -> inactive', st('lama1') === 'inactive');
t('harga jual pulsa +500', db.raw.prepare("SELECT selling_price s FROM products WHERE product_code='tsel10'").get().s === 10700);
priceList = [];
r = await panggil('POST', '/products/sync', null, ADMIN);
t('price list kosong tidak mengosongkan katalog', !r.data.success && st('tsel10') === 'active');

// --- nomor tujuan
const tsel = { brand: 'TELKOMSEL' }, ml = { brand: 'Mobile Legends' };
t('hp +62 dinormalisasi', normalisasiTujuan(tsel, '+62 812-3456-7890').nilai === '081234567890');
t('hp ngawur ditolak', !normalisasiTujuan(tsel, '12345').ok);
t('ML id|zone digabung', normalisasiTujuan(ml, '12345678|2001').nilai === '123456782001');
t('ML tanpa zone ditolak', !normalisasiTujuan(ml, '12345678').ok);
t('steam email diterima', normalisasiTujuan({ brand: 'Steam' }, 'a@b.co').ok);

// --- tafsir Digiflazz
t('rc 00 = sukses', tafsirkanHasil({ rc: '00' }).status === 'SUCCESS');
t('kosong = belum pasti', tafsirkanHasil(undefined).status === null);
t('rc 03 = pending', tafsirkanHasil({ rc: '03' }).status === 'PENDING');

// --- bayar pakai saldo (frontend kirim 'wallet')
db.raw.exec("INSERT INTO wallets (id, user_id, balance) VALUES ('w1', 'u1', 50000)");
r = await panggil('POST', '/checkout', { product_code: 'tsel10', target_number: '081234567890', payment_method: 'wallet' }, USER);
const refW = r.data.transaction?.reference_id;
t('checkout wallet sukses', r.data.success && r.data.transaction.payment_status === 'PAID');
t('saldo terpotong 10700', saldo() === 50000 - 10700);
t('order wallet terkirim & SUCCESS', trx(refW).ppob_status === 'SUCCESS' && trx(refW).sn_code === 'SN-' + refW);
t('mutasi PAYMENT negatif tercatat', db.raw.prepare("SELECT amount FROM wallet_transactions WHERE reference_id = ?").get(refW)?.amount === -10700);

// --- saldo tidak cukup: tidak ada yang berubah
const before = saldo();
r = await panggil('POST', '/checkout', { product_code: 'ml86', target_number: '12345678|2001', payment_method: 'wallet' }, USER);
t('checkout ML via wallet sukses (id|zone diterima)', r.data.success);
db.raw.exec("UPDATE wallets SET balance = 100 WHERE user_id = 'u1'");
const jumlahTrx = db.raw.prepare('SELECT COUNT(*) n FROM transactions').get().n;
r = await panggil('POST', '/checkout', { product_code: 'tsel10', target_number: '081234567890', payment_method: 'wallet' }, USER);
t('saldo kurang ditolak', r.status === 400 && saldo() === 100);
t('saldo kurang tidak membuat transaksi', db.raw.prepare('SELECT COUNT(*) n FROM transactions').get().n === jumlahTrx);
t('produk inactive tidak bisa dibeli', (await panggil('POST', '/checkout', { product_code: 'tsel5', target_number: '081234567890', payment_method: 'qris' })).status === 404);

// --- order gagal + wallet -> refund otomatis, tepat sekali
db.raw.exec("UPDATE wallets SET balance = 50000 WHERE user_id = 'u1'");
const asli = globalThis.fetch;
globalThis.fetch = async (url, init) => {
  const b = JSON.parse(init.body);
  if (String(url).endsWith('/v1/transaction')) jawabanDigiflazz.set(b.ref_id, { status: 'Gagal', rc: '44', message: 'Seller gangguan' });
  return asli(url, init);
};
r = await panggil('POST', '/checkout', { product_code: 'tsel10', target_number: '081234567890', payment_method: 'wallet' }, USER);
globalThis.fetch = asli;
const refG = r.data.transaction.reference_id;
t('order gagal -> REFUNDED', trx(refG).payment_status === 'REFUNDED' && trx(refG).ppob_status === 'FAILED');
t('saldo kembali utuh', saldo() === 50000);
r = await panggil('POST', '/admin/proses-ulang', { reference_id: refG, aksi: 'refund' }, ADMIN);
t('refund kedua ditolak', !r.data.success && saldo() === 50000);

// --- Midtrans e-wallet: webhook tak sampai, cron yang menyelamatkan
r = await panggil('POST', '/checkout', { product_code: 'tsel10', target_number: '6281234567890', payment_method: 'ewallet' });
const refM = r.data.transaction.reference_id;
t('checkout ewallet tamu -> PENDING', trx(refM).payment_status === 'PENDING' && trx(refM).user_id === 'guest');
db.raw.exec(`UPDATE transactions SET created_at = datetime('now','-5 minutes') WHERE reference_id = '${refM}'`);
const jumlahOrder = order.length;
await worker.scheduled({ cron: '*/5 * * * *' }, env, ctx); await selesai();
t('cron: Midtrans settlement -> PAID & order SUCCESS', trx(refM).payment_status === 'PAID' && trx(refM).ppob_status === 'SUCCESS');
t('order dari Midtrans sandbox pakai testing:true', order[jumlahOrder]?.testing === true);
t('order wallet tidak pakai testing', order.find((o) => o.ref_id === refW)?.testing === undefined);

// --- halaman kembali: endpoint status menyinkronkan pembayaran tanpa menunggu cron
r = await panggil('POST', '/checkout', { product_code: 'tsel10', target_number: '081234567890', payment_method: 'ewallet' });
const refReturn = r.data.transaction.reference_id;
r = await panggil('GET', `/transactions/${refReturn}`);
t('return Midtrans langsung mengonfirmasi pembayaran', r.data.transaction.payment_status === 'PAID');
t('order return Midtrans diproses di background', trx(refReturn).ppob_status === 'SUCCESS');
r = await panggil('GET', `/transactions/${refReturn}`);
t('cek berikutnya mendapatkan hasil pengisian dan SN', r.data.transaction.ppob_status === 'SUCCESS' && !!r.data.transaction.serial_number);

// --- gagal verifikasi tidak boleh dianggap PAID atau pending terverifikasi
const fetchNormal = globalThis.fetch;
for (const [httpStatus, providerBody, expected] of [
  [200, { transaction_status: 'pending', status_code: '201' }, 'verified'],
  [401, { status_code: '401' }, 'unavailable'],
  [200, { status_code: '404' }, 'unavailable'],
]) {
  r = await panggil('POST', '/checkout', { product_code: 'tsel10', target_number: '081234567890', payment_method: 'ewallet' });
  const refCheck = r.data.transaction.reference_id;
  const countBefore = order.length;
  globalThis.fetch = async (url, init) => String(url).includes('midtrans.com/v2/')
    ? new Response(JSON.stringify(providerBody), { status: httpStatus }) : fetchNormal(url, init);
  r = await panggil('GET', `/transactions/${refCheck}`);
  t(`verifikasi Midtrans HTTP ${httpStatus} kode ${providerBody.status_code}: ${expected}`, r.data.payment_verification?.state === expected);
  t('tanpa pembayaran sah tidak memicu pengisian', trx(refCheck).payment_status === 'PENDING' && order.length === countBefore);
  globalThis.fetch = fetchNormal;
}

// --- jaringan putus saat kirim order: tetap belum final, cron mengulang
r = await panggil('POST', '/checkout', { product_code: 'tsel10', target_number: '081234567890', payment_method: 'qris' });
const refQ = r.data.transaction.reference_id;
jawabanDigiflazz.set(refQ, 'THROW');
await panggil('POST', '/admin/konfirmasi-bayar', { reference_id: refQ }, ADMIN);
t('jaringan putus -> QUEUED (bukan FAILED)', trx(refQ).payment_status === 'PAID' && trx(refQ).ppob_status === 'QUEUED');
jawabanDigiflazz.delete(refQ);
db.raw.exec(`UPDATE transactions SET updated_at = datetime('now','-5 minutes') WHERE reference_id = '${refQ}'`);
await worker.scheduled({ cron: '*/5 * * * *' }, env, ctx); await selesai();
t('cron kirim ulang -> SUCCESS', trx(refQ).ppob_status === 'SUCCESS');

// --- webhook Midtrans status tak dikenal tidak menimpa PAID
const { createHash } = await import('node:crypto');
const sig = createHash('sha512').update(`${refQ}20010700.00${env.MIDTRANS_SERVER_KEY}`).digest('hex');
await panggil('POST', '/webhook/midtrans', { order_id: refQ, status_code: '200', gross_amount: '10700.00', signature_key: sig, transaction_status: 'refund' });
t('webhook status asing tidak menimpa PAID', trx(refQ).payment_status === 'PAID');
await panggil('POST', '/webhook/midtrans', { order_id: refQ, status_code: '200', gross_amount: '10700.00', signature_key: sig, transaction_status: 'expire' });
t('webhook expire tidak menurunkan PAID', trx(refQ).payment_status === 'PAID');

// --- webhook Digiflazz tanpa secret tidak dipercaya mentah-mentah
r = await panggil('POST', '/checkout', { product_code: 'tsel10', target_number: '081234567890', payment_method: 'qris' });
const refD = r.data.transaction.reference_id;
jawabanDigiflazz.set(refD, { status: 'Pending', rc: '03' });
await panggil('POST', '/admin/konfirmasi-bayar', { reference_id: refD }, ADMIN);
t('order pending tercatat PENDING', trx(refD).ppob_status === 'PENDING');
await panggil('POST', '/webhook/digiflazz', { data: { ref_id: refD, status: 'Gagal', rc: '40' } });
t('webhook palsu (tanpa secret) diabaikan, status ditanya ulang', trx(refD).ppob_status === 'PENDING');
const envSecret = { ...env, DIGIFLAZZ_WEBHOOK_SECRET: 's3' };
const raw = JSON.stringify({ data: { ref_id: refD, status: 'Sukses', rc: '00', sn: 'TOKEN-1' } });
await worker.fetch(new Request('https://cell.unifras.com/api/webhook/digiflazz', {
  method: 'POST', body: raw, headers: { 'X-Hub-Signature': 'sha1=' + createHmac('sha1', 's3').update(raw).digest('hex') },
}), envSecret, ctx);
await selesai();
t('webhook bertanda tangan -> SUCCESS + SN', trx(refD).ppob_status === 'SUCCESS' && trx(refD).sn_code === 'TOKEN-1');

// --- klaim riwayat tamu
r = await panggil('POST', '/riwayat/claim', { reference_ids: [refM, 'bukan-ref'] }, USER);
t('klaim transaksi tamu', r.data.claimed === 1 && trx(refM).user_id === 'u1');
r = await panggil('GET', '/riwayat', null, USER);
t('riwayat menyertakan product_name', r.data.transactions.every((x) => x.product_name));
t('riwayat memetakan sn_code -> serial_number', r.data.transactions.some((x) => x.serial_number === 'SN-' + refW));
t('refund mengisi refund_status', trx(refG).refund_status === 'SUCCESS');

// --- daftar bermasalah
db.raw.exec(`UPDATE transactions SET ppob_status = 'FAILED' WHERE reference_id = '${refQ}'`);
r = await panggil('GET', '/admin/transaksi-bermasalah', null, ADMIN);
t('transaksi bermasalah terdaftar', r.data.transactions.some((x) => x.reference_id === refQ));

// --- operator harus cocok dengan nomor
t('nomor Indosat ditolak untuk produk Telkomsel', !normalisasiTujuan(tsel, '085612345678').ok);
t('by.U menerima 0851', normalisasiTujuan({ brand: 'by.U' }, '085155512345').ok);
t('blok by.U ditolak untuk produk Telkomsel', !normalisasiTujuan(tsel, '085155512345').ok);
t('nomor 0851 non-by.U tetap Telkomsel', normalisasiTujuan(tsel, '085112345678').ok);
t('by.U menolak blok 0851 non-by.U', !normalisasiTujuan({ brand: 'by.U' }, '085112345678').ok);
t('e-wallet tidak dicek prefix', normalisasiTujuan({ brand: 'DANA' }, '089912345678').ok);
r = await panggil('POST', '/checkout', { product_code: 'tsel10', target_number: '085612345678', payment_method: 'qris' });
t('checkout salah operator -> 400', r.status === 400);

// --- QRIS lewat Midtrans + masa berlaku dari server
r = await panggil('POST', '/checkout', { product_code: 'tsel10', target_number: '081234567890', payment_method: 'qris' });
t('QRIS memakai Snap other_qris', r.data.transaction.instruksi.tipe === 'snap' && terakhirSnap.enabled_payments[0] === 'other_qris');
t('Snap punya expiry 60 menit', terakhirSnap.expiry?.duration === 60 && Date.parse(r.data.transaction.instruksi.expires_at) > Date.now());

// --- PLN: meter dicek sebelum bayar
db.raw.exec("INSERT INTO products (product_code, product_name, category, brand, cost_price, selling_price, status) VALUES ('pln20','PLN 20.000','pln','PLN',20000,21500,'active')");
r = await panggil('POST', '/checkout', { product_code: 'pln20', target_number: '99999999999', payment_method: 'qris' });
t('PLN meter tidak terdaftar ditolak', r.status === 400 && /tidak terdaftar/.test(r.data.message));
r = await panggil('GET', '/inquiry-pln?no=12345678901');
t('inquiry PLN mengembalikan nama', r.data.nama === 'BUDI');

// --- tagihan basi ditutup EXPIRED oleh cron
db.raw.exec("INSERT INTO transactions (id, reference_id, user_id, target_number, product_code, amount, payment_status, created_at) VALUES ('x9','UNFLAMA00000001','guest','081234567890','tsel10',10700,'PENDING',datetime('now','-2 days'))");
await worker.scheduled({ cron: '*/5 * * * *' }, env, ctx); await selesai();
t('PENDING > 25 jam -> EXPIRED', trx('UNFLAMA00000001').payment_status === 'EXPIRED');

// --- hasil sinkron tercatat untuk diagnosa
priceList = [item('tsel10', 'TELKOMSEL', 'Pulsa', 10200)];
await worker.scheduled({ cron: '*/30 * * * *' }, env, ctx); await selesai();
const meta = db.raw.prepare("SELECT value FROM app_meta WHERE key='sinkron_katalog'").get();
t('cron katalog mencatat hasil', meta && JSON.parse(meta.value).ok === true);

console.log(`\nHASIL: ${lulus} lulus, ${gagal} gagal`);
process.exit(gagal ? 1 : 0);
