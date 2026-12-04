/* Siklus hidup pesanan setelah dibayar: kirim ke Digiflazz, terapkan hasil,
 * refund otomatis ke saldo, dan pemeriksaan ulang berkala (Cron Trigger).
 *
 * Status yang dipakai:
 *   payment_status: PENDING -> PAID | FAILED | EXPIRED | CANCELLED, PAID -> REFUNDED
 *   ppob_status:    NULL/QUEUED/PENDING (belum final) -> SUCCESS | FAILED */
import { kirimOrder, tafsirkanHasil } from './digiflazz.js';
import { ambilStatusMidtrans, ajukanRefundMidtrans, isMidtransSandbox, petakanStatusMidtrans } from './midtrans.js';
import { auditStatement } from './admin-security.js';
import { supplierSettingInfo } from './supplier-settings.js';

const internalRequest=new Request('https://cell.unifras.com/internal');
const statusAudit=(db,action,ref,after)=>auditStatement(db,internalRequest,{id:'system'},action,ref,null,after,true);

export const METODE_MIDTRANS = ['midtrans', 'ewallet', 'va', 'qris'];

const BELUM_FINAL = "(ppob_status IS NULL OR ppob_status IN ('QUEUED', 'PENDING'))";

const adaKredensial = async (env) => Boolean(env.DIGIFLAZZ_USERNAME && env.DIGIFLAZZ_API_KEY)||Boolean(await supplierSettingInfo(env));
const dibayarPakaiSaldo = (trx) => ['wallet', 'saldo'].includes(String(trx?.payment_method || '').toLowerCase());

/* Pembayaran Midtrans sandbox itu uang mainan. Order dari sana dikirim ke
 * Digiflazz dalam mode testing agar tidak memotong deposit sungguhan. */
export function perluModeTesting(env, trx) {
  if(trx.is_test!==undefined&&trx.is_test!==null)return Number(trx.is_test)===1;
  return METODE_MIDTRANS.includes(String(trx?.payment_method || '').toLowerCase()) && isMidtransSandbox(env);
}

/* PENDING -> status baru. Tidak pernah menurunkan transaksi yang sudah
 * PAID/REFUNDED. Return true bila transaksi baru saja menjadi PAID. */
export async function terapkanStatusBayar(db, ref, baru) {
  if (!baru || baru === 'PENDING') return false;
  const [upd] = await db.batch([
    db.prepare("UPDATE transactions SET payment_status = ?1, paid_at=CASE WHEN ?1='PAID' THEN COALESCE(paid_at,datetime('now')) ELSE paid_at END, updated_at = datetime('now') WHERE reference_id = ?2 AND payment_status = 'PENDING'").bind(baru,ref),
    statusAudit(db,'payment.status',ref,{payment_status:baru}),
  ]);
  return upd.meta.changes > 0 && baru === 'PAID';
}

/* Hanya untuk respons Get Status yang sudah diverifikasi Server Key, nominal,
 * mata uang, serta ikatannya ke invoice. Signature notifikasi tidak mencakup
 * transaction_status/refund_amount, jadi keduanya tidak dipercaya dari webhook.
 * Refund penuh ini tidak mengisi saldo dan tidak pernah mengirim order baru. */
