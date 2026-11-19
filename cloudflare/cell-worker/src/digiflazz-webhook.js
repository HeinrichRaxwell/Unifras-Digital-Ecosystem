/* Webhook Digiflazz — verifikasi X-Hub-Signature (HMAC-SHA1 atas raw body).
 * Docs: https://developer.digiflazz.com/api/buyer/webhook/
 * Header X-Hub-Signature = "sha1=<hex>" hanya dikirim bila secret diaktifkan.
 * Payload: { data: { ref_id, customer_no, buyer_sku_code, status, rc, sn, price, message } }
 * status: "Sukses" | "Gagal" | "Pending". */

const enc = new TextEncoder();

async function hmacSha1Hex(secret, message) {
  const key = await crypto.subtle.importKey(
    'raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/* Verifikasi signature. Bila secret tidak diset, lewati verifikasi (mode tanpa secret)
 * tapi tetap catat. Return true bila valid / tanpa secret. */
export async function verifikasiWebhookDigiflazz(env, rawBody, signatureHeader) {
  const secret = env.DIGIFLAZZ_WEBHOOK_SECRET || '';
  if (!secret) return { valid: true, checked: false };
  const header = String(signatureHeader || '');
  const provided = header.startsWith('sha1=') ? header.slice(5) : header;
  if (!provided) return { valid: false, checked: true };
  const expected = await hmacSha1Hex(secret, rawBody);
  /* perbandingan constant-time sederhana */
  if (expected.length !== provided.length) return { valid: false, checked: true };
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ provided.charCodeAt(i);
  return { valid: diff === 0, checked: true };
}

/* Petakan status Digiflazz ke ppob_status internal. */
export function petakanStatusDigiflazz(status) {
  const s = String(status || '').toLowerCase();
  if (s === 'sukses') return 'SUCCESS';
  if (s === 'gagal') return 'FAILED';
  if (s === 'pending') return 'PENDING';
  return 'PENDING';
}