/**
 * UNIFRAS Cell — Cloudflare Worker + D1.
 * Port dari ppob-service (Express + PostgreSQL). Selisih utama:
 *   - pg pool -> env.DB (D1, SQLite)
 *   - $1,$2 -> ?1,?2 (D1 positionals)
 *   - cookie JWT lokal + verifikasi token dari landing page (HS256 sama)
 */
import PROVIDERS from './providers.js';
import { buatPayloadDinamis } from './qris.js';
import { renderQrPng } from './qr-png.js';
import { buatSnapTransaction, snapBaseUrl, verifikasiSignature, ambilStatusMidtrans } from './midtrans.js';
import { kirimOrder as digiflazzKirimOrder } from './digiflazz.js';
import { md5Hex } from './md5.js';
import { verifikasiWebhookDigiflazz, petakanStatusDigiflazz } from './digiflazz-webhook.js';

const JSON_HEADERS = { 'Content-Type': 'application/json; charset=utf-8' };

const json = (body, status = 200, extra = {}) =>
  new Response(JSON.stringify(body), { status, headers: { ...JSON_HEADERS, ...extra } });

const enc = new TextEncoder();

/* Kirim order ke Digiflazz untuk transaksi yang sudah PAID. Idempoten:
 * hanya jalan bila ppob_status masih null/QUEUED. Dipakai oleh webhook
 * Midtrans, konfirmasi manual admin (QRIS), dan sinkronisasi status.
 * Field serial number Digiflazz = `sn` (bukan serial_number). */
async function fulfilDigiflazz(env, db, orderId) {
  if (!env.DIGIFLAZZ_USERNAME || !env.DIGIFLAZZ_API_KEY) return;
  const trx = await db.prepare('SELECT * FROM transactions WHERE reference_id = ?1').bind(orderId).first();
  if (!trx) return;
  if (trx.ppob_status != null && trx.ppob_status !== 'QUEUED') return;
  try {
    await db.prepare("UPDATE transactions SET ppob_status = 'QUEUED', updated_at = datetime('now') WHERE reference_id = ?1").bind(orderId).run();
    const res = await digiflazzKirimOrder(env, {
      refId: orderId,
      sku: trx.product_code,
      customerNo: trx.target_number,
    });
    const data = res?.data || {};
    const rc = String(data.status || '');
    const mapRc = { Sukses: 'SUCCESS', Gagal: 'FAILED', Pending: 'PENDING' };
    const ppobStatus = mapRc[rc] || (rc ? 'PENDING' : 'FAILED');
    await db.prepare(
      "UPDATE transactions SET ppob_status = ?1, serial_number = COALESCE(?2, serial_number), provider_status = ?3, provider_rc = ?4, provider_message = ?5, updated_at = datetime('now') WHERE reference_id = ?6"
    ).bind(
      ppobStatus,
      data.sn || null,
      data.status || null,
      data.rc || null,
      data.message || null,
      orderId
    ).run();
  } catch (err) {
    await db.prepare("UPDATE transactions SET ppob_status = 'FAILED', provider_message = ?1, updated_at = datetime('now') WHERE reference_id = ?2").bind(String(err.message || 'order_error'), orderId).run();
  }
}