export async function catatRefundMidtrans(db, trx, pembayaran) {
  if (!METODE_MIDTRANS.includes(String(trx.payment_method || '').toLowerCase())) return false;
  if (pembayaran?.transaction_status !== 'refund') return false;
  const nominal = Number(trx.amount);
  const refund = Number(pembayaran.refund_amount);
  if (!Number.isFinite(nominal) || nominal <= 0 || !Number.isFinite(refund)
    || Math.round(refund * 100) !== Math.round(nominal * 100)) {
    throw new Error('Refund penuh belum terkonfirmasi oleh Midtrans.');
  }
  const terkonfirmasi = (Array.isArray(pembayaran.refunds) ? pembayaran.refunds : []).reduce((total, item) =>
    total + (item.bank_confirmed_at && Number.isFinite(Number(item.refund_amount)) ? Number(item.refund_amount) : 0), 0);
  const selesai = Math.round(terkonfirmasi * 100) >= Math.round(nominal * 100);
  const status = selesai ? 'REFUNDED' : 'PAID';
  const refundStatus = selesai ? 'SUCCESS' : 'PENDING';
  const [hasil] = await db.batch([db.prepare(`UPDATE transactions SET payment_status = ?2,
      refund_status = ?3, updated_at = datetime('now')
      WHERE reference_id = ?1 AND payment_status IN ('PENDING', 'PAID')
        AND (payment_status <> ?2 OR refund_status <> ?3)
        AND LOWER(payment_method) IN ('midtrans', 'ewallet', 'va', 'qris')`)
    .bind(trx.reference_id, status, refundStatus),statusAudit(db,'refund.gateway_status',trx.reference_id,{payment_status:status,refund_status:refundStatus})]);
  return hasil.meta.changes > 0;
}

/* Kembalikan dana ke saldo UNIFRAS secara atomik (satu batch = satu transaksi
 * D1). Setiap statement bersyarat pada keadaan PAID + FAILED, sehingga refund
 * ganda mustahil walau dipanggil berulang. Return true bila refund terjadi. */
export async function refundKeSaldo(db, trx, keterangan) {
  const ref = trx.reference_id;
  const syarat = `EXISTS (SELECT 1 FROM transactions WHERE reference_id = ?1 AND payment_status = 'PAID' AND ppob_status = 'FAILED'
      AND refund_status IN ('NONE', 'FAILED', 'MANUAL_REVIEW'))
    AND EXISTS (SELECT 1 FROM wallets WHERE user_id = ?3)`;
  const hasil = await db.batch([
    db.prepare(`UPDATE wallets SET balance = balance + ?2, updated_at = datetime('now') WHERE user_id = ?3 AND ${syarat}`)
      .bind(ref, Number(trx.amount), trx.user_id),
    db.prepare(`INSERT INTO wallet_transactions (id, user_id, reference_id, amount, type, description, created_at)
                SELECT ?4, ?3, ?5, ?2, 'REFUND', ?6, datetime('now') WHERE ${syarat}`)
      .bind(ref, Number(trx.amount), trx.user_id, crypto.randomUUID(), `REFUND-${ref}`, keterangan || `Refund ${ref}`),
    db.prepare(`UPDATE transactions SET payment_status = 'REFUNDED', refund_status = 'SUCCESS', updated_at = datetime('now')
                WHERE reference_id = ?1 AND payment_status = 'PAID' AND ppob_status = 'FAILED'
                  AND refund_status IN ('NONE', 'FAILED', 'MANUAL_REVIEW')
                  AND EXISTS (SELECT 1 FROM wallets WHERE user_id = ?2)`)
      .bind(ref, trx.user_id),
    statusAudit(db,'refund.wallet',ref,{payment_status:'REFUNDED',refund_status:'SUCCESS'}),
  ]);
  return (hasil[2]?.meta?.changes ?? 0) > 0;
}

/* Terapkan jawaban Digiflazz (respons order atau webhook bertanda tangan).
 * Gagal + dibayar pakai saldo -> saldo langsung dikembalikan.
 * Gagal + dibayar via Midtrans/QRIS -> tetap PAID+FAILED, muncul di
 * GET /admin/transaksi-bermasalah untuk refund manual. */
