/**
 * UNIFRAS Cell — Cloudflare Worker + D1.
 * Port dari ppob-service (Express + PostgreSQL). Selisih utama:
 *   - pg pool -> env.DB (D1, SQLite)
 *   - $1,$2 -> ?1,?2 (D1 positionals)
 *   - cookie JWT lokal + verifikasi token dari landing page (HS256 sama)
 */
import PROVIDERS from './providers.js';
import { buatSnapTransaction, verifikasiSignature, petakanStatusMidtrans, isMidtransSandbox, MASA_BAYAR_MENIT } from './midtrans.js';
import { cekSaldo, inquiryPln } from './digiflazz.js';
import { verifikasiWebhookDigiflazz } from './digiflazz-webhook.js';
import { sinkronProduk, kunciBrand, BRAND_SQL } from './katalog.js';
import { normalisasiTujuan } from './tujuan.js';
import { guardAdmin, privateHeaders, reply, recordVisit, auditStatement, purgeActivity } from './admin-security.js';
import { handleAdmin } from './admin.js';
import { manualLogin } from './manual-admin.js';
import {
  METODE_MIDTRANS,
  ambilPembayaranMidtrans,
  terapkanStatusBayar,
  catatRefundMidtrans,
  terapkanHasilDigiflazz,
  prosesOrder,
  refundKeSaldo,
  cekPembayaranMenggantung,
  cekOrderMenggantung,
  cekRefundMenggantung,
  prosesRefundOtomatis,
  daftarBermasalah,
  tutupTagihanKedaluwarsa,
  catatMeta,
  bacaMeta,
} from './pesanan.js';

const JSON_HEADERS = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control':'private, no-store', 'X-Content-Type-Options':'nosniff' };

const json = (body, status = 200, extra = {}) =>
  new Response(JSON.stringify(body), { status, headers: { ...JSON_HEADERS, ...extra } });

const enc = new TextEncoder();

/* Jadwal Cron Trigger (lihat wrangler.toml [triggers]). */
const CRON_KATALOG = '*/30 * * * *';

const METODE_DIDUKUNG = ['ewallet', 'qris', 'wallet', ...METODE_MIDTRANS];

/* Kolom SN di D1 bernama sn_code; frontend membaca serial_number. */
const SELECT_TRX_DENGAN_NAMA = `SELECT t.id,t.reference_id,t.user_id,t.target_number,t.product_code,t.amount,
  t.payment_status,t.ppob_status,t.refund_status,t.payment_method,t.provider_status,t.provider_rc,t.provider_message,
  t.created_at,t.updated_at,t.sn_code AS serial_number, COALESCE(t.product_name_snapshot,p.product_name) product_name,
  CASE WHEN EXISTS (SELECT 1 FROM wallet_transactions w WHERE w.reference_id = 'REFUND-' || t.reference_id AND w.type = 'REFUND')
    THEN 'wallet' WHEN t.payment_status = 'REFUNDED' THEN 'original' ELSE NULL END AS refund_destination FROM transactions t
  LEFT JOIN products p ON p.product_code = t.product_code`;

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