const b64url = (bytes) => {
  let s = '';
  for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

const b64urlDecode = (str) => {
  const s = atob(str.replace(/-/g, '+').replace(/_/g, '/'));
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
};

async function verifyJwt(token, secret) {
  try {
    const [h, p, s] = String(token).split('.');
    if (!h || !p || !s) return null;
    const key = await crypto.subtle.importKey(
      'raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']
    );
    const ok = await crypto.subtle.verify('HMAC', key, b64urlDecode(s), enc.encode(`${h}.${p}`));
    if (!ok) return null;
    const payload = JSON.parse(new TextDecoder().decode(b64urlDecode(p)));
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

const parseCookies = (header) => {
  const out = {};
  for (const part of String(header || '').split(';')) {
    const i = part.indexOf('=');
    if (i < 0) continue;
    out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
};

/* Pelayat (viewer) sesi: token bisa datang dari kuki domain atau ?sso_token. */
async function resolveViewer(request, env) {
  const url = new URL(request.url);
  const cookies = parseCookies(request.headers.get('Cookie'));
  const secret = env.JWT_SECRET;
  const token = url.searchParams.get('sso_token') || cookies.auth_token;
  if (!token) return { token: null, user: null };
  const user = await verifyJwt(token, secret);
  return { token, user };
}

const REF_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const buatReference = () => {
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  return 'UNF' + [...bytes].map((b) => REF_ALPHABET[b % REF_ALPHABET.length]).join('');
};

/* Margin emas UNIFRAS: pulsa/data flat Rp500, PLN/pasca Rp1.500, game 5%. */
function hargaJual(kategori, biaya) {
  const k = String(kategori || '').toLowerCase();
  if (k.includes('pln') || k.includes('pasca')) return biaya + 1500;
  if (k.includes('game')) return Math.round(biaya * 1.05);
  return biaya + 500;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const pathApi = url.pathname.replace(/^\/api/, '') || '/';
    const path = url.pathname.startsWith('/api') ? pathApi : url.pathname;
    const method = request.method;
    const db = env.DB;

    if (method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: {
          'Access-Control-Allow-Origin': request.headers.get('Origin') || '*',
          'Access-Control-Allow-Credentials': 'true',
          'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type,Authorization',
        },
      });
    }

    /* ------------------------------------------------------------ GET /products */
    if (pathApi === '/products' && method === 'GET') {
      const kategori = url.searchParams.get('category');
      const brand = url.searchParams.get('brand');
      let sql = "SELECT * FROM products WHERE status = 'active'";
      const binds = [];
      if (kategori) { sql += ' AND LOWER(category) = ?'; binds.push(kategori.toLowerCase()); }
      if (brand) { sql += ' AND LOWER(brand) = ?'; binds.push(brand.toLowerCase()); }
      sql += ' ORDER BY selling_price ASC';

      try {
        const { results } = await db.prepare(sql).bind(...binds).all();
        return json({ success: true, count: results.length, products: results });
      } catch (err) {
        return json({ success: false, message: 'Gagal membaca katalog produk.', error: err.message }, 500);
      }
    }

    /* --------------------------------------------------------- GET /providers */
    if (pathApi === '/providers' && method === 'GET') {
      const { results } = await db
        .prepare("SELECT LOWER(brand) AS brand, COUNT(*) AS count FROM products WHERE status = 'active' GROUP BY LOWER(brand)")
        .all();
      const countMap = new Map((results || []).map((r) => [r.brand, Number(r.count)]));
      const list = PROVIDERS.map((p) => {
        const aktif = countMap.get(String(p.brand).toLowerCase()) || 0;
        return { ...p, productCount: aktif, isAvailable: aktif > 0 };
      });
      return json({ success: true, count: list.length, providers: list });
    }

    /* -------------------------------------------------------------- GET /me */
    if (pathApi === '/me' && method === 'GET') {
      const { user } = await resolveViewer(request, env);
      if (!user) return json({ success: true, user: null, message: 'Tamu' });
      const saldo = await db
        .prepare('SELECT balance FROM wallets WHERE user_id = ?')
        .bind(user.id)
        .first();
      return json({
        success: true,
        user: { id: user.id, name: user.name, email: user.email, role: user.role || 'user' },
        balance: Number(saldo?.balance ?? 0),
      });
    }

    /* ----------------------------------------- POST /sso/handshake */
    /* Frontend cell mengirim sso_token dari URL (dibawa oleh sso-bounce).
       Validasi token, balas data user. Kuki domain .unifras.com sudah
       dibawa otomatis oleh browser, jadi ini hanya memastikan token sah. */
    if (pathApi === '/sso/handshake' && method === 'POST') {
      const body = await request.json().catch(() => null);
      const token = body?.sso_token;
      if (!token) return json({ success: false, message: 'sso_token wajib.' }, 400);
      const decoded = await verifyJwt(token, env.JWT_SECRET);
      if (!decoded) return json({ success: false, message: 'Token tidak valid.' }, 401);
      const saldo = await db
        .prepare('SELECT balance FROM wallets WHERE user_id = ?')
        .bind(decoded.id)
        .first();
      return json({
        success: true,
        user: { id: decoded.id, name: decoded.name, email: decoded.email, role: decoded.role || 'user' },
        balance: Number(saldo?.balance ?? 0),
      });
    }

    /* ----------------------------------------- GET|POST /logout (cell) */
    /* Logout dari cell juga menghapus cookie auth_token. Tanpa ini,
       keluar dari cell hanya membersihkan state JS, cookie tetap hidup. */
    if (pathApi === '/logout' && (method === 'GET' || method === 'POST')) {
      const domain = (env.COOKIE_DOMAIN || '').trim();
      const pakaiDomain = domain && !/localhost|127\.0\.0\.1/.test(domain) && domain.includes('.');
      const headers = new Headers({ 'Cache-Control': 'no-store' });
      headers.append('Set-Cookie', `auth_token=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax${pakaiDomain ? `; Domain=${domain}` : ''}`);
      headers.append('Set-Cookie', `unifras_user=; Path=/; Max-Age=0; SameSite=Lax${pakaiDomain ? `; Domain=${domain}` : ''}`);
      if (method === 'GET') {
        headers.set('Location', env.URL_PORTAL || 'https://unifras.com');
        return new Response(null, { status: 303, headers });
      }
      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { ...headers, 'Content-Type': 'application/json; charset=utf-8' },
      });
    }

    /* ---------------------------------------------------------- GET /kesiapan */
    if (pathApi === '/kesiapan' && method === 'GET') {
      const cek = async (sql) => {
        try { return { ok: true, rows: (await db.prepare(sql).first())?.n ?? 0 }; }
        catch (err) { return { ok: false, error: err.message }; }
      };
      const produk = await cek("SELECT COUNT(*) AS n FROM products WHERE status = 'active'");
      return json({
        success: true,
        database: produk.ok,
        products_active: produk.rows,
        gateway: {
          midtrans: Boolean(env.MIDTRANS_SERVER_KEY),
          digiflazz: Boolean(env.DIGIFLAZZ_USERNAME && env.DIGIFLAZZ_API_KEY),
        },
        checked_at: new Date().toISOString(),
      });
    }

    /* ------------------------------------------------------ GET /riwayat */
    if (pathApi === '/riwayat' && method === 'GET') {
      const { user } = await resolveViewer(request, env);
      /* Endpoint status pasif: tamu tak boleh kena 401, balas 200
         authenticated:false agar frontend memakai riwayat lokal tamu. */
      if (!user) {
        return json({ success: true, authenticated: false, transactions: [] });
      }
      const limit = Math.min(Math.max(parseInt(url.searchParams.get('limit'), 10) || 20, 1), 100);
      const { results } = await db
        .prepare('SELECT * FROM transactions WHERE user_id = ? ORDER BY created_at DESC LIMIT ?')
        .bind(user.id, limit)
        .all();
      return json({ success: true, count: results.length, transactions: results });
    }

    /* -------------------------------------- GET /transactions/:referenceId */
    if (pathApi.startsWith('/transactions/') && method === 'GET') {
      const ref = decodeURIComponent(path.slice('/transactions/'.length));
      let row = await db.prepare('SELECT * FROM transactions WHERE reference_id = ?').bind(ref).first();
      if (!row) return json({ success: false, message: 'Transaksi tidak ditemukan.' }, 404);

      /* Jika masih PENDING dan dibayar via Midtrans Snap (e-wallet), tarik status
         terbaru dari Midtrans agar tak bergantung sepenuhnya pada webhook. QRIS
         statik UNIFRAS tidak lewat Midtrans sehingga dilewati. */
      const gw = String(row.payment_gateway || row.payment_method || '').toLowerCase();
      if (row.payment_status === 'PENDING' && (gw === 'ewallet' || gw === 'midtrans' || gw === 'va') && env.MIDTRANS_SERVER_KEY) {
        try {
          const mt = await ambilStatusMidtrans(env, { orderId: ref });
          const ts = String(mt?.transaction_status || '').toLowerCase();
          const map = { capture: 'PAID', settlement: 'PAID', pending: 'PENDING', deny: 'FAILED', expire: 'EXPIRED', cancel: 'CANCELLED' };
          const baru = map[ts];
          if (baru && baru !== 'PENDING') {
            await db.prepare("UPDATE transactions SET payment_status = ?1, updated_at = datetime('now') WHERE reference_id = ?2")
              .bind(baru, ref).run();
            row = await db.prepare('SELECT * FROM transactions WHERE reference_id = ?').bind(ref).first();
          }
        } catch (err) {
          console.error('Sinkronisasi Midtrans gagal:', err.message);
        }
      }

      return json({ success: true, transaction: row });
    }

    /* ---------------------------------------------- GET /egress-ip (admin) */
    if (pathApi === '/egress-ip' && method === 'GET') {
      const { user } = await resolveViewer(request, env);
      if (user?.role !== 'admin') return json({ success: false, message: 'Hanya admin.' }, 403);
      let egressIp = null;
      try {
        const t = await fetch('https://www.cloudflare.com/cdn-cgi/trace', {
          headers: { 'User-Agent': 'UNIFRAS-Cell/1.0' },
        }).then((r) => r.text());
        egressIp = t.match(/^ip=(.+)$/m)?.[1]?.trim() || null;
      } catch { /* trace gagal, biarkan null */ }
      return json({
        success: true,
        egress_ip: egressIp,
        note: 'IP ini yang perlu di-whitelist di Digiflazz (Production IP).',
      });
    }

    /* ------------------------------------------- GET /payment-methods */
    /* Bentuk respons mengikuti kontrak ppob-service/src/payments/registri.js:
       { kode, nama, jenis, prioritas }. Frontend cell.js membaca field itu,
       bukan { id, name, type } — versi sebelumnya membuat daftar metode
       tampil sebagai "undefined Rp 0". */
    if (pathApi === '/payment-methods' && method === 'GET') {
      const daftar = [];
      if (env.MIDTRANS_SERVER_KEY) {
        daftar.push({ kode: 'ewallet', nama: 'E-Wallet', jenis: 'ewallet', deskripsi: 'GoPay, OVO, DANA, ShopeePay', prioritas: 1, biaya_label: 'Gratis' });
        daftar.push({ kode: 'qris', nama: 'QRIS', jenis: 'qris', deskripsi: 'Semua aplikasi berlogo QRIS', prioritas: 2, biaya_label: 'Gratis' });
      }
      if (env.WALLET_ENABLED === 'true') {
        daftar.push({ kode: 'wallet', nama: 'Saldo UNIFRAS', jenis: 'wallet', deskripsi: 'Bayar langsung dengan saldo', prioritas: 5, biaya_label: 'Gratis' });
      }
      return json({ success: true, methods: daftar });
    }

    /* ------------------------------------------------------- POST /checkout */
    if (pathApi === '/checkout' && method === 'POST') {
      const body = await request.json().catch(() => null);
      if (!body) return json({ success: false, message: 'Format permintaan tidak valid.' }, 400);

      const { user } = await resolveViewer(request, env);
      const target = String(body.target_number || '').trim();
      const kode = String(body.product_code || '').trim();
      const metode = String(body.payment_method || body.payment_gateway || 'midtrans').trim();

      if (!/^\d{6,20}$/.test(target)) {
        return json({ success: false, message: 'Nomor tujuan tidak valid.' }, 400);
      }
      if (!kode) return json({ success: false, message: 'Produk belum dipilih.' }, 400);

      const produk = await db
        .prepare("SELECT * FROM products WHERE product_code = ? AND status = 'active'")
        .bind(kode)
        .first();
      if (!produk) return json({ success: false, message: 'Produk tidak tersedia.' }, 404);

      const nominal = Number(produk.selling_price);

      if (metode === 'saldo') {
        if (!user) return json({ success: false, message: 'Masuk dulu untuk membayar dengan saldo.' }, 401);
        const dompet = await db.prepare('SELECT balance FROM wallets WHERE user_id = ?').bind(user.id).first();
        if (Number(dompet?.balance ?? 0) < nominal) {
          return json({ success: false, message: 'Saldo tidak cukup.' }, 400);
        }
      }

      const reference = buatReference();
      const id = `trx_${Date.now()}`;
      if (metode === 'saldo') {
        const potong = await db
          .prepare('UPDATE wallets SET balance = balance - ?1, updated_at = datetime(\'now\') WHERE user_id = ?2 AND balance >= ?1')
          .bind(nominal, user.id)
          .run();
        if (!potong.meta.changes) {
          return json({ success: false, message: 'Saldo tidak cukup.' }, 400);
        }
      }

      await db
        .prepare(`INSERT INTO transactions (id, reference_id, user_id, target_number, product_code, amount, payment_status, payment_method, created_at)
                  VALUES (?1, ?2, ?3, ?4, ?5, ?6, 'PENDING', ?7, datetime('now'))`)
        .bind(id, reference, user?.id || 'guest', target, kode, nominal, metode)
        .run();

      if (metode === 'saldo') {
        await db
          .prepare(`INSERT INTO wallet_transactions (id, user_id, reference_id, amount, type, description, created_at)
                    VALUES (?1, ?2, ?3, ?4, 'DEBIT', ?5, datetime('now'))`)
          .bind(`wt_${Date.now()}`, user.id, reference, nominal, `Pembelian ${produk.product_name}`)
          .run();
      }

      const gatewayMidtrans = ['midtrans', 'ewallet', 'va'].includes(metode);

      if (gatewayMidtrans) {
        if (!env.MIDTRANS_SERVER_KEY) {
          return json({ success: false, message: 'Gateway pembayaran belum aktif.' }, 503);
        }
        const enabledPayments = { midtrans: null, ewallet: ['gopay', 'shopeepay', 'dana', 'ovo'], va: ['bca', 'bni', 'bri', 'mandiri', 'permata'] }[metode];
        let snap;
        try {
          snap = await buatSnapTransaction(env, {
            reference,
            grossAmount: nominal,
            productName: produk.product_name,
            customer: user ? { first_name: user.name, email: user.email } : {},
            enabledPayments,
          });
        } catch (err) {
          return json({ success: false, message: `Gagal membuat tagihan: ${err.message}` }, 502);
        }
        const transaksi = {
          reference_id: reference,
          amount: nominal,
          payment_status: 'PENDING',
          ppob_status: null,
          product_code: produk.product_code,
          product_name: produk.product_name,
          target_number: target,
          payment_gateway: metode,
          payment_method: metode,
          serial_number: null,
          instruksi: { tipe: 'snap', snap_url: snap.redirect_url, snap_token: snap.token },
        };
        return json({ success: true, transaction: transaksi, snap: snap });
      }

      if (metode === 'qris') {
        const payload = buatPayloadDinamis(nominal, reference);
        const transaksi = {
          reference_id: reference,
          amount: nominal,
          payment_status: 'PENDING',
          ppob_status: null,
          product_code: produk.product_code,
          product_name: produk.product_name,
          target_number: target,
          payment_gateway: 'qris',
          payment_method: metode,
          serial_number: null,
          instruksi: {
            tipe: 'qris',
            qr_image: `/api/qris/${reference}.png`,
            nmid: 'ID1026582967224',
            nominal,
            pesan: `Scan QRIS, nominal Rp ${nominal.toLocaleString('id-ID')} terisi otomatis.`,
          },
        };
        return json({ success: true, transaction: transaksi, qris: { payload, nominal } });
      }

      const transaksi = {
        reference_id: reference,
        amount: nominal,
        payment_status: 'PENDING',
        ppob_status: null,
        product_code: produk.product_code,
        product_name: produk.product_name,
        target_number: target,
        payment_gateway: 'manual_bank',
        payment_method: metode,
        serial_number: null,
        instruksi: {
          tipe: 'manual_bank',
          pesan: `Transfer tepat Rp ${nominal.toLocaleString('id-ID')} ke rekening UNIFRAS.`,
        },
      };
      return json({ success: true, transaction: transaksi });
    }

    /* ----------------------------------------- GET /qris/:ref.png */
    if (pathApi.startsWith('/qris/') && method === 'GET') {
      const ref = pathApi.slice('/qris/'.length).replace(/\.png$/, '');
      if (!ref) return json({ success: false, message: 'Referensi kosong.' }, 400);

      const trx = await db
        .prepare('SELECT reference_id, amount, payment_status FROM transactions WHERE reference_id = ?')
        .bind(ref)
        .first();
      if (!trx) return json({ success: false, message: 'Transaksi tidak ditemukan.' }, 404);

      const png = renderQrPng(buatPayloadDinamis(Number(trx.amount), trx.reference_id));
      return new Response(png, {
        headers: {
          'Content-Type': 'image/png',
          'Cache-Control': 'no-store, must-revalidate',
        },
      });
    }

    /* --------------------------------------------- POST /products/sync (admin) */
    if (pathApi === '/products/sync' && method === 'POST') {
      const { user } = await resolveViewer(request, env);
      if (user?.role !== 'admin') {
        return json({ success: false, message: 'Hanya admin.' }, 403);
      }
      if (!env.DIGIFLAZZ_USERNAME || !env.DIGIFLAZZ_API_KEY) {
        return json({ success: false, message: 'Kredensial Digiflazz belum diset.' }, 400);
      }

      const signature = md5Hex(env.DIGIFLAZZ_USERNAME + env.DIGIFLAZZ_API_KEY + 'pricelist');

      const r = await fetch('https://api.digiflazz.com/v1/price-list', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cmd: 'prepaid', username: env.DIGIFLAZZ_USERNAME, sign: signature }),
      });
      const hasil = await r.json().catch(() => null);
      const daftar = hasil?.data;
      if (!Array.isArray(daftar)) {
        return json({ success: false, message: hasil?.data?.message || 'Respons Digiflazz tidak dikenal.' }, 429);
      }

      const stmt = db.prepare(
        `INSERT INTO products (product_code, product_name, category, brand, cost_price, selling_price, status)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)
         ON CONFLICT (product_code) DO UPDATE SET
           product_name = excluded.product_name,
           cost_price = excluded.cost_price,
           selling_price = excluded.selling_price,
           status = excluded.status`
      );

      const batch = [];
      for (const item of daftar) {
        const biaya = parseFloat(item.price);
        if (!Number.isFinite(biaya)) continue;
        const kategori = String(item.category || '').toLowerCase();
        batch.push(
          stmt.bind(
            item.buyer_sku_code,
            item.product_name,
            kategori,
            item.brand || '',
            biaya,
            hargaJual(kategori, biaya),
            item.buyer_product_status && item.seller_product_status ? 'active' : 'inactive'
          )
        );
      }

      for (let i = 0; i < batch.length; i += 50) {
        await db.batch(batch.slice(i, i + 50));
      }

      return json({ success: true, message: `Tersinkronisasi ${batch.length} produk.`, count: batch.length });
    }

    /* ------------------------------------------------- GET /health */
    /* ----------------------------------------- POST /webhook/midtrans */
    if (pathApi === '/webhook/midtrans' && method === 'POST') {
      const body = await request.json().catch(() => null);
      if (!body) return json({ success: false, message: 'Payload tidak valid.' }, 400);

      const orderId = String(body.order_id || '');
      const statusCode = String(body.status_code || '');
      const grossAmount = String(body.gross_amount || '');
      const signature = String(body.signature_key || '');

      const valid = await verifikasiSignature(env, {
        orderId, statusCode, grossAmount, signatureKey: signature,
      });
      /* Balas 200 agar tombol "Test notification URL" Midtrans lolos. Namun
         perubahan status HANYA diproses bila signature valid — payload tanpa
         signature sah diabaikan tanpa mengubah data apa pun. */
      if (!valid) {
        return json({ success: true, message: 'Signature tidak valid; notifikasi diabaikan.', processed: false });
      }

      const map = {
        capture: 'PAID',
        settlement: 'PAID',
        pending: 'PENDING',
        deny: 'FAILED',
        expire: 'EXPIRED',
        cancel: 'CANCELLED',
      };
      const status = map[String(body.transaction_status || '').toLowerCase()] || 'UNKNOWN';

      const upd = await db
        .prepare("UPDATE transactions SET payment_status = ?1, updated_at = datetime('now') WHERE reference_id = ?2")
        .bind(status, orderId)
        .run();
      if (!upd.meta.changes) return json({ success: false, message: 'Transaksi tidak ditemukan.' }, 404);

      if (status === 'PAID') {
        ctx.waitUntil(fulfilDigiflazz(env, db, orderId));
      }

      return json({ success: true, status });
    }

    /* ----------------------------------------- POST /webhook/digiflazz */
    if (pathApi === '/webhook/digiflazz' && method === 'POST') {
      const rawBody = await request.text();
      const sigHeader = request.headers.get('X-Hub-Signature') || '';
      const { valid, checked } = await verifikasiWebhookDigiflazz(env, rawBody, sigHeader);
      if (!valid) {
        return json({ success: false, message: 'Signature webhook tidak valid.' }, 403);
      }
      let payload;
      try { payload = JSON.parse(rawBody); } catch { return json({ success: false, message: 'Payload bukan JSON.' }, 400); }
      const data = payload?.data || {};
      const refId = String(data.ref_id || '');
      if (!refId) return json({ success: false, message: 'ref_id kosong.' }, 400);

      const ppobStatus = petakanStatusDigiflazz(data.status);
      const sn = data.sn ? String(data.sn) : null;

      const upd = await db.prepare(
        "UPDATE transactions SET ppob_status = ?1, serial_number = COALESCE(?2, serial_number), provider_status = ?3, provider_rc = ?4, provider_message = ?5, updated_at = datetime('now') WHERE reference_id = ?6"
      ).bind(ppobStatus, sn, data.status || null, data.rc || null, data.message || null, refId).run();

      if (!upd.meta.changes) {
        return json({ success: true, message: 'ref_id tidak dikenal; diabaikan.', processed: false });
      }
      return json({ success: true, ref_id: refId, ppob_status: ppobStatus, signature_checked: checked });
    }

    /* ------------------------- POST /admin/konfirmasi-bayar (admin, QRIS manual) */
    if (pathApi === '/admin/konfirmasi-bayar' && method === 'POST') {
      const { user } = await resolveViewer(request, env);
      if (user?.role !== 'admin') return json({ success: false, message: 'Hanya admin.' }, 403);
      const body = await request.json().catch(() => null);
      const refId = String(body?.reference_id || body?.ref || '').trim();
      if (!refId) return json({ success: false, message: 'reference_id wajib.' }, 400);
      const trx = await db.prepare('SELECT * FROM transactions WHERE reference_id = ?1').bind(refId).first();
      if (!trx) return json({ success: false, message: 'Transaksi tidak ditemukan.' }, 404);
      if (trx.payment_status === 'PAID') {
        return json({ success: true, message: 'Sudah PAID sebelumnya.', reference_id: refId, idempotent: true });
      }
      await db.prepare("UPDATE transactions SET payment_status = 'PAID', updated_at = datetime('now') WHERE reference_id = ?1").bind(refId).run();
      ctx.waitUntil(fulfilDigiflazz(env, db, refId));
      return json({ success: true, message: 'Pembayaran dikonfirmasi; produk diproses.', reference_id: refId });
    }

    if (path === '/health' || pathApi === '/health' || path === '/healthz' || pathApi === '/healthz') {
      let dbOk = false;
      try { await db.prepare('SELECT 1').first(); dbOk = true; } catch {}
      return json({ status: dbOk ? 'ok' : 'degraded', database: dbOk, time: new Date().toISOString() });
    }

    /* -------------------------------------------------- GET /config.js */
    if (path === '/config.js') {
      const portal = env.URL_PORTAL || 'https://unifras.com';
      return new Response(`window.PORTAL_URL = ${JSON.stringify(portal)};`, {
        headers: { 'Content-Type': 'application/javascript; charset=utf-8' },
      });
    }

    if (path === '/') {
      if (!env.ASSETS) return json({ service: 'unifras-cell' });
      const resp = await env.ASSETS.fetch(new Request(new URL('/', url), request));
      const headers = new Headers(resp.headers);
      headers.set('Cache-Control', 'no-store');
      headers.set('X-Content-Type-Options', 'nosniff');
      headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
      return new Response(resp.body, { status: resp.status, statusText: resp.statusText, headers });
    }

    /* ---------------------------------------------------- aset statis */
    if (env.ASSETS) {
      const resp = await env.ASSETS.fetch(request);
      /* HTML dan API selalu divalidasi ke origin; aset statis dicache
         setahun karena dibawa query-string versi (?v=YYYYMMDD). */
      const isAsset = /\.(css|js|woff2?|svg|png|jpe?g|webp|ico)$/i.test(url.pathname);
      const type = resp.headers.get('Content-Type') || '';
      const headers = new Headers(resp.headers);
      if (isAsset || type.startsWith('font/') || type.startsWith('image/')) {
        headers.set('Cache-Control', 'public, max-age=31536000, immutable');
      } else {
        headers.set('Cache-Control', 'no-store');
      }
      headers.set('X-Content-Type-Options', 'nosniff');
      headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
      return new Response(resp.body, { status: resp.status, statusText: resp.statusText, headers });
    }

    return json({ success: false, message: `Rute ${path} tidak ada.` }, 404);
  },
};