export async function terapkanHasilDigiflazz(db, ref, data) {
  const h = tafsirkanHasil(data);
  if (!h.status) {
    await db
      .prepare(`UPDATE transactions SET provider_message = ?1, updated_at = datetime('now')
                WHERE reference_id = ?2 AND payment_status = 'PAID' AND ${BELUM_FINAL}`)
      .bind(h.pesan || 'Belum ada jawaban pasti dari Digiflazz; dicek ulang otomatis.', ref)
      .run();
    return null;
  }

  const cost=Number(data?.price);
  const actualCost=data?.price!=null&&data.price!==''&&Number.isFinite(cost)&&cost>=0?cost:null;
  const [upd] = await db.batch([
    db.prepare(`UPDATE transactions SET ppob_status = ?1, sn_code = COALESCE(?2, sn_code),
                provider_status = ?3, provider_rc = ?4, provider_message = ?5, actual_cost=CASE WHEN ?1='SUCCESS' THEN COALESCE(?7,actual_cost) ELSE actual_cost END,
                cost_source=CASE WHEN ?1='SUCCESS' AND ?7 IS NOT NULL THEN 'supplier' ELSE cost_source END,
                fulfilled_at=CASE WHEN ?1 IN ('SUCCESS','FAILED') THEN COALESCE(fulfilled_at,datetime('now')) ELSE fulfilled_at END,updated_at = datetime('now')
              WHERE reference_id = ?6 AND payment_status = 'PAID' AND COALESCE(ppob_status, '') <> 'SUCCESS'`)
    .bind(h.status, h.sn, h.statusMentah, h.rc, h.pesan, ref,actualCost),
    statusAudit(db,'fulfillment.status',ref,{ppob_status:h.status,rc:h.rc}),
  ]);

  if (h.status === 'FAILED' && upd.meta.changes > 0) {
    const trx = await db.prepare('SELECT * FROM transactions WHERE reference_id = ?1').bind(ref).first();
    if (dibayarPakaiSaldo(trx)) {
      try {
        await refundKeSaldo(db, trx, `Refund otomatis: ${h.pesan || 'order gagal'}`);
      } catch (err) {
        console.error('Refund otomatis gagal', ref, err.message);
      }
    }
  }
  return h.status;
}

/* Kirim (atau cek ulang) order untuk transaksi PAID yang belum final. */
export async function prosesOrder(env, db, ref) {
  if (!await adaKredensial(env)) return null;
  const trx = await db.prepare('SELECT * FROM transactions WHERE reference_id = ?1').bind(ref).first();
  if (!trx || trx.payment_status !== 'PAID') return null;
  if (trx.ppob_status === 'SUCCESS' || trx.ppob_status === 'FAILED') return trx.ppob_status;

  /* Di D1 ppob_status default 'PENDING' (bukan NULL). Order yang belum pernah
     dapat jawaban Digiflazz (provider_status kosong) ditandai QUEUED. */
  await db
    .prepare(`UPDATE transactions SET ppob_status = 'QUEUED', updated_at = datetime('now')
              WHERE reference_id = ?1 AND (ppob_status IS NULL OR ppob_status = 'PENDING') AND provider_status IS NULL`)
    .bind(ref)
    .run();

  let res = null;
  try {
    res = await kirimOrder(env, {
      refId: ref,
      sku: trx.product_code,
      customerNo: trx.target_number,
      testing: perluModeTesting(env, trx),
      maxPrice: trx.max_cost ?? null,
    });
  } catch (err) {
    console.error('Kirim order Digiflazz gagal (jaringan)', ref, err.message);
  }
  const status = await terapkanHasilDigiflazz(db, ref, res?.data);
  if (status === 'FAILED') await prosesRefundOtomatis(env, db, ref);
  return status;
}

/* Pekerjaan refund disimpan pada transaksi + app_meta, lalu dikerjakan di
 * background/cron Worker. CAS PROCESSING adalah lease, refund_key tidak berubah
 * setelah timeout/restart, dan refund ambigu tidak dialihkan ke saldo wallet. */
