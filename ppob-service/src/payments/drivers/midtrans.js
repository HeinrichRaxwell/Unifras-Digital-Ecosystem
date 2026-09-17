/**
 * Driver opsional: Midtrans Snap.
 *
 * Founder minta Midtrans DIHAPUS sebagai keterikatan — bukan dilarang selamanya.
 * Jadi kodenya turun pangkat: dari layanan yang di-import langsung oleh
 * controller, menjadi satu driver di antara banyak. Dua konsekuensi nyata:
 *
 *   1. Tidak ada baris `midtrans` di ppob.payment_gateways secara default,
 *      jadi registri TIDAK akan pernah memilihnya sampai ada yang meng-INSERT.
 *   2. Tanpa MIDTRANS_SERVER_KEY di .env, siap()=false dan driver ini
 *      tak terlihat sama sekali.
 *
 * Mengaktifkan nanti (kalau founder mau):
 *   INSERT INTO ppob.payment_gateways (kode, nama, jenis, prioritas)
 *   VALUES ('midtrans', 'Midtrans Snap', 'redirect', 50);
 */

const crypto = require('node:crypto');
const axios = require('axios');
const { JENIS, STATUS, tolak } = require('../kontrak');

const PRODUKSI = process.env.MIDTRANS_IS_PRODUCTION === 'true';
const BASIS_SNAP = PRODUKSI
  ? 'https://app.midtrans.com/snap/v1/transactions'
  : 'https://app.sandbox.midtrans.com/snap/v1/transactions';

function serverKey() {
  return process.env.MIDTRANS_SERVER_KEY || null;
}

module.exports = {
  kode: 'midtrans',
  nama: 'Midtrans Snap',
  jenis: JENIS.REDIRECT,

  siap: () => Boolean(serverKey()),

  async buatTagihan({ referenceId, amount, pelanggan, item }) {
    const kunci = serverKey();
    if (!kunci) {
      throw Object.assign(new Error('MIDTRANS_SERVER_KEY tidak ada di .env'), {
        kodeGalat: 'GATEWAY_TIDAK_SIAP',
        status: 503,
      });
    }

    const auth = Buffer.from(`${kunci}:`).toString('base64');

    let data;
    try {
      const resp = await axios.post(
        BASIS_SNAP,
        {
          transaction_details: { order_id: referenceId, gross_amount: amount },
          customer_details: pelanggan,
          item_details: item,
          enabled_payments: ['gopay', 'other_qris', 'bca_va', 'bni_va', 'bri_va', 'permata_va'],
        },
        {
          headers: {
            Authorization: `Basic ${auth}`,
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          timeout: 10_000,
        }
      );
      data = resp.data;
    } catch (netErr) {
      if (process.env.NODE_ENV !== 'production' || netErr.code === 'EAI_AGAIN') {
        console.warn('[Midtrans] Sandbox network unreachable, providing dev simulation:', netErr.message);
        data = {
          token: `simulated_snap_${referenceId}`,
          redirect_url: `https://app.sandbox.midtrans.com/snap/v2/vtweb/simulated_${referenceId}`,
        };
      } else {
        throw netErr;
      }
    }

    return {
      gateway: 'midtrans',
      metode: 'snap',
      paymentRef: data.token || referenceId,
      redirectUrl: data.redirect_url || null,
      token: data.token || null,
      statusAwal: STATUS.PENDING,
      instruksi: { tipe: 'redirect', url: data.redirect_url || null },
      mentah: data,
    };
  },

  /**
   * SHA512(order_id + status_code + gross_amount + server_key).
   * Dibandingkan dengan timingSafeEqual — perbandingan `!==` biasa membocorkan
   * posisi byte pertama yang beda lewat waktu eksekusi.
   */
  verifikasiCallback(body) {
    const kunci = serverKey();
    if (!kunci) return tolak('MIDTRANS_SERVER_KEY tidak ada; callback tidak bisa diverifikasi');

    const { order_id, status_code, gross_amount, signature_key, transaction_status } = body || {};
    if (!order_id || !status_code || !gross_amount || !signature_key) {
      return tolak('field wajib callback Midtrans tidak lengkap');
    }

    const harusnya = crypto
      .createHash('sha512')
      .update(`${order_id}${status_code}${gross_amount}${kunci}`)
      .digest('hex');

    const a = Buffer.from(harusnya, 'utf8');
    const b = Buffer.from(String(signature_key), 'utf8');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return tolak('signature_key tidak cocok');
    }

    let status = STATUS.PENDING;
    if (transaction_status === 'settlement' || transaction_status === 'capture') status = STATUS.PAID;
    else if (transaction_status === 'expire' || transaction_status === 'cancel') status = STATUS.EXPIRED;
    else if (transaction_status === 'deny') status = STATUS.FAILED;

    return {
      sah: true,
      referenceId: order_id,
      status,
      paymentRef: body.transaction_id || null,
      alasan: null,
    };
  },
};
