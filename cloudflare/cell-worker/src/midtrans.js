/* Klien Midtrans Snap — sandbox atau production, dipilih dari awalan kunci.
 * Kunci sandbox resmi berawalan "SB-Mid-server-..."; tanpa "SB-" berarti
 * production. Kita paksa sandbox kalau MIDTRANS_ENV=sandbox agar tak salah env.
 */

export const MASA_BAYAR_MENIT = 60;

const SNAP_PRODUCTION = 'https://app.midtrans.com/snap/v1/transactions';
const SNAP_SANDBOX = 'https://app.sandbox.midtrans.com/snap/v1/transactions';

function midtransConfig(env) {
  const serverKey = env.MIDTRANS_SERVER_KEY || '';
  const isSandbox = serverKey.startsWith('SB-') || env.MIDTRANS_ENV === 'sandbox';
  return {
    serverKey,
    isSandbox,
    baseUrl: isSandbox ? SNAP_SANDBOX : SNAP_PRODUCTION,
  };
}

export function snapBaseUrl(env) {
  return midtransConfig(env).baseUrl;
}

export function isMidtransSandbox(env) {
  return midtransConfig(env).isSandbox;
}

/* Petakan notifikasi / status Midtrans ke payment_status internal.
   null = status yang tidak mengubah apa pun (refund, authorize, dll). */
const STATUS_MIDTRANS = {
  capture: 'PAID',
  settlement: 'PAID',
  pending: 'PENDING',
  deny: 'FAILED',
  failure: 'FAILED',
  expire: 'EXPIRED',
  cancel: 'CANCELLED',
};

export function petakanStatusMidtrans(body) {
  const ts = String(body?.transaction_status || '').toLowerCase();
  if (ts === 'capture' && String(body?.fraud_status || '').toLowerCase() === 'challenge') return 'PENDING';
  return STATUS_MIDTRANS[ts] || null;
}

/* Buat token Snap. Return { token, redirect_url }. */
export async function buatSnapTransaction(env, { reference, grossAmount, productName, customer, enabledPayments = null }) {
  const cfg = midtransConfig(env);
  if (!cfg.serverKey) {
    throw new Error('MIDTRANS_SERVER_KEY belum diset.');
  }

  const payload = {
    transaction_details: {
      order_id: reference,
      gross_amount: Math.round(grossAmount),
    },
    item_details: [
      {
        id: reference,
        price: Math.round(grossAmount),
        quantity: 1,
        name: String(productName || 'Tagihan UNIFRAS').slice(0, 50),
      },
    ],
    customer_details: customer || {},
    /* Masa berlaku tagihan ditentukan di sini (bukan dikarang di frontend);
       frontend menampilkan hitung mundur dari expires_at yang dikembalikan. */
    expiry: { unit: 'minutes', duration: MASA_BAYAR_MENIT },
    /* Kembalikan pembayar ke halaman Cell setelah selesai/batal/error,
       membawa referensi agar frontend bisa menampilkan status terkini.
       Tanpa ini, Midtrans Sandbox memakai default example.com. */
    callbacks: {
      finish: `https://cell.unifras.com/?status=selesai&ref=${encodeURIComponent(reference)}`,
      unfinish: `https://cell.unifras.com/?status=belum&ref=${encodeURIComponent(reference)}`,
      error: `https://cell.unifras.com/?status=gagal&ref=${encodeURIComponent(reference)}`,
    },
  };
  if (Array.isArray(enabledPayments) && enabledPayments.length > 0) {
    payload.enabled_payments = enabledPayments;
  }

  const auth = btoa(`${cfg.serverKey}:`);
  const r = await fetch(cfg.baseUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Authorization': `Basic ${auth}`,
      'User-Agent': 'UNIFRAS-Cell/1.0 (Workers)',
    },
    body: JSON.stringify(payload),
  });

  const data = await r.json().catch(() => null);
  if (!r.ok || !data?.token) {
    const msg = data?.error_messages?.join('; ') || data?.message || `HTTP ${r.status}`;
    throw new Error(`Midtrans: ${msg}`);
  }
  return { token: data.token, redirect_url: data.redirect_url };
}

/* Verifikasi signature_key dari webhook Midtrans.
   formula = sha512(order_id + status_code + gross_amount + serverKey) */
export async function verifikasiSignature(env, { orderId, statusCode, grossAmount, signatureKey }) {
  const cfg = midtransConfig(env);
  if (!cfg.serverKey || !signatureKey) return false;
  const raw = `${orderId}${statusCode}${grossAmount}${cfg.serverKey}`;
  const digest = await crypto.subtle.digest('SHA-512', enc.encode(raw));
  const hex = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
  return hex === String(signatureKey).toLowerCase();
}

/* Ambil status transaksi terbaru langsung dari Midtrans (sinkronisasi).
   Dipakai saat user kembali dari Snap agar status tak bergantung pada webhook.
   Endpoint status berbeda dari endpoint buat token Snap. */
export async function ambilStatusMidtrans(env, { orderId }) {
  const cfg = midtransConfig(env);
  if (!cfg.serverKey) throw new Error('MIDTRANS_SERVER_KEY belum diset.');
  const base = cfg.isSandbox
    ? 'https://api.sandbox.midtrans.com/v2'
    : 'https://api.midtrans.com/v2';
  const auth = btoa(`${cfg.serverKey}:`);
  const url = `${base}/${encodeURIComponent(orderId)}/status`;
  const r = await fetch(url, {
    method: 'GET',
    signal: AbortSignal.timeout(10000),
    headers: {
      Accept: 'application/json',
      Authorization: `Basic ${auth}`,
      'User-Agent': 'UNIFRAS-Cell/1.0 (Workers)',
    },
  });
  const data = await r.json().catch(() => null);
  if (!r.ok || !data?.transaction_status || Number(data.status_code) >= 400) {
    throw new Error(`Cek status Midtrans gagal (HTTP ${r.status}, kode ${data?.status_code || 'tidak tersedia'}).`);
  }
  return data;
}

const enc = new TextEncoder();