export async function prosesRefundOtomatis(env, db, ref) {
  if (env.MIDTRANS_AUTO_REFUND !== 'true') return { state: 'disabled' };
  const trx = await db.prepare('SELECT * FROM transactions WHERE reference_id = ?1').bind(ref).first();
  if (!trx || trx.payment_status !== 'PAID' || trx.ppob_status !== 'FAILED'
    || !METODE_MIDTRANS.includes(String(trx.payment_method || '').toLowerCase())) return { state: 'ineligible' };
  const lock = await db.prepare(`UPDATE transactions SET refund_status = 'PROCESSING', updated_at = datetime('now')
    WHERE reference_id = ?1 AND payment_status = 'PAID' AND ppob_status = 'FAILED'
      AND (refund_status IN ('NONE', 'QUEUED', 'FAILED')
        OR (refund_status = 'PENDING' AND updated_at < datetime('now', '-1 minute'))
        OR (refund_status = 'PROCESSING' AND updated_at < datetime('now', '-5 minutes')))`)
    .bind(ref).run();
  if (!lock.meta.changes) return { state: 'busy' };
  const key = `refund:${ref}`;
  let job = await bacaMeta(db, key) || {};
  const refundKey = job.refund_key || `UNF-REFUND-${ref}`;
  const finish = async (state, extra = {}) => {
    job = { ...job, refund_key: refundKey, ...extra };
    await catatMeta(db, key, job);
    await db.prepare(`UPDATE transactions SET refund_status = ?2, updated_at = datetime('now')
      WHERE reference_id = ?1 AND payment_status = 'PAID' AND refund_status = 'PROCESSING'`)
      .bind(ref, state).run();
    return { state };
  };
  // Hanya kegagalan eksplisit dari provider: timeout / pending bukan gagal.
  if (!/^(gagal|failed)$/i.test(String(trx.provider_status || '')) || ['01', '03', '70', '99'].includes(String(trx.provider_rc || ''))) {
    return finish('MANUAL_REVIEW', { reason: 'Kegagalan pengisian belum memiliki konfirmasi final provider.' });
  }
  if (job.first_attempt_at && Date.now() - Date.parse(job.first_attempt_at) >= 7 * 86400000) {
    return finish('MANUAL_REVIEW', { reason: 'Jendela penggunaan ulang refund_key sudah berakhir.' });
  }
  const created = String(trx.created_at || '').replace(' ', 'T');
  const createdAt = Date.parse(/[Zz]$|[+-]\d\d:\d\d$/.test(created) ? created : `${created}Z`);
  if (!Number.isFinite(createdAt) || Date.now() - createdAt >= 7 * 86400000) {
    return finish('MANUAL_REVIEW', { reason: 'Transaksi di luar jendela refund otomatis 7 hari.' });
  }
  try {
    const mt = await ambilPembayaranMidtrans(env, db, trx);
    if (mt.transaction_status === 'refund') {
      await catatRefundMidtrans(db, trx, mt);
      return finish('PENDING', { reason: 'Refund yang sudah ada diperiksa; menunggu konfirmasi penyedia jika belum final.' });
    }
    if (mt.transaction_status === 'partial_refund' || (Array.isArray(mt.refunds) && mt.refunds.length)) {
      return finish('MANUAL_REVIEW', { reason: 'Sudah ada refund lain/parsial; tidak mengajukan refund penuh kedua.' });
    }
    if (mt.transaction_status !== 'settlement') return finish('PENDING', { reason: 'Menunggu pembayaran settlement.' });
    if (!['dana', 'gopay', 'shopeepay', 'ovo', 'qris', 'credit_card', 'kredivo', 'akulaku'].includes(mt.payment_type)) {
      return finish('MANUAL_REVIEW', { reason: 'Metode pembayaran tidak mendukung Refund API otomatis.' });
    }
    if (!mt.transaction_id) return finish('MANUAL_REVIEW', { reason: 'ID pembayaran terverifikasi tidak tersedia.' });
    if ((job.attempts || 0) >= 6) return finish('MANUAL_REVIEW', { reason: 'Batas percobaan refund otomatis tercapai.' });
    if (job.submitted_at && Date.now() - Date.parse(job.submitted_at) < 10 * 60000) {
      return finish('PENDING', { reason: 'Permintaan refund diterima; menunggu status penyedia.' });
    }
    job = { ...job, refund_key: refundKey, first_attempt_at: job.first_attempt_at || new Date().toISOString(),
      last_attempt_at: new Date().toISOString(), attempts: (job.attempts || 0) + 1 };
    await catatMeta(db, key, job); // Persist SEBELUM POST, termasuk jika jaringan putus.
    const masihGagal = await db.prepare("SELECT reference_id FROM transactions WHERE reference_id = ?1 AND payment_status = 'PAID' AND ppob_status = 'FAILED' AND refund_status = 'PROCESSING'").bind(ref).first();
    if (!masihGagal) return finish('MANUAL_REVIEW', { reason: 'Status pesanan berubah; refund otomatis dihentikan.' });
    await ajukanRefundMidtrans(env, { transactionId: mt.transaction_id, refundKey, amount: Number(trx.amount) });
    await finish('PENDING', { submitted_at: new Date().toISOString(), reason: 'Permintaan refund diterima Midtrans.' });
    try {
      const terbaru = await ambilPembayaranMidtrans(env, db, trx);
      if (terbaru.transaction_status === 'refund') await catatRefundMidtrans(db, trx, terbaru);
    } catch { /* Cron mengulang Get Status; tidak mengajukan refund baru. */ }
    return { state: 'PENDING', submitted: true };
  } catch (err) {
    console.error('Refund otomatis belum selesai', ref, err.message);
    return finish(err.retryable === false ? 'MANUAL_REVIEW' : 'PENDING', { reason: err.message });
  }
}

export async function cekRefundMenggantung(env, db, batas = 10) {
  if (env.MIDTRANS_AUTO_REFUND !== 'true') return 0;
  const { results } = await db.prepare(`SELECT reference_id FROM transactions
    WHERE payment_status = 'PAID' AND ppob_status = 'FAILED'
      AND LOWER(payment_method) IN ('midtrans', 'ewallet', 'va', 'qris')
      AND refund_status IN ('NONE', 'QUEUED', 'FAILED', 'PENDING', 'PROCESSING')
      AND updated_at < datetime('now', '-1 minute') AND created_at > datetime('now', '-7 days')
    ORDER BY updated_at ASC LIMIT ?1`).bind(batas).all();
  for (const trx of results || []) await prosesRefundOtomatis(env, db, trx.reference_id);
  return results?.length || 0;
}

/* Simpan identitas provider hanya setelah Server Key memverifikasi order dan
 * nominal. Metadata invoice juga menyimpan token Snap agar DANA tetap bisa
 * disinkronkan walaupun webhook tidak sampai. */
export async function ambilPembayaranMidtrans(env, db, trx, hints = {}) {
  const key = `midtrans:${trx.reference_id}`;
  const meta = await bacaMeta(db, key);
  const transactionId = hints.transactionId || meta?.transaction_id;
  const result = await ambilStatusMidtrans(env, {
    orderId: trx.reference_id,
    expectedAmount: trx.amount,
    transactionId,
    referenceVerified: transactionId === meta?.transaction_id && meta?.order_reference_verified === true,
    snapToken: hints.snapToken || meta?.snap_token,
  });
  if (result.transaction_id && (result.transaction_id !== meta?.transaction_id || !meta?.order_reference_verified || hints.snapToken)) {
    await catatMeta(db, key, { ...meta, ...(hints.snapToken ? { snap_token: hints.snapToken } : {}), transaction_id: result.transaction_id, order_reference_verified: true });
  }
  return result;
}

/* Cron: tarik status Midtrans untuk tagihan e-wallet yang belum terbayar,
 * jaga-jaga webhook tidak sampai. Paling lama 1 hari ke belakang. */
export async function cekPembayaranMenggantung(env, db, batas = 10) {
  if (!env.MIDTRANS_SERVER_KEY) return 0;
  const { results } = await db
    .prepare(`SELECT reference_id, amount, payment_method FROM transactions
              WHERE payment_status = 'PENDING' AND LOWER(payment_method) IN ('midtrans', 'ewallet', 'va', 'qris')
                AND created_at < datetime('now', '-2 minutes') AND created_at > datetime('now', '-1 day')
              ORDER BY COALESCE(updated_at, created_at) ASC LIMIT ?1`)
    .bind(batas)
    .all();
  for (const trx of results || []) {
    const ref = trx.reference_id;
    try {
      const mt = await ambilPembayaranMidtrans(env, db, trx);
      if (mt.transaction_status === 'refund') {
        await catatRefundMidtrans(db, trx, mt);
      } else if (await terapkanStatusBayar(db, ref, petakanStatusMidtrans(mt))) {
        await prosesOrder(env, db, ref);
      } else {
        await db
          .prepare("UPDATE transactions SET updated_at = datetime('now') WHERE reference_id = ?1 AND payment_status = 'PENDING'")
          .bind(ref)
          .run();
      }
    } catch (err) {
      console.error('Cek Midtrans gagal', ref, err.message);
    }
  }
  return results?.length || 0;
}

