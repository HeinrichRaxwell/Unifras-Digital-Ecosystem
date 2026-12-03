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
export async function ambilStatusMidtrans(env, { orderId, transactionId = null, snapToken = null, referenceVerified = false, expectedAmount }) {
  const cfg = midtransConfig(env);
  if (!cfg.serverKey) throw new Error('MIDTRANS_SERVER_KEY belum diset.');
  let lookupId = transactionId || orderId;
  let boundId = referenceVerified && transactionId ? String(transactionId) : null;

  /* DANA / BI SNAP harus dicek dengan transaction_id, bukan order_id.
     Ambil identitasnya dari sesi Snap milik invoice ini, lalu tetap verifikasi
     status dengan Server Key. Respons browser/redirect tidak menjadi bukti bayar. */
  if (!boundId && snapToken) {
    let snap = null;
    try {
      const response = await fetch(`${cfg.baseUrl}/${encodeURIComponent(snapToken)}/status`, {
        headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(4000),
      });
      if (response.ok) snap = await response.json().catch(() => null);
    } catch { /* Core API / webhook masih bisa digunakan jika sesi Snap tak tersedia. */ }
    if (snap?.transaction_id) {
      if (String(snap.order_id) !== String(orderId)) throw new Error('Order sesi Snap tidak cocok.');
      if (transactionId && String(transactionId) !== String(snap.transaction_id)) throw new Error('ID sesi Snap tidak cocok.');
      lookupId = snap.transaction_id;
      boundId = String(snap.transaction_id);
    }
  }
  const base = cfg.isSandbox
    ? 'https://api.sandbox.midtrans.com/v2'
    : 'https://api.midtrans.com/v2';
  const auth = btoa(`${cfg.serverKey}:`);
  const url = `${base}/${encodeURIComponent(lookupId)}/status`;
  const r = await fetch(url, {
    method: 'GET',
    signal: AbortSignal.timeout(7000),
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
  /* Core API DANA dapat mengisi order_id dengan ID internal DANA itu sendiri.
     Alias ini hanya sah jika ikatan ID -> order merchant sudah dibuktikan oleh
     respons Snap server atau webhook bertanda tangan, bukan petunjuk klien. */
  const exactOrder = String(data.order_id) === String(orderId);
  const boundAlias = boundId === String(lookupId) && String(data.transaction_id) === String(lookupId)
    && String(data.order_id) === String(lookupId);
  if (!exactOrder && !boundAlias) throw new Error('Order Midtrans tidak cocok.');
  if (transactionId && String(data.transaction_id) !== String(transactionId)) throw new Error('ID Midtrans tidak cocok.');
  if (expectedAmount !== undefined && (!Number.isFinite(Number(data.gross_amount))
    || Math.round(Number(data.gross_amount) * 100) !== Math.round(Number(expectedAmount) * 100))) {
    throw new Error('Nominal Midtrans tidak cocok.');
  }
  if (data.currency && data.currency !== 'IDR') throw new Error('Mata uang Midtrans tidak cocok.');
  return data;
}

/* Ajukan refund dengan kunci deterministik; HTTP 200 berarti permintaan
 * diterima, bukan bukti dana sudah sampai. Konfirmasi dibaca lewat Get Status. */
export async function ajukanRefundMidtrans(env, { transactionId, refundKey, amount }) {
  const cfg = midtransConfig(env);
  if (!cfg.serverKey || !transactionId || !/^[A-Za-z0-9_-]{1,46}$/.test(refundKey)
    || !Number.isSafeInteger(amount) || amount <= 0) throw new Error('Parameter refund tidak valid.');
  const base = cfg.isSandbox ? 'https://api.sandbox.midtrans.com/v2' : 'https://api.midtrans.com/v2';
  const response = await fetch(`${base}/${encodeURIComponent(transactionId)}/refund`, {
    method: 'POST', signal: AbortSignal.timeout(10000),
    headers: { Authorization: `Basic ${btoa(`${cfg.serverKey}:`)}`, 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ refund_key: refundKey, amount, reason: 'Pengisian produk gagal. Pengembalian otomatis UNIFRAS Cell.' }),
  });
  const data = await response.json().catch(() => null);
  const code = Number(data?.status_code);
  if (!response.ok || !Number.isFinite(code) || code < 200 || code >= 300) {
    const err = new Error(`Permintaan refund ditolak (HTTP ${response.status}, kode ${data?.status_code || 'tidak tersedia'}).`);
    err.retryable = response.status === 429 || response.status >= 500 || [406, 409, 429].includes(code) || code >= 500;
    throw err;
  }
  return { accepted: true };
}

const enc = new TextEncoder();
