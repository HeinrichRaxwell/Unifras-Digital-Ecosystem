/* Klien Digiflazz — price list, top-up, cek status. Signature = MD5(username+key+ref).
 * MD5 pakai implementasi murni JS (md5.js) karena Web Crypto Workers tak dukung MD5. */

import { md5Hex } from './md5.js';
import { withSupplierConfig } from './supplier-settings.js';

const BASE = 'https://api.digiflazz.com/v1';

async function sign(username, key, refId) {
  return md5Hex(`${username}${key}${refId}`);
}

const UA = 'UNIFRAS-Cell/1.0 (Cloudflare Workers)';

export async function cekSaldo(env) {
  env=await withSupplierConfig(env);
  const signature = await sign(env.DIGIFLAZZ_USERNAME, env.DIGIFLAZZ_API_KEY, 'depo');
  const r = await fetch(`${BASE}/cek-saldo`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'User-Agent': UA },
    body: JSON.stringify({ cmd: 'deposit', username: env.DIGIFLAZZ_USERNAME, sign: signature }),
  });
  return r.json().catch(() => null);
}

export async function ambilPriceList(env, cmd = 'prepaid') {
  env=await withSupplierConfig(env);
  const signature = await sign(env.DIGIFLAZZ_USERNAME, env.DIGIFLAZZ_API_KEY, 'pricelist');
  const r = await fetch(`${BASE}/price-list`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'User-Agent': UA },
    body: JSON.stringify({ cmd, username: env.DIGIFLAZZ_USERNAME, sign: signature }),
  });
  return r.json().catch(() => null);
}

/* Kirim order top-up. Mengirim ulang dengan ref_id yang sama tidak membuat
 * order baru: Digiflazz membalas status order tersebut (begitulah cara cek
 * status prabayar). `testing: true` = mode simulasi Digiflazz. */
export async function kirimOrder(env, { refId, sku, customerNo, testing = false, maxPrice = null }) {
  env=await withSupplierConfig(env);
  const signature = await sign(env.DIGIFLAZZ_USERNAME, env.DIGIFLAZZ_API_KEY, refId);
  const payload = {
    username: env.DIGIFLAZZ_USERNAME,
    buyer_sku_code: sku,
    customer_no: customerNo,
    ref_id: refId,
    sign: signature,
  };
  if (testing) payload.testing = true;
  if(maxPrice!==null&&Number.isFinite(Number(maxPrice))&&Number(maxPrice)>=0)payload.max_price=Math.ceil(Number(maxPrice));
  const r = await fetch(`${BASE}/transaction`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'User-Agent': UA },
    body: JSON.stringify(payload),
  });
  return r.json().catch(() => null);
}

/* Tafsirkan `data` dari respons transaksi / webhook Digiflazz.
 * status: 'SUCCESS' | 'FAILED' | 'PENDING' | null. null berarti belum ada
 * jawaban pasti (jaringan putus, respons bukan JSON) — order JANGAN dianggap
 * gagal karena bisa saja sudah diproses di Digiflazz.
 * RC 00 = sukses, 03/99 = pending, RC lain = gagal. */
export function tafsirkanHasil(data) {
  const d = data && typeof data === 'object' ? data : {};
  const s = String(d.status || '').toLowerCase();
  const rc = d.rc == null || d.rc === '' ? null : String(d.rc);
  let status = null;
  if (s === 'sukses') status = 'SUCCESS';
  else if (s === 'gagal') status = 'FAILED';
  else if (s === 'pending') status = 'PENDING';
  else if (rc === '00') status = 'SUCCESS';
  else if (rc === '03' || rc === '99') status = 'PENDING';
  else if (rc) status = 'FAILED';
  return {
    status,
    sn: d.sn ? String(d.sn) : null,
    rc,
    statusMentah: d.status ? String(d.status) : null,
    pesan: d.message ? String(d.message) : null,
  };
}

/* Cek nama pelanggan PLN prabayar sebelum bayar (endpoint inquiry-pln,
 * sign = md5(username + key + customer_no)). Return { ok, nama, daya, pesan }
 * atau null bila jawaban tidak pasti (jaringan / format tidak dikenal). */
export async function inquiryPln(env, customerNo) {
  env=await withSupplierConfig(env);
  const signature = await sign(env.DIGIFLAZZ_USERNAME, env.DIGIFLAZZ_API_KEY, customerNo);
  const r = await fetch(`${BASE}/inquiry-pln`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'User-Agent': UA },
    body: JSON.stringify({ username: env.DIGIFLAZZ_USERNAME, customer_no: customerNo, sign: signature }),
  });
  const res = await r.json().catch(() => null);
  const d = res?.data;
  if (!d || typeof d !== 'object') return null;
  if (d.name) return { ok: true, nama: String(d.name), daya: d.segment_power ? String(d.segment_power) : null };
  if (d.rc && d.rc !== '00') return { ok: false, pesan: String(d.message || 'Nomor meter tidak ditemukan.') };
  return null;
}