/* Cron: order PAID yang belum final (belum terkirim, terputus, atau Pending di
 * Digiflazz) dikirim ulang dengan ref_id sama = cek status. */
export async function cekOrderMenggantung(env, db, batas = 10) {
  if (!await adaKredensial(env)) return 0;
  const { results } = await db
    .prepare(`SELECT reference_id FROM transactions
              WHERE payment_status = 'PAID' AND ${BELUM_FINAL}
                AND COALESCE(updated_at, created_at) < datetime('now', '-3 minutes')
                AND created_at > datetime('now', '-1 day')
              ORDER BY COALESCE(updated_at, created_at) ASC LIMIT ?1`)
    .bind(batas)
    .all();
  for (const { reference_id: ref } of results || []) {
    try {
      await prosesOrder(env, db, ref);
    } catch (err) {
      console.error('Cek ulang order gagal', ref, err.message);
    }
  }
  return results?.length || 0;
}

/* Sudah dibayar tapi gagal, atau menggantung > 30 menit. */
export async function daftarBermasalah(db) {
  const { results } = await db
    .prepare(`SELECT t.*, t.sn_code AS serial_number, p.product_name FROM transactions t
              LEFT JOIN products p ON p.product_code = t.product_code
              WHERE t.payment_status = 'PAID'
                AND (t.ppob_status = 'FAILED'
                     OR ((t.ppob_status IS NULL OR t.ppob_status IN ('QUEUED', 'PENDING'))
                         AND t.created_at < datetime('now', '-30 minutes')))
              ORDER BY t.created_at DESC LIMIT 100`)
    .all();
  return results || [];
}

/* Cron: tagihan yang belum dibayar lewat 25 jam ditutup EXPIRED. Tagihan Snap
 * berlaku 60 menit (dulu default Midtrans 24 jam), jadi
 * setelah 25 jam tagihan itu pasti sudah tidak bisa dibayar. */
export async function tutupTagihanKedaluwarsa(db) {
  const [,r] = await db.batch([
    db.prepare(`INSERT INTO cell_audit(id,actor_id,action,resource,after_json)
      SELECT lower(hex(randomblob(16))),'system','payment.expired',reference_id,'{"payment_status":"EXPIRED"}'
      FROM transactions WHERE payment_status='PENDING' AND created_at<datetime('now','-25 hours')`),
    db.prepare(`UPDATE transactions SET payment_status = 'EXPIRED', updated_at = datetime('now')
              WHERE payment_status = 'PENDING' AND created_at < datetime('now', '-25 hours')`)
  ]);
  return r?.meta?.changes || 0;
}

/* Catatan operasional kecil (hasil sinkron katalog terakhir, dll) untuk /admin/diagnosa. */
export async function catatMeta(db, kunci, nilai) {
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS app_meta (key TEXT PRIMARY KEY, value TEXT, updated_at TEXT)'),
    db.prepare(`INSERT INTO app_meta (key, value, updated_at) VALUES (?1, ?2, datetime('now'))
                ON CONFLICT (key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`)
      .bind(kunci, JSON.stringify(nilai)),
  ]);
}

export async function bacaMeta(db, kunci) {
  try {
    const row = await db.prepare('SELECT value, updated_at FROM app_meta WHERE key = ?1').bind(kunci).first();
    return row ? { ...JSON.parse(row.value), dicatat: row.updated_at } : null;
  } catch {
    return null;
  }
}
