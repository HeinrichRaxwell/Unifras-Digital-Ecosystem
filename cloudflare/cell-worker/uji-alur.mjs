/* Uji alur Cell Worker end-to-end tanpa jaringan:
 *   node cloudflare/cell-worker/uji-alur.mjs
 * D1 ditiru dengan node:sqlite (in-memory), fetch ke Digiflazz/Midtrans dipalsukan. */
import { DatabaseSync } from 'node:sqlite';
import { createHmac, createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import worker from './src/index.js';
import { normalisasiTujuan } from './src/tujuan.js';
import { tafsirkanHasil, cekSaldo } from './src/digiflazz.js';
import { prosesRefundOtomatis, prosesOrder, catatMeta, cekRefundMenggantung, refundKeSaldo } from './src/pesanan.js';

/* ---------------------------------------------------------- tiruan D1 */
function buatD1() {
  const raw = new DatabaseSync(':memory:');
  /* Disalin dari schema D1 production (sqlite_master). */
  raw.exec(`
    CREATE TABLE products (product_code TEXT PRIMARY KEY, product_name TEXT NOT NULL, category TEXT NOT NULL, brand TEXT NOT NULL, cost_price REAL NOT NULL DEFAULT 0, selling_price REAL NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT 'active', updated_at TEXT NOT NULL DEFAULT (datetime('now')));
    CREATE TABLE transactions (id TEXT PRIMARY KEY, reference_id TEXT UNIQUE NOT NULL, user_id TEXT NOT NULL, target_number TEXT NOT NULL, product_code TEXT NOT NULL, amount REAL NOT NULL DEFAULT 0, payment_status TEXT NOT NULL DEFAULT 'PENDING', ppob_status TEXT NOT NULL DEFAULT 'PENDING', sn_code TEXT, provider_status TEXT, provider_rc TEXT, provider_message TEXT, refund_status TEXT NOT NULL DEFAULT 'NONE', created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')), payment_method TEXT NOT NULL DEFAULT 'qris');
    CREATE TABLE wallets (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, balance REAL NOT NULL DEFAULT 0, updated_at TEXT NOT NULL DEFAULT (datetime('now')));
    CREATE TABLE wallet_transactions (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, reference_id TEXT UNIQUE NOT NULL, amount REAL NOT NULL, type TEXT NOT NULL, description TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')));`);
  raw.exec(readFileSync(new URL('./migrations/0001_cell_admin.sql',import.meta.url),'utf8'));
  raw.exec(readFileSync(new URL('./migrations/0002_manual_admin.sql',import.meta.url),'utf8'));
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
const snapInvoices = new Map();
const refundRequests = [];
let refundMode = 'confirmed';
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
  if (u.endsWith('midtrans.com/snap/v1/transactions')) {
    terakhirSnap = JSON.parse(init.body);
    const ref = terakhirSnap.transaction_details.order_id;
    const token = `tok-${ref}`;
    snapInvoices.set(token, { order_id: ref, transaction_id: `mt-${ref}`, gross_amount: String(terakhirSnap.transaction_details.gross_amount), currency: 'IDR', transaction_status: 'settlement', status_code: '200' });
    return new Response(JSON.stringify({ token, redirect_url: `https://snap/x/${token}` }), { status: 201 });
  }
  if (u.includes('midtrans.com/snap/v1/transactions/') && u.endsWith('/status')) {
    const token = decodeURIComponent(u.split('/transactions/')[1].split('/status')[0]);
    return resp(snapInvoices.get(token) || { status_code: '404' });
  }
  if (u.includes('midtrans.com/v2/') && u.endsWith('/refund')) {
    const id = decodeURIComponent(u.split('/v2/')[1].split('/refund')[0]);
    const invoice = [...snapInvoices.values()].find(p => p.transaction_id === id);
    refundRequests.push({ url: u, ...body });
    if (refundMode === 'timeout-before') throw new Error('refund network timeout');
    if (refundMode === 'rejected') return new Response(JSON.stringify({ status_code: '403' }), { status: 403 });
    if (refundMode === 'duplicate') return resp({ status_code: '406', status_message: 'Duplicate refund ID' });
    if (!invoice) return new Response(JSON.stringify({ status_code: '404' }), { status: 404 });
    Object.assign(invoice, { transaction_status: 'refund', refund_amount: String(body.amount), refunds: [
      { refund_key: body.refund_key, refund_amount: String(body.amount), bank_confirmed_at: refundMode === 'confirmed' ? new Date().toISOString() : null },
    ] });
    if (refundMode === 'timeout-after') throw new Error('refund accepted but network timeout');
    return resp({ status_code: '200', transaction_status: 'refund' });
  }
  if (u.includes('midtrans.com/v2/')) {
    const id = decodeURIComponent(u.split('/v2/')[1].split('/status')[0]);
    return resp([...snapInvoices.values()].find((p) => p.order_id === id || p.transaction_id === id) || { status_code: '404' });
  }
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
const INTERNAL_ADMIN='d'.repeat(64);
const adminNow=Math.floor(Date.now()/1000);db.raw.exec("INSERT INTO cell_admins(id,username,name,password_hash,role) VALUES('adm','admin-fixture','Admin','fixture-unusable','owner')");db.raw.prepare('INSERT INTO cell_admin_sessions(token_hash,admin_id,auth_version,created_at,last_seen,expires_at) VALUES(?,?,?,?,?,?)').run(createHash('sha256').update(INTERNAL_ADMIN).digest('hex'),'adm',0,adminNow,adminNow,adminNow+28800);
const env = {
  DB: db, JWT_SECRET: SECRET, WALLET_ENABLED: 'true',
  DIGIFLAZZ_USERNAME: 'usr', DIGIFLAZZ_API_KEY: 'key', MIDTRANS_SERVER_KEY: 'SB-Mid-server-x',
  LANDING:{fetch:async r=>Response.json(r.headers.get('Cookie')===`auth_token=${ADMIN}`?{authenticated:true,user:{id:'adm',role:'admin',name:'Admin'}}:{authenticated:true,user:{id:'u1',role:'user'}})},
};
let tunggu = [];
const ctx = { waitUntil: (p) => tunggu.push(p) };
const selesai = async () => { const t = tunggu; tunggu = []; await Promise.all(t); };

async function panggil(method, path, body, token, extraHeaders = {}) {
  const headers = { 'Content-Type': 'application/json', ...extraHeaders };
  if (token) headers.Cookie = token===ADMIN?`__Host-cell_admin=${INTERNAL_ADMIN}`:`auth_token=${token}`;
  if(token===ADMIN&&method!=='GET'){
    const session=await worker.fetch(new Request('https://cell.unifras.com/api/admin/session',{headers:{Cookie:headers.Cookie}}),env,ctx);
    headers['X-CSRF-Token']=(await session.json()).csrf;
    headers.Origin='https://cell.unifras.com';
  }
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
t('sync ditolak non-admin', (await panggil('POST', '/products/sync', null, USER)).status === 401);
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
    ? new Response(JSON.stringify({ order_id: refCheck, gross_amount: '10700', ...providerBody }), { status: httpStatus }) : fetchNormal(url, init);
  r = await panggil('GET', `/transactions/${refCheck}`);
  t(`verifikasi Midtrans HTTP ${httpStatus} kode ${providerBody.status_code}: ${expected}`, r.data.payment_verification?.state === expected);
  t('tanpa pembayaran sah tidak memicu pengisian', trx(refCheck).payment_status === 'PENDING' && order.length === countBefore);
  globalThis.fetch = fetchNormal;
}

// --- DANA: hanya transaction_id diterima Core API, order_id mengembalikan 404
let coreLookups = [];
globalThis.fetch = async (url, init) => {
  const u = String(url);
  if (u.includes('midtrans.com/v2/')) {
    const id = decodeURIComponent(u.split('/v2/')[1].split('/status')[0]);
    coreLookups.push(id);
    if (!id.startsWith('mt-')) return new Response(JSON.stringify({ status_code: '404' }));
    const response = await fetchNormal(url, init);
    const data = await response.json();
    return new Response(JSON.stringify({ ...data, order_id: id }));
  }
  return fetchNormal(url, init);
};
r = await panggil('POST', '/checkout', { product_code: 'tsel10', target_number: '081234567890', payment_method: 'ewallet' });
const refDana = r.data.transaction.reference_id;
const metaDana = () => JSON.parse(db.raw.prepare('SELECT value FROM app_meta WHERE key = ?').get(`midtrans:${refDana}`).value);
t('invoice menyimpan token Snap untuk rekonsiliasi DANA', metaDana().snap_token === r.data.snap.token);
const danaOrderBefore = order.length;
r = await panggil('GET', `/transactions/${refDana}`);
t('DANA settlement terkonfirmasi lewat transaction_id', r.data.transaction.payment_status === 'PAID' && coreLookups.at(-1) === `mt-${refDana}`);
t('identitas DANA tersimpan setelah verifikasi Server Key', metaDana().transaction_id === `mt-${refDana}`);
t('pengisian DANA sandbox tetap testing', order.at(-1).ref_id === refDana && order.at(-1).testing === true);
await panggil('GET', `/transactions/${refDana}`);
t('poll ulang DANA tidak menggandakan pengisian', order.length === danaOrderBefore + 1);

// --- invoice lama tanpa metadata bisa dipulihkan dengan petunjuk ID,
//     tetapi ID tersebut harus diverifikasi Core API dan cocok order + nominal.
r = await panggil('POST', '/checkout', { product_code: 'tsel10', target_number: '081234567890', payment_method: 'ewallet' });
const refLegacy = r.data.transaction.reference_id;
db.raw.prepare('DELETE FROM app_meta WHERE key = ?').run(`midtrans:${refLegacy}`);
r = await panggil('GET', `/transactions/${refLegacy}`);
t('invoice DANA lama belum boleh PAID jika hanya order_id tersedia', trx(refLegacy).payment_status === 'PENDING' && r.data.payment_verification.state === 'unavailable');
r = await panggil('GET', `/transactions/${refLegacy}?transaction_id=mt-${refDana}`);
t('ID pembayaran order lain ditolak tanpa mengubah transaksi', trx(refLegacy).payment_status === 'PENDING' && r.data.payment_verification.state === 'unavailable');
r = await panggil('GET', `/transactions/${refLegacy}?transaction_id=mt-${refLegacy}`);
t('alias ID DANA tanpa bukti ikatan ke order belum boleh PAID', trx(refLegacy).payment_status === 'PENDING' && r.data.payment_verification.state === 'unavailable');
const recoveryToken = '00000000-0000-4000-8000-000000000001';
snapInvoices.set(recoveryToken, snapInvoices.get(`tok-${refLegacy}`));
r = await panggil('POST', `/transactions/${refLegacy}/sync`, { snap_token: recoveryToken });
t('invoice DANA lama pulih setelah sesi Snap dan Core API terverifikasi', r.data.transaction.payment_status === 'PAID' && trx(refLegacy).ppob_status === 'SUCCESS');
t('pemulihan menyimpan bukti ikatan ID ke order merchant', JSON.parse(db.raw.prepare('SELECT value FROM app_meta WHERE key = ?').get(`midtrans:${refLegacy}`).value).order_reference_verified === true);
r = await panggil('GET', `/transactions/${refLegacy}?transaction_id=bad!`);
t('petunjuk ID dengan karakter ilegal ditolak', r.status === 400);

// --- cron memakai jalur identitas yang sama walaupun webhook tidak sampai
r = await panggil('POST', '/checkout', { product_code: 'tsel10', target_number: '081234567890', payment_method: 'ewallet' });
const refDanaCron = r.data.transaction.reference_id;
db.raw.prepare("UPDATE transactions SET created_at = datetime('now','-5 minutes') WHERE reference_id = ?").run(refDanaCron);
await worker.scheduled({ cron: '*/5 * * * *' }, env, ctx); await selesai();
t('cron memulihkan DANA dengan token Snap tersimpan', trx(refDanaCron).payment_status === 'PAID' && trx(refDanaCron).ppob_status === 'SUCCESS');
globalThis.fetch = fetchNormal;

for (const [field, wrongValue] of [['gross_amount', '1.00'], ['currency', 'USD']]) {
  r = await panggil('POST', '/checkout', { product_code: 'tsel10', target_number: '081234567890', payment_method: 'ewallet' });
  const refMismatch = r.data.transaction.reference_id;
  snapInvoices.get(`tok-${refMismatch}`)[field] = wrongValue;
  const countBefore = order.length;
  r = await panggil('GET', `/transactions/${refMismatch}`);
  t(`DANA ${field} salah tidak dikonfirmasi atau dikirim`, trx(refMismatch).payment_status === 'PENDING' && order.length === countBefore && r.data.payment_verification.state === 'unavailable');
  snapInvoices.get(`tok-${refMismatch}`)[field] = field === 'gross_amount' ? '10700' : 'IDR';
}

// --- webhook DANA menjaga token Snap dan menyimpan ID untuk lookup berikutnya
r = await panggil('POST', '/checkout', { product_code: 'tsel10', target_number: '081234567890', payment_method: 'ewallet' });
const refDanaWebhook = r.data.transaction.reference_id;
const metaWebhook = () => JSON.parse(db.raw.prepare('SELECT value FROM app_meta WHERE key = ?').get(`midtrans:${refDanaWebhook}`).value);
await panggil('POST', '/webhook/midtrans', { order_id: refDanaWebhook, transaction_id: 'mt-palsu', status_code: '201', gross_amount: '10700.00', transaction_status: 'pending' });
t('webhook tanpa signature tidak boleh mengisi ID provider', !metaWebhook().transaction_id);
const sigPending = createHash('sha512').update(`${refDanaWebhook}20110700.00${env.MIDTRANS_SERVER_KEY}`).digest('hex');
await panggil('POST', '/webhook/midtrans', { order_id: refDanaWebhook, transaction_id: `mt-${refDanaWebhook}`, status_code: '201', gross_amount: '10700.00', signature_key: sigPending, transaction_status: 'pending' });
t('webhook DANA valid menyimpan ID dan mempertahankan token Snap', metaWebhook().transaction_id === `mt-${refDanaWebhook}` && metaWebhook().snap_token === `tok-${refDanaWebhook}`);
let snapStatusCalls = 0;
globalThis.fetch = async (url, init) => {
  if (String(url).includes('midtrans.com/snap/') && String(url).endsWith('/status')) snapStatusCalls++;
  if (String(url).includes('midtrans.com/v2/')) {
    const response = await fetchNormal(url, init);
    const data = await response.json();
    return new Response(JSON.stringify({ ...data, order_id: data.transaction_id }));
  }
  return fetchNormal(url, init);
};
r = await panggil('GET', `/transactions/${refDanaWebhook}`);
t('ID webhook dipakai langsung tanpa tergantung sesi Snap', r.data.transaction.payment_status === 'PAID' && snapStatusCalls === 0);
globalThis.fetch = fetchNormal;

r = await panggil('POST', '/checkout', { product_code: 'tsel10', target_number: '081234567890', payment_method: 'ewallet' });
const refBadAmount = r.data.transaction.reference_id;
const sigBadAmount = createHash('sha512').update(`${refBadAmount}2001.00${env.MIDTRANS_SERVER_KEY}`).digest('hex');
r = await panggil('POST', '/webhook/midtrans', { order_id: refBadAmount, transaction_id: `mt-${refBadAmount}`, status_code: '200', gross_amount: '1.00', signature_key: sigBadAmount, transaction_status: 'settlement' });
t('webhook bertanda tangan dengan nominal salah tetap ditolak', r.status === 400 && trx(refBadAmount).payment_status === 'PENDING');

// --- sesi Snap order lain dan input sesi palsu tidak bisa mengonfirmasi order
snapInvoices.set(recoveryToken, snapInvoices.get(`tok-${refDanaWebhook}`));
r = await panggil('POST', `/transactions/${refBadAmount}/sync`, { snap_token: recoveryToken });
t('sesi Snap milik order lain ditolak sebelum konfirmasi', trx(refBadAmount).payment_status === 'PENDING' && r.data.payment_verification.state === 'unavailable');
r = await panggil('POST', `/transactions/${refBadAmount}/sync`, { snap_token: 'invalid' });
t('input sesi Snap tidak valid ditolak', r.status === 400);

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

// --- ping setup webhook: diverifikasi, tanpa mengubah transaksi atau mengirim order
const pingBody = { sed: 'ping-test', hook_id: 'hook-test', hook: { type: 'application/json' } };
env.DIGIFLAZZ_WEBHOOK_SECRET = 'wh-ping-test';
const pingSignature = 'sha1=' + createHmac('sha1', env.DIGIFLAZZ_WEBHOOK_SECRET).update(JSON.stringify(pingBody)).digest('hex');
const beforePing = order.length;
r = await panggil('POST', '/webhook/digiflazz', pingBody, null, { 'X-Digiflazz-Event': 'ping', 'X-Hub-Signature': pingSignature });
t('ping webhook valid mendapat HTTP 200 tanpa ref_id', r.status === 200 && r.data.success && r.data.signature_checked === true);
t('ping webhook tidak mengirim order', order.length === beforePing);
r = await panggil('POST', '/webhook/digiflazz', pingBody, null, { 'X-Digiflazz-Event': 'ping', 'X-Hub-Signature': 'sha1=invalid' });
t('ping webhook dengan signature salah tetap ditolak', r.status === 403);
r = await panggil('POST', '/webhook/digiflazz', pingBody);
t('ping resmi tanpa header event dan signature mendapat 200', r.status === 200 && r.data.hook_id === pingBody.hook_id && r.data.signature_checked === false);
t('ping resmi tanpa signature tidak memicu pengisian', order.length === beforePing);
const beforeDisguisedPing = JSON.stringify(db.raw.prepare('SELECT reference_id, payment_status, ppob_status, refund_status FROM transactions ORDER BY reference_id').all());
r = await panggil('POST', '/webhook/digiflazz', { ...pingBody, data: { ref_id: refBadAmount, status: 'Sukses', rc: '00' } });
t('payload transaksi tidak boleh menyamar sebagai ping tanpa signature', r.status === 403);
t('payload tersamar tidak mengubah transaksi atau mengirim order', order.length === beforePing && JSON.stringify(db.raw.prepare('SELECT reference_id, payment_status, ppob_status, refund_status FROM transactions ORDER BY reference_id').all()) === beforeDisguisedPing);

// --- kontrak cek saldo resmi memakai sufiks depo, bukan path cek-saldo
let saldoRequest = null;
globalThis.fetch = async (url, init) => {
  if (String(url).endsWith('/v1/cek-saldo')) {
    saldoRequest = { url: String(url), method: init.method, headers: init.headers, body: JSON.parse(init.body) };
    return new Response(JSON.stringify({ data: { deposit: 100000 } }));
  }
  return fetchNormal(url, init);
};
const depositResult = await cekSaldo(env);
t('cek saldo POST JSON dengan cmd deposit', saldoRequest.method === 'POST' && saldoRequest.headers['Content-Type'] === 'application/json' && saldoRequest.body.cmd === 'deposit');
t('signature cek saldo sesuai md5(username+apiKey+depo)', saldoRequest.body.sign === createHash('md5').update(`${env.DIGIFLAZZ_USERNAME}${env.DIGIFLAZZ_API_KEY}depo`).digest('hex'));
t('respons cek saldo tetap dibungkus data', depositResult.data.deposit === 100000);
globalThis.fetch = fetchNormal;

// --- refund gateway: verifikasi Core API, tanpa saldo/top-up ganda
async function kasusRefund({ payment = 'PAID', fulfilment = 'FAILED', provider = {} } = {}) {
  const hasil = await panggil('POST', '/checkout', { product_code: 'tsel10', target_number: '081234567890', payment_method: 'ewallet' });
  const ref = hasil.data.transaction.reference_id;
  const trusted = [...snapInvoices.values()].find(v => v.order_id === ref);
  Object.assign(trusted, { transaction_status: 'refund', refund_amount: '10700.00', refunds: [
    { refund_amount: '10700.00', bank_confirmed_at: new Date().toISOString() },
  ] }, provider);
  db.raw.prepare('UPDATE transactions SET payment_status = ?, ppob_status = ? WHERE reference_id = ?').run(payment, fulfilment, ref);
  const body = { order_id: ref, transaction_id: trusted.transaction_id, status_code: '200', gross_amount: '10700.00', transaction_status: 'refund', refund_amount: '10700.00' };
  body.signature_key = createHash('sha512').update(`${ref}20010700.00${env.MIDTRANS_SERVER_KEY}`).digest('hex');
  return { ref, trusted, body };
}
let kasus = await kasusRefund();
let orderSebelumRefund = order.length;
const saldoSebelumRefund = saldo();
r = await panggil('POST', '/webhook/midtrans', { ...kasus.body, signature_key: 'salah' });
t('refund tanpa signature valid diabaikan', r.data.processed === false && trx(kasus.ref).payment_status === 'PAID');
r = await panggil('POST', '/webhook/midtrans', kasus.body);
t('refund penuh terverifikasi -> REFUNDED dan SUCCESS', r.status === 200 && r.data.status === 'REFUNDED' && trx(kasus.ref).payment_status === 'REFUNDED' && trx(kasus.ref).refund_status === 'SUCCESS');
t('refund gateway tidak mengisi saldo atau mengirim topup', saldo() === saldoSebelumRefund && order.length === orderSebelumRefund);
r = await panggil('POST', '/webhook/midtrans', kasus.body);
t('notifikasi refund berulang aman', r.status === 200 && r.data.processed === false && saldo() === saldoSebelumRefund && order.length === orderSebelumRefund);
await panggil('POST', '/webhook/midtrans', { ...kasus.body, transaction_status: 'settlement' });
t('settlement lama tidak menimpa REFUNDED atau mengisi ulang', trx(kasus.ref).payment_status === 'REFUNDED' && order.length === orderSebelumRefund);
r = await panggil('GET', `/transactions/${kasus.ref}`);
t('API membedakan refund metode asal dari saldo', r.data.transaction.refund_destination === 'original');
r = await panggil('GET', `/transactions/${refG}`);
t('refund saldo lama tetap dilabeli wallet', r.data.transaction.refund_destination === 'wallet');

kasus = await kasusRefund({ payment: 'PENDING' });
orderSebelumRefund = order.length;
await panggil('POST', '/webhook/midtrans', kasus.body);
t('refund datang sebelum settlement tidak memicu order', trx(kasus.ref).payment_status === 'REFUNDED' && order.length === orderSebelumRefund);

for (const [nama, provider] of [
  ['status settlement', { transaction_status: 'settlement' }],
  ['refund parsial', { transaction_status: 'partial_refund', refund_amount: '5000.00' }],
  ['refund penuh dengan nominal kurang', { refund_amount: '5000.00' }],
  ['refund tanpa nominal', { refund_amount: undefined }],
  ['gross amount salah', { gross_amount: '1.00' }],
  ['mata uang salah', { currency: 'USD' }],
  ['Core API gagal', { status_code: '401' }],
]) {
  kasus = await kasusRefund({ provider });
  orderSebelumRefund = order.length;
  r = await panggil('POST', '/webhook/midtrans', kasus.body);
  t(`refund ditahan jika Core API ${nama}`, [502, 503].includes(r.status) && trx(kasus.ref).payment_status === 'PAID' && trx(kasus.ref).refund_status === 'NONE' && order.length === orderSebelumRefund);
}

kasus = await kasusRefund();
const asing = await kasusRefund();
r = await panggil('POST', '/webhook/midtrans', { ...kasus.body, transaction_id: asing.trusted.transaction_id });
t('ID refund order lain ditolak sebelum metadata tercemar', r.status === 502 && trx(kasus.ref).payment_status === 'PAID'
  && !JSON.parse(db.raw.prepare('SELECT value FROM app_meta WHERE key = ?').get(`midtrans:${kasus.ref}`).value).transaction_id);

kasus = await kasusRefund();
orderSebelumRefund = order.length;
r = await panggil('GET', `/transactions/${kasus.ref}`);
t('status lookup memulihkan refund PAID+FAILED tanpa webhook', r.data.transaction.payment_status === 'REFUNDED' && r.data.transaction.refund_destination === 'original' && order.length === orderSebelumRefund);

kasus = await kasusRefund({ payment: 'PENDING' });
db.raw.prepare("UPDATE transactions SET created_at = datetime('now', '-5 minutes') WHERE reference_id = ?").run(kasus.ref);
orderSebelumRefund = order.length;
await worker.scheduled({ cron: '*/5 * * * *' }, env, ctx); await selesai();
t('cron pending mengenali refund tanpa mengirim order', trx(kasus.ref).payment_status === 'REFUNDED' && !order.slice(orderSebelumRefund).some(o => o.ref_id === kasus.ref));

kasus = await kasusRefund();
db.raw.prepare("UPDATE transactions SET payment_method = 'wallet' WHERE reference_id = ?").run(kasus.ref);
r = await panggil('POST', '/webhook/midtrans', kasus.body);
t('webhook Midtrans tidak bisa merefund transaksi wallet', r.status === 400 && trx(kasus.ref).payment_status === 'PAID' && saldo() === saldoSebelumRefund);

kasus = await kasusRefund({ fulfilment: 'SUCCESS' });
orderSebelumRefund = order.length;
const bersamaan = await Promise.all([panggil('POST', '/webhook/midtrans', kasus.body), panggil('POST', '/webhook/midtrans', kasus.body)]);
t('dua refund bersamaan hanya mencatat sekali', bersamaan.filter(v => v.data.processed === true).length === 1 && trx(kasus.ref).payment_status === 'REFUNDED');
t('refund tidak mengubah hasil produk atau mengirim ulang', trx(kasus.ref).ppob_status === 'SUCCESS' && order.length === orderSebelumRefund);

// --- probe URL tidak pernah mengubah transaksi
const sebelumProbe = JSON.stringify(db.raw.prepare('SELECT * FROM transactions ORDER BY reference_id').all());
for (const method of ['GET', 'HEAD', 'POST']) {
  const response = await worker.fetch(new Request('https://cell.unifras.com/api/webhook/midtrans', { method }), env, ctx);
  t(`probe webhook ${method} mendapat 200`, response.status === 200 && (method === 'HEAD' || (await response.json()).processed === false));
}
const unknown = { order_id: 'UNFTEST_UNKNOWN', status_code: '200', gross_amount: '1.00', transaction_status: 'settlement' };
unknown.signature_key = createHash('sha512').update(`${unknown.order_id}2001.00${env.MIDTRANS_SERVER_KEY}`).digest('hex');
r = await panggil('POST', '/webhook/midtrans', unknown);
t('notifikasi valid referensi tak dikenal di-ack tanpa proses', r.status === 200 && r.data.processed === false);
t('probe tidak mengubah transaksi', sebelumProbe === JSON.stringify(db.raw.prepare('SELECT * FROM transactions ORDER BY reference_id').all()));

// --- autorefund pembayaran eksternal
const autoEnv = { ...env, MIDTRANS_AUTO_REFUND: 'true' };
const mundur = ref => db.raw.prepare("UPDATE transactions SET updated_at = datetime('now','-6 minutes') WHERE reference_id = ?").run(ref);
async function kasusAuto(provider = {}) {
  const k = await kasusRefund({ provider: { transaction_status: 'settlement', payment_type: 'dana', refund_amount: undefined, refunds: [], ...provider } });
  db.raw.prepare("UPDATE transactions SET provider_status = 'Gagal', provider_rc = '45' WHERE reference_id = ?").run(k.ref);
  return k;
}
let a = await kasusAuto();
let nRefund = refundRequests.length;
let nOrder = order.length;
let nSaldo = saldo();
await Promise.all([prosesRefundOtomatis(autoEnv, db, a.ref), prosesRefundOtomatis(autoEnv, db, a.ref)]);
t('kegagalan final DANA otomatis direfund satu kali', trx(a.ref).payment_status === 'REFUNDED' && trx(a.ref).refund_status === 'SUCCESS' && refundRequests.length === nRefund + 1);
t('autorefund memakai transaction_id dan nominal invoice penuh', refundRequests.at(-1).url.endsWith(`/${a.trusted.transaction_id}/refund`) && refundRequests.at(-1).amount === 10700);
t('sandbox refund tetap ke sandbox dan tidak mengubah saldo/topup', refundRequests.at(-1).url.startsWith('https://api.sandbox.midtrans.com/') && saldo() === nSaldo && order.length === nOrder);
await prosesRefundOtomatis(autoEnv, db, a.ref);
t('transaksi sudah refund tidak diajukan lagi', refundRequests.length === nRefund + 1);

refundMode = 'accepted';
a = await kasusAuto();
await prosesRefundOtomatis(autoEnv, db, a.ref);
nRefund = refundRequests.length;
t('refund approved belum dianggap dana sudah kembali', trx(a.ref).payment_status === 'PAID' && trx(a.ref).refund_status === 'PENDING');
await prosesRefundOtomatis(autoEnv, db, a.ref);
t('lease mencegah pengajuan ulang saat proses', refundRequests.length === nRefund);
mundur(a.ref); await prosesRefundOtomatis(autoEnv, db, a.ref);
t('poll refund diterima tidak mengirim POST kedua', refundRequests.length === nRefund && trx(a.ref).refund_status === 'PENDING');
a.trusted.refunds[0].bank_confirmed_at = new Date().toISOString();
mundur(a.ref); await prosesRefundOtomatis(autoEnv, db, a.ref);
t('bank confirmed menyelesaikan refund pending', trx(a.ref).payment_status === 'REFUNDED' && trx(a.ref).refund_status === 'SUCCESS');

refundMode = 'timeout-before';
a = await kasusAuto();
await prosesRefundOtomatis(autoEnv, db, a.ref);
const keyTimeout = refundRequests.at(-1).refund_key;
t('timeout refund tetap pending', trx(a.ref).payment_status === 'PAID' && trx(a.ref).refund_status === 'PENDING');
refundMode = 'confirmed';
mundur(a.ref); await prosesRefundOtomatis(autoEnv, db, a.ref);
t('retry setelah timeout memakai refund_key yang sama', refundRequests.at(-1).refund_key === keyTimeout && trx(a.ref).payment_status === 'REFUNDED');

refundMode = 'timeout-after';
a = await kasusAuto();
await prosesRefundOtomatis(autoEnv, db, a.ref);
nRefund = refundRequests.length;
mundur(a.ref); await prosesRefundOtomatis(autoEnv, db, a.ref);
t('timeout setelah diterima dipulihkan lewat GET tanpa POST lagi', refundRequests.length === nRefund && trx(a.ref).refund_status === 'PENDING');
refundMode = 'confirmed';

for (const [nama, provider] of [ ['virtual account', { payment_type: 'bank_transfer' }], ['refund parsial', { transaction_status: 'partial_refund', refund_amount: '5000.00' }] ]) {
  a = await kasusAuto(provider); nRefund = refundRequests.length;
  await prosesRefundOtomatis(autoEnv, db, a.ref);
  t(`${nama} masuk review tanpa refund ganda`, trx(a.ref).refund_status === 'MANUAL_REVIEW' && refundRequests.length === nRefund && saldo() === nSaldo);
}
for (const status of ['PENDING', 'SUCCESS']) {
  a = await kasusAuto(); nRefund = refundRequests.length;
  db.raw.prepare('UPDATE transactions SET ppob_status = ? WHERE reference_id = ?').run(status, a.ref);
  await prosesRefundOtomatis(autoEnv, db, a.ref);
  t(`pengisian ${status} tidak direfund otomatis`, refundRequests.length === nRefund && trx(a.ref).refund_status === 'NONE');
}
a = await kasusAuto(); nRefund = refundRequests.length;
db.raw.prepare('UPDATE transactions SET provider_status = NULL WHERE reference_id = ?').run(a.ref);
await prosesRefundOtomatis(autoEnv, db, a.ref);
t('gagal ambigu tanpa konfirmasi provider masuk review', trx(a.ref).refund_status === 'MANUAL_REVIEW' && refundRequests.length === nRefund);

for (const rc of ['01', '70']) {
  a = await kasusAuto(); nRefund = refundRequests.length;
  db.raw.prepare('UPDATE transactions SET provider_rc = ? WHERE reference_id = ?').run(rc, a.ref);
  await prosesRefundOtomatis(autoEnv, db, a.ref);
  t(`timeout Digiflazz ${rc} tidak direfund meski status Gagal`, trx(a.ref).refund_status === 'MANUAL_REVIEW' && refundRequests.length === nRefund);
}

refundMode = 'rejected';
a = await kasusAuto(); await prosesRefundOtomatis(autoEnv, db, a.ref);
t('refund API tidak aktif masuk review tanpa kredit wallet', trx(a.ref).refund_status === 'MANUAL_REVIEW' && trx(a.ref).payment_status === 'PAID' && saldo() === nSaldo);
refundMode = 'confirmed';

a = await kasusAuto(); nRefund = refundRequests.length;
await catatMeta(db, `refund:${a.ref}`, { first_attempt_at: new Date(Date.now() - 8 * 86400000).toISOString(), refund_key: `UNF-REFUND-${a.ref}`, attempts: 1 });
await prosesRefundOtomatis(autoEnv, db, a.ref);
t('refund_key lewat 7 hari tidak diganti untuk mencoba lagi', trx(a.ref).refund_status === 'MANUAL_REVIEW' && refundRequests.length === nRefund);

a = await kasusAuto(); nRefund = refundRequests.length;
await prosesRefundOtomatis(env, db, a.ref);
t('flag mati tidak melakukan refund', refundRequests.length === nRefund && trx(a.ref).refund_status === 'NONE');

a = await kasusAuto(); nRefund = refundRequests.length;
db.raw.prepare("UPDATE transactions SET ppob_status = 'PENDING', provider_status = NULL WHERE reference_id = ?").run(a.ref);
jawabanDigiflazz.set(a.ref, { status: 'Gagal', rc: '45', message: 'IP tidak diizinkan' });
await prosesOrder(autoEnv, db, a.ref);
t('alur order gagal langsung menjalankan autorefund', trx(a.ref).payment_status === 'REFUNDED' && refundRequests.length === nRefund + 1);

a = await kasusAuto(); nRefund = refundRequests.length;
db.raw.prepare("UPDATE transactions SET updated_at = datetime('now', '-6 hours') WHERE reference_id = ?").run(a.ref);
await cekRefundMenggantung(autoEnv, db, 1);
t('cron memulihkan refund gagal yang belum diantrikan', trx(a.ref).payment_status === 'REFUNDED' && refundRequests.length === nRefund + 1);

a = await kasusAuto(); nRefund = refundRequests.length;
db.raw.prepare("UPDATE transactions SET refund_status = 'PROCESSING' WHERE reference_id = ?").run(a.ref);
await prosesRefundOtomatis(autoEnv, db, a.ref);
t('lease aktif tidak direbut worker kedua', refundRequests.length === nRefund);
mundur(a.ref); await prosesRefundOtomatis(autoEnv, db, a.ref);
t('lease kedaluwarsa bisa dipulihkan', trx(a.ref).payment_status === 'REFUNDED' && refundRequests.length === nRefund + 1);

a = await kasusAuto();
db.raw.prepare("UPDATE transactions SET user_id='u1', refund_status='PROCESSING' WHERE reference_id=?").run(a.ref);
const nSaldoLock = saldo();
await refundKeSaldo(db, trx(a.ref), 'uji race');
t('refund wallet admin tidak bisa balapan dengan refund gateway', saldo() === nSaldoLock && trx(a.ref).payment_status === 'PAID');

a = await kasusAuto({ transaction_status: 'pending' }); nRefund = refundRequests.length;
await prosesRefundOtomatis(autoEnv, db, a.ref);
t('pembayaran belum settlement tidak diajukan refund', refundRequests.length === nRefund && trx(a.ref).refund_status === 'PENDING');

refundMode = 'duplicate';
a = await kasusAuto(); await prosesRefundOtomatis(autoEnv, db, a.ref);
t('jawaban duplicate refund ID tetap direkonsiliasi', trx(a.ref).payment_status === 'PAID' && trx(a.ref).refund_status === 'PENDING');
refundMode = 'confirmed';

a = await kasusAuto();
db.raw.prepare("UPDATE transactions SET ppob_status='PENDING', provider_status=NULL WHERE reference_id=?").run(a.ref);
const failedEvent = { data: { ref_id: a.ref, status: 'Gagal', rc: '45', message: 'IP tidak dikenali' } };
const failedSig = 'sha1=' + createHmac('sha1', env.DIGIFLAZZ_WEBHOOK_SECRET).update(JSON.stringify(failedEvent)).digest('hex');
env.MIDTRANS_AUTO_REFUND = 'true';
await panggil('POST', '/webhook/digiflazz', failedEvent, null, { 'X-Hub-Signature': failedSig });
delete env.MIDTRANS_AUTO_REFUND;
t('callback gagal Digiflazz memicu refund background', trx(a.ref).payment_status === 'REFUNDED');

console.log(`\nHASIL: ${lulus} lulus, ${gagal} gagal`);
process.exit(gagal ? 1 : 0);