export default {
  /* Cron Trigger: katalog disinkron tiap 30 menit; pembayaran & order yang
     menggantung dicek ulang tiap 5 menit. */
  async scheduled(event, env, ctx) {
    const db = env.DB;
    ctx.waitUntil(purgeActivity(db).catch(()=>console.error('Activity retention cleanup failed')));
    if (event.cron === CRON_KATALOG) {
      ctx.waitUntil(
        sinkronProduk(env, db)
          .then((r) => catatMeta(db, 'sinkron_katalog', { ok: true, ...r }))
          .catch(async (err) => {
            console.error('Sinkron katalog gagal:', err.message);
            await catatMeta(db, 'sinkron_katalog', { ok: false, error: err.message }).catch(() => {});
          })
      );
      return;
    }
    ctx.waitUntil(
      (async () => {
        await cekPembayaranMenggantung(env, db);
        await cekOrderMenggantung(env, db);
        await cekRefundMenggantung(env, db);
        await tutupTagihanKedaluwarsa(db);
      })().catch((err) => console.error('Cek pesanan menggantung gagal:', err.message))
    );
  },

  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const pathApi = url.pathname.replace(/^\/api/, '') || '/';
    const path = url.pathname.startsWith('/api') ? pathApi : url.pathname;
    const method = request.method;
    const db = env.DB;

    if(pathApi==='/admin/login')return manualLogin(request,env).catch(()=>reply({success:false,message:'Login admin belum tersedia. Coba kembali.'},503));
    const adminPath=pathApi.startsWith('/admin/')||pathApi==='/admin'||pathApi==='/products/sync';
    let adminAuth=null;
    if(adminPath) {
      adminAuth=await guardAdmin(request,env);
      if(adminAuth.response) {
        ctx.waitUntil(Promise.resolve().then(()=>auditStatement(db,request,null,'admin.access_denied',pathApi,null,{status:adminAuth.response.status}).run()).catch(()=>{}));
        return adminAuth.response;
      }
      const handled=await handleAdmin(request,env,ctx,adminAuth);
      if(handled)return handled;
      if(!['/admin/diagnosa','/admin/konfirmasi-bayar','/admin/transaksi-bermasalah','/admin/proses-ulang','/products/sync'].includes(pathApi))
        return reply({success:false,message:'Rute admin tidak ditemukan.'},404);
      // Reads and attempts against legacy operational endpoints are also audited.
      await auditStatement(db,request,adminAuth.user,'admin.operation',pathApi).run();
    }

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
      let sql = "SELECT product_code,product_name,category,brand,selling_price,status,updated_at FROM products WHERE status = 'active'";
      const binds = [];
      if (kategori) { sql += ' AND LOWER(category) = ?'; binds.push(kategori.toLowerCase()); }
      if (brand) { sql += ` AND ${BRAND_SQL} = ?`; binds.push(kunciBrand(brand)); }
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
        .prepare(`SELECT ${BRAND_SQL} AS brand, COUNT(*) AS count FROM products WHERE status = 'active' GROUP BY 1`)
        .all();
      const countMap = new Map((results || []).map((r) => [r.brand, Number(r.count)]));
      const list = PROVIDERS.map((p) => {
        const aktif = countMap.get(kunciBrand(p.brand)) || 0;
        return { ...p, productCount: aktif, isAvailable: aktif > 0 };
      });
      return json({ success: true, count: list.length, providers: list });
    }

    /* -------------------------------------------------------------- GET /me */
    if (pathApi === '/me' && method === 'GET') {
      const { user } = adminAuth || await resolveViewer(request, env);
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

    /* ------------------------------------------------ POST /riwayat/claim */
    /* Kaitkan transaksi tamu (tersimpan di localStorage) ke akun setelah login.
       Hanya baris ber-user_id 'guest' yang bisa diklaim. */
    if (pathApi === '/riwayat/claim' && method === 'POST') {
      const { user } = adminAuth || await resolveViewer(request, env);
      if (!user) return json({ success: false, message: 'Masuk dulu.' }, 401);
      const body = await request.json().catch(() => null);
      const refs = (Array.isArray(body?.reference_ids) ? body.reference_ids : [])
        .map((r) => String(r || '').trim())
        .filter((r) => /^UNF[A-Z0-9]{12}$/.test(r))
        .slice(0, 50);
      if (refs.length === 0) return json({ success: true, claimed: 0 });
      const upd = await db
        .prepare(`UPDATE transactions SET user_id = ?1, updated_at = datetime('now')
                  WHERE user_id = 'guest' AND reference_id IN (SELECT value FROM json_each(?2))`)
        .bind(user.id, JSON.stringify(refs))
        .run();
      return json({ success: true, claimed: upd.meta.changes || 0 });
    }

    /* ------------------------------------------------------ GET /riwayat */
    if (pathApi === '/riwayat' && method === 'GET') {
      const { user } = adminAuth || await resolveViewer(request, env);
      /* Endpoint status pasif: tamu tak boleh kena 401, balas 200
         authenticated:false agar frontend memakai riwayat lokal tamu. */
      if (!user) {
        return json({ success: true, authenticated: false, transactions: [] });
      }
      const limit = Math.min(Math.max(parseInt(url.searchParams.get('limit'), 10) || 20, 1), 100);
      const { results } = await db
        .prepare(`${SELECT_TRX_DENGAN_NAMA} WHERE t.user_id = ? ORDER BY t.created_at DESC LIMIT ?`)
        .bind(user.id, limit)
        .all();
      return json({ success: true, count: results.length, transactions: results });
    }

    /* -------------------------------------- GET /transactions/:referenceId */
    const statusMatch = pathApi.match(/^\/transactions\/([^/]+)(\/sync)?$/);
    if (statusMatch && ((!statusMatch[2] && method === 'GET') || (statusMatch[2] && method === 'POST'))) {
      const ref = decodeURIComponent(statusMatch[1]);
      const transactionId = url.searchParams.get('transaction_id');
      if (transactionId && !/^[A-Za-z0-9_-]{8,128}$/.test(transactionId)) {
        return json({ success: false, message: 'ID transaksi pembayaran tidak valid.' }, 400);
      }
      let snapToken = null;
      if (method === 'POST') {
        const body = await request.json().catch(() => null);
        if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(body?.snap_token || ''))) {
          return json({ success: false, message: 'Sesi pembayaran tidak valid.' }, 400);
        }
        snapToken = body.snap_token;
      }
      const ambil = () => db.prepare(`${SELECT_TRX_DENGAN_NAMA} WHERE t.reference_id = ?`).bind(ref).first();
      let row = await ambil();
      if (!row) return json({ success: false, message: 'Transaksi tidak ditemukan.' }, 404);
      let paymentVerification = null;

      /* Jika masih PENDING dan dibayar via Midtrans Snap (e-wallet), tarik status
         terbaru dari Midtrans agar tak bergantung sepenuhnya pada webhook. QRIS
         statik UNIFRAS tidak lewat Midtrans sehingga dilewati. Begitu PAID,
         order langsung dikirim ke Digiflazz (dulu hanya status yang diubah). */
      const gw = String(row.payment_gateway || row.payment_method || '').toLowerCase();
      const perluCekPembayaran = row.payment_status === 'PENDING'
        || (row.payment_status === 'PAID' && row.ppob_status === 'FAILED');
      if (perluCekPembayaran && METODE_MIDTRANS.includes(gw) && env.MIDTRANS_SERVER_KEY) {
        try {
          const mt = await ambilPembayaranMidtrans(env, db, row, { transactionId, snapToken });
          const baru = petakanStatusMidtrans(mt);
          paymentVerification = { state: baru || mt.transaction_status === 'refund' ? 'verified' : 'unavailable' };
          if (mt.transaction_status === 'refund') {
            await catatRefundMidtrans(db, row, mt);
            row = await ambil();
          } else if (baru && baru !== 'PENDING') {
            if (await terapkanStatusBayar(db, ref, baru)) {
              ctx.waitUntil(prosesOrder(env, db, ref));
            }
            row = await ambil();
          }
        } catch (err) {
          paymentVerification = { state: 'unavailable' };
          console.error('Sinkronisasi Midtrans gagal:', err.message);
        }
      }

      if (env.MIDTRANS_AUTO_REFUND === 'true' && row.payment_status === 'PAID' && row.ppob_status === 'FAILED'
        && METODE_MIDTRANS.includes(gw) && ['NONE', 'QUEUED', 'PENDING', 'PROCESSING', 'FAILED'].includes(row.refund_status)) {
        if (row.refund_status === 'NONE') {
          await db.prepare("UPDATE transactions SET refund_status = 'QUEUED' WHERE reference_id = ?1 AND payment_status = 'PAID' AND refund_status = 'NONE'").bind(ref).run();
          row = await ambil();
        }
        ctx.waitUntil(prosesRefundOtomatis(env, db, ref));
      }
      return json({ success: true, transaction: row, payment_verification: paymentVerification }, 200, { 'Cache-Control': 'no-store' });
    }

    /* ---------------------------------------------- GET /egress-ip (admin) */
    if (pathApi === '/egress-ip' && method === 'GET') {
      const { user } = adminAuth || await resolveViewer(request, env);
      if (!['owner','admin'].includes(user?.role)) return json({ success: false, message: 'Hanya admin.' }, 403);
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

    /* --------------------------------------- GET /inquiry-pln?no=... */
    if (pathApi === '/inquiry-pln' && method === 'GET') {
      const no = String(url.searchParams.get('no') || '').replace(/\D/g, '');
      if (!/^\d{6,20}$/.test(no)) return json({ success: false, message: 'Nomor meter tidak valid.' }, 400);
      const cek = await inquiryPln(env, no).catch(() => null);
      if (!cek) return json({ success: false, message: 'Data pelanggan belum bisa dicek. Coba lagi.' }, 502);
      if (!cek.ok) return json({ success: false, message: cek.pesan }, 404);
      return json({ success: true, nama: cek.nama, daya: cek.daya });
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

      const { user } = adminAuth || await resolveViewer(request, env);
      const kode = String(body.product_code || '').trim();
      let metode = String(body.payment_method || body.payment_gateway || 'midtrans').trim().toLowerCase();
      /* Frontend mengirim 'wallet'; dulu backend hanya mengenal 'saldo', sehingga
         bayar pakai saldo jatuh ke jalur transfer manual dan tak pernah diproses. */
      if (metode === 'saldo') metode = 'wallet';

      if (!kode) return json({ success: false, message: 'Produk belum dipilih.' }, 400);
      if (!METODE_DIDUKUNG.includes(metode)) {
        return json({ success: false, message: 'Metode pembayaran tidak dikenal.' }, 400);
      }

      const produk = await db
        .prepare("SELECT * FROM products WHERE product_code = ? AND status = 'active'")
        .bind(kode)
        .first();
      if (!produk) return json({ success: false, message: 'Produk sedang tidak tersedia. Pilih nominal lain.' }, 404);

      const tujuan = normalisasiTujuan(produk, body.target_number);
      if (!tujuan.ok) return json({ success: false, message: tujuan.pesan }, 400);
      const target = tujuan.nilai;

      /* PLN: pastikan nomor meter terdaftar sebelum pelanggan membayar.
         Jawaban tidak pasti (jaringan) tidak memblokir; penolakan tegas memblokir. */
      if (kunciBrand(produk.brand) === 'pln') {
        const cek = await inquiryPln(env, target).catch(() => null);
        if (cek && !cek.ok) return json({ success: false, message: cek.pesan }, 400);
      }

      const nominal = Number(produk.selling_price);
      const reference = buatReference();
      const id = crypto.randomUUID();
      const ringkasan = (extra) => ({
        reference_id: reference,
        amount: nominal,
        payment_status: 'PENDING',
        ppob_status: null,
        product_code: produk.product_code,
        product_name: produk.product_name,
        target_number: target,
        payment_method: metode,
        serial_number: null,
        ...extra,
      });

      if (metode === 'wallet') {
        if (env.WALLET_ENABLED !== 'true') {
          return json({ success: false, message: 'Pembayaran dengan saldo belum aktif.' }, 400);
        }
        if (!user) return json({ success: false, message: 'Masuk dulu untuk membayar dengan saldo.' }, 401);

        /* Satu batch D1 = satu transaksi: transaksi hanya tercatat bila saldo
           cukup, dan saldo hanya terpotong bila transaksi tercatat. Dulu saldo
           dipotong lebih dulu, lalu INSERT terpisah — gagal di tengah = uang hilang. */
        const sudahTercatat = 'EXISTS (SELECT 1 FROM transactions WHERE reference_id = ?2)';
        const hasil = await db.batch([
          db.prepare(`INSERT INTO transactions (id, reference_id, user_id, target_number, product_code, amount, payment_status, payment_method, created_at,
                      cost_snapshot,max_cost,gateway_fee,is_test,product_name_snapshot,paid_at)
                      SELECT ?1, ?2, ?3, ?4, ?5, ?6, 'PAID', 'wallet', datetime('now'),?7,?7,0,0,?8,datetime('now')
                      WHERE EXISTS (SELECT 1 FROM wallets WHERE user_id = ?3 AND balance >= ?6)`)
            .bind(id, reference, user.id, target, kode, nominal,Number(produk.cost_price),produk.product_name),
          db.prepare(`UPDATE wallets SET balance = balance - ?3, updated_at = datetime('now')
                      WHERE user_id = ?1 AND ${sudahTercatat}`)
            .bind(user.id, reference, nominal),
          db.prepare(`INSERT INTO wallet_transactions (id, user_id, reference_id, amount, type, description, created_at)
                      SELECT ?3, ?1, ?2, ?4, 'PAYMENT', ?5, datetime('now') WHERE ${sudahTercatat}`)
            .bind(user.id, reference, crypto.randomUUID(), -nominal, `Pembelian ${produk.product_name}`),
          auditStatement(db,request,user,'checkout.created',reference,null,{product_code:kode,amount:nominal,payment_method:'wallet',is_test:0},true),
        ]);
        if (!hasil[0].meta.changes) {
          return json({ success: false, message: 'Saldo tidak cukup.' }, 400);
        }
        ctx.waitUntil(prosesOrder(env, db, reference));
        return json({
          success: true,
          transaction: ringkasan({
            payment_status: 'PAID',
            ppob_status: 'QUEUED',
            payment_gateway: 'wallet',
            instruksi: { tipe: 'wallet' },
          }),
        });
      }

      const gatewayMidtrans = METODE_MIDTRANS.includes(metode);
      if (gatewayMidtrans && !env.MIDTRANS_SERVER_KEY) {
        return json({ success: false, message: 'Gateway pembayaran belum aktif.' }, 503);
      }

      await db
        .prepare(`INSERT INTO transactions (id, reference_id, user_id, target_number, product_code, amount, payment_status, payment_method, created_at,
                  cost_snapshot,max_cost,is_test,product_name_snapshot)
                  VALUES (?1, ?2, ?3, ?4, ?5, ?6, 'PENDING', ?7, datetime('now'),?8,?8,?9,?10)`)
        .bind(id, reference, user?.id || 'guest', target, kode, nominal, metode,Number(produk.cost_price),gatewayMidtrans&&isMidtransSandbox(env)?1:0,produk.product_name)
        .run();
      await auditStatement(db,request,user,'checkout.created',reference,null,{product_code:kode,amount:nominal,payment_method:metode,is_test:gatewayMidtrans&&isMidtransSandbox(env)?1:0}).run();

      if (gatewayMidtrans) {
        const enabledPayments = {
          midtrans: null,
          ewallet: ['gopay', 'shopeepay', 'dana', 'ovo'],
          va: ['bca_va', 'bni_va', 'bri_va', 'echannel', 'permata_va'],
          qris: ['other_qris'],
        }[metode];
        let snap;
        try {
          snap = await buatSnapTransaction(env, {
            reference,
            grossAmount: nominal,
            productName: produk.product_name,
            customer: user ? { first_name: user.name, email: user.email } : {},
            enabledPayments,
          });
          await catatMeta(db, `midtrans:${reference}`, { snap_token: snap.token });
        } catch (err) {
          /* Tagihan tak pernah terbit: tandai gagal agar tidak menggantung PENDING. */
          await db.prepare("UPDATE transactions SET payment_status = 'FAILED', updated_at = datetime('now') WHERE reference_id = ?1")
            .bind(reference).run();
          return json({ success: false, message: `Gagal membuat tagihan: ${err.message}` }, 502);
        }
        return json({
          success: true,
          transaction: ringkasan({
            payment_gateway: metode,
            instruksi: {
              tipe: 'snap',
              snap_url: snap.redirect_url,
              snap_token: snap.token,
              expires_at: new Date(Date.now() + MASA_BAYAR_MENIT * 60 * 1000).toISOString(),
            },
          }),
          snap,
        });
      }

      return json({ success: false, message: 'Metode pembayaran tidak dikenal.' }, 400);
    }

    /* ---------------------------------------------- GET /admin/diagnosa (admin) */
    /* Cek kesehatan integrasi tanpa membuka kredensial: saldo deposit
       Digiflazz, ringkasan price list, mode Midtrans, dan antrean pesanan. */
    if (pathApi === '/admin/diagnosa' && method === 'GET') {
      const { user } = adminAuth || await resolveViewer(request, env);
      if (!['owner','admin'].includes(user?.role)) return json({ success: false, message: 'Hanya admin.' }, 403);
      const hasil = { midtrans: { aktif: Boolean(env.MIDTRANS_SERVER_KEY), sandbox: isMidtransSandbox(env) } };
      try {
        const s = await cekSaldo(env);
        hasil.digiflazz_saldo = s?.data?.deposit ?? null;
        hasil.digiflazz_pesan = s?.data?.message || null;
      } catch (err) { hasil.digiflazz_pesan = err.message; }
      hasil.sinkron_katalog_terakhir = await bacaMeta(db, 'sinkron_katalog');
      hasil.antrean = (await db.prepare(
        `SELECT payment_status, ppob_status, COUNT(*) n FROM transactions GROUP BY 1, 2`
      ).all()).results;
      return json({ success: true, ...hasil });
    }

    /* --------------------------------------------- POST /products/sync (admin) */
    /* Sinkron manual; versi otomatis jalan lewat Cron Trigger tiap 30 menit. */
    if (pathApi === '/products/sync' && method === 'POST') {
      const { user } = adminAuth || await resolveViewer(request, env);
      if (!['owner','admin'].includes(user?.role)) {
        return json({ success: false, message: 'Hanya admin.' }, 403);
      }
      try {
        const r = await sinkronProduk(env, db);
        return json({
          success: true,
          message: `Tersinkronisasi ${r.total} produk (${r.aktif} aktif, ${r.nonaktif_karena_hilang} dinonaktifkan karena hilang dari price list).`,
          ...r,
        });
      } catch (err) {
        return json({ success: false, message: err.message }, 502);
      }
    }

    /* Health check hanya memeriksa keterjangkauan, tidak mengubah pembayaran. */
    if (pathApi === '/webhook/midtrans' && ['GET', 'HEAD'].includes(method)) {
      return new Response(method === 'HEAD' ? null : JSON.stringify({ success: true, service: 'midtrans-webhook', processed: false }), {
        headers: { ...JSON_HEADERS, 'Cache-Control': 'no-store', 'X-Unifras-Webhook': 'midtrans' },
      });
    }

    /* ----------------------------------------- POST /webhook/midtrans */
    if (pathApi === '/webhook/midtrans' && method === 'POST') {
      const body = await request.json().catch(() => null);
      if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return json({ success: true, message: 'Endpoint aktif; payload tidak diproses.', processed: false });
      }

      const orderId = String(body.order_id || '');
      const valid = await verifikasiSignature(env, {
        orderId,
        statusCode: String(body.status_code || ''),
        grossAmount: String(body.gross_amount || ''),
        signatureKey: String(body.signature_key || ''),
      });
      /* Balas 200 agar tombol "Test notification URL" Midtrans lolos. Namun
         perubahan status HANYA diproses bila signature valid — payload tanpa
         signature sah diabaikan tanpa mengubah data apa pun. */
      if (!valid) {
        return json({ success: true, message: 'Signature tidak valid; notifikasi diabaikan.', processed: false });
      }

      const ada = await db.prepare('SELECT reference_id, amount, payment_method FROM transactions WHERE reference_id = ?1').bind(orderId).first();
      if (!ada) return json({ success: true, message: 'Referensi tidak dikenal; notifikasi diabaikan.', processed: false });
      if (!Number.isFinite(Number(body.gross_amount))
        || Math.round(Number(body.gross_amount) * 100) !== Math.round(Number(ada.amount) * 100)) {
        return json({ success: false, message: 'Nominal pembayaran tidak cocok.' }, 400);
      }
      if (body.transaction_id && body.transaction_status !== 'refund') {
        const key = `midtrans:${orderId}`;
        await catatMeta(db, key, { ...await bacaMeta(db, key), transaction_id: String(body.transaction_id), order_reference_verified: true });
      }

      if (body.transaction_status === 'refund') {
        if (!METODE_MIDTRANS.includes(String(ada.payment_method || '').toLowerCase())) {
          return json({ success: false, message: 'Metode pembayaran tidak cocok.' }, 400);
        }
        try {
          const terkini = await ambilPembayaranMidtrans(env, db, ada, {
            transactionId: body.transaction_id ? String(body.transaction_id) : undefined,
          });
          if (terkini.transaction_status !== 'refund') {
            return json({ success: false, message: 'Refund belum terkonfirmasi; notifikasi perlu dicoba ulang.' }, 503, { 'Retry-After': '60' });
          }
          const processed = await catatRefundMidtrans(db, ada, terkini);
          const tercatat = await db.prepare('SELECT payment_status, refund_status FROM transactions WHERE reference_id = ?1').bind(orderId).first();
          return json({ success: true, status: tercatat.payment_status, refund_status: tercatat.refund_status, processed });
        } catch (err) {
          console.error('Verifikasi refund Midtrans gagal', orderId, err.message);
          return json({ success: false, message: 'Refund belum dapat diverifikasi; notifikasi perlu dicoba ulang.' }, 502);
        }
      }

      /* Status tak dikenal (partial_refund, authorize, dll) diabaikan; dulu ditulis
         'UNKNOWN' dan menimpa transaksi yang sudah PAID. */
      const status = petakanStatusMidtrans(body);
      if (!status) return json({ success: true, message: 'Status diabaikan.', processed: false });

      if (await terapkanStatusBayar(db, orderId, status)) {
        ctx.waitUntil(prosesOrder(env, db, orderId));
      }
      return json({ success: true, status });
    }

    /* ----------------------------------------- POST /webhook/digiflazz */
    if (pathApi === '/webhook/digiflazz' && method === 'POST') {
      const rawBody = await request.text();
      const sigHeader = request.headers.get('X-Hub-Signature') || '';
      let payload;
      try { payload = JSON.parse(rawBody); } catch { return json({ success: false, message: 'Payload bukan JSON.' }, 400); }
      const isPing = typeof payload?.sed === 'string' && typeof payload?.hook_id === 'string'
        && payload?.hook && typeof payload.hook === 'object' && !Object.hasOwn(payload, 'data');
      /* Ping resmi Go-http-client tidak membawa header event maupun signature.
         Hanya konfirmasi koneksi, tanpa membaca/mengubah transaksi atau order.
         Callback transaksi tetap harus melewati pemeriksaan HMAC di bawah. */
      if (isPing && !sigHeader) {
        return json({ success: true, message: 'Endpoint webhook Digiflazz terjangkau.', hook_id: payload.hook_id, signature_checked: false });
      }
      const { valid, checked } = await verifikasiWebhookDigiflazz(env, rawBody, sigHeader);
      if (!valid) {
        return json({ success: false, message: 'Signature webhook tidak valid.' }, 403);
      }
      if (isPing || request.headers.get('X-Digiflazz-Event') === 'ping') {
        return json({ success: true, message: 'Webhook Digiflazz aktif.', signature_checked: checked });
      }
      const data = payload?.data || {};
      const refId = String(data.ref_id || '');
      if (!refId) return json({ success: false, message: 'ref_id kosong.' }, 400);

      const ada = await db.prepare('SELECT reference_id FROM transactions WHERE reference_id = ?1').bind(refId).first();
      if (!ada) return json({ success: true, message: 'ref_id tidak dikenal; diabaikan.', processed: false });

      /* Tanpa DIGIFLAZZ_WEBHOOK_SECRET, isi webhook tidak bisa dipercaya (bisa
         dipalsukan untuk memicu refund). Webhook hanya jadi pemicu: status
         ditanyakan ulang langsung ke Digiflazz dengan ref_id yang sama. */
      const ppobStatus = checked
        ? await terapkanHasilDigiflazz(db, refId, data)
        : await prosesOrder(env, db, refId);
      if (ppobStatus === 'FAILED') ctx.waitUntil(prosesRefundOtomatis(env, db, refId));
      return json({ success: true, ref_id: refId, ppob_status: ppobStatus, signature_checked: checked });
    }

    /* ------------------------- POST /admin/konfirmasi-bayar (admin, QRIS manual) */
    if (pathApi === '/admin/konfirmasi-bayar' && method === 'POST') {
      const { user } = adminAuth || await resolveViewer(request, env);
      if (!['owner','admin'].includes(user?.role)) return json({ success: false, message: 'Hanya admin.' }, 403);
      const body = await request.json().catch(() => null);
      const refId = String(body?.reference_id || body?.ref || '').trim();
      if (!refId) return json({ success: false, message: 'reference_id wajib.' }, 400);
      const trx = await db.prepare('SELECT * FROM transactions WHERE reference_id = ?1').bind(refId).first();
      if (!trx) return json({ success: false, message: 'Transaksi tidak ditemukan.' }, 404);
      if (trx.payment_status !== 'PENDING') {
        return json({ success: true, message: `Status sudah ${trx.payment_status}; tidak diubah.`, reference_id: refId, idempotent: true });
      }
      await terapkanStatusBayar(db, refId, 'PAID');
      await auditStatement(db,request,adminAuth.user,'payment.manual_confirm',refId,{payment_status:trx.payment_status},{payment_status:'PAID'}).run();
      ctx.waitUntil(prosesOrder(env, db, refId));
      return json({ success: true, message: 'Pembayaran dikonfirmasi; produk diproses.', reference_id: refId });
    }

    /* ----------------------------- GET /admin/transaksi-bermasalah (admin) */
    /* Sudah dibayar tapi order gagal / menggantung > 30 menit. Yang dibayar
       pakai saldo sudah di-refund otomatis; sisanya perlu ditangani di sini. */
    if (pathApi === '/admin/transaksi-bermasalah' && method === 'GET') {
      const { user } = adminAuth || await resolveViewer(request, env);
      if (!['owner','admin'].includes(user?.role)) return json({ success: false, message: 'Hanya admin.' }, 403);
      const daftar = await daftarBermasalah(db);
      return json({ success: true, count: daftar.length, transactions: daftar });
    }

    /* ------------------------------- POST /admin/proses-ulang (admin) */
    /* aksi 'cek'    : tanya ulang status ke Digiflazz (ref_id sama, aman).
       aksi 'refund' : order FAILED -> kembalikan dana ke saldo UNIFRAS pembeli
                       (pembeli harus punya akun; tamu di-refund manual di luar sistem). */
    if (pathApi === '/admin/proses-ulang' && method === 'POST') {
      const { user } = adminAuth || await resolveViewer(request, env);
      if (!['owner','admin'].includes(user?.role)) return json({ success: false, message: 'Hanya admin.' }, 403);
      const body = await request.json().catch(() => null);
      const refId = String(body?.reference_id || '').trim();
      const aksi = String(body?.aksi || 'cek');
      if (!refId) return json({ success: false, message: 'reference_id wajib.' }, 400);
      const trx = await db.prepare('SELECT * FROM transactions WHERE reference_id = ?1').bind(refId).first();
      if (!trx) return json({ success: false, message: 'Transaksi tidak ditemukan.' }, 404);

      await auditStatement(db,request,adminAuth.user,aksi==='refund'?'refund.request':'fulfillment.recheck',refId,
        {payment_status:trx.payment_status,ppob_status:trx.ppob_status},
        {reason:String(body?.reason||'Pemeriksaan manual oleh admin').slice(0,300)}).run();
      if (aksi === 'refund') {
        if (trx.payment_status !== 'PAID' || trx.ppob_status !== 'FAILED') {
          return json({ success: false, message: 'Refund hanya untuk transaksi PAID dengan order FAILED.' }, 400);
        }
        if (trx.user_id === 'guest') {
          return json({ success: false, message: 'Pembeli tamu tidak punya saldo; refund manual lewat transfer.' }, 400);
        }
        const ok = await refundKeSaldo(db, trx, `Refund admin: ${trx.provider_message || 'order gagal'}`);
        return json({ success: ok, message: ok ? 'Dana dikembalikan ke saldo pembeli.' : 'Refund tidak dilakukan (dompet tidak ada / sudah di-refund).' }, ok ? 200 : 409);
      }

      const status = await prosesOrder(env, db, refId);
      return json({ success: true, reference_id: refId, ppob_status: status });
    }

    /* ------------------------------------------------- GET /health */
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
      if(url.searchParams.get('login')==='adminmanual') {
        const resp=await env.ASSETS.fetch(new Request(new URL('/admin.html',url),{method:'GET'}));
        return new Response(resp.body,{status:resp.status,headers:{...Object.fromEntries(resp.headers),...privateHeaders,
          'Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
          'Permissions-Policy':'camera=(), microphone=(), geolocation=()', 'X-Frame-Options':'DENY'}});
      }
      const resp = await env.ASSETS.fetch(new Request(new URL('/', url), request));
      const headers = new Headers(resp.headers);
      headers.set('Cache-Control', 'no-store');
      headers.set('X-Content-Type-Options', 'nosniff');
      headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
      try{const {user}=await resolveViewer(request,env);headers.append('Set-Cookie',await recordVisit(request,env,user));}catch{console.error('Cell visit recording unavailable');}
      return new Response(resp.body, { status: resp.status, statusText: resp.statusText, headers });
    }

    if(path==='/admin.html')return new Response(null,{status:303,headers:{Location:'/?login=adminmanual',...privateHeaders}});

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
