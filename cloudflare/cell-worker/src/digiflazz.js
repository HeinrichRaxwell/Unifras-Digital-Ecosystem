/* Klien Digiflazz — price list, top-up, cek status. Signature = MD5(username+key+ref). */

const BASE = 'https://api.digiflazz.com/v1';

function md5(str) {
  const b = new Uint8Array([...str].map((c) => c.charCodeAt(0)));
  return crypto.subtle.digest('MD5', b).then((buf) =>
    [...new Uint8Array(buf)].map((x) => x.toString(16).padStart(2, '0')).join('')
  );
}

async function sign(username, key, refId) {
  return md5(`${username}${key}${refId}`);
}

const UA = 'UNIFRAS-Cell/1.0 (Cloudflare Workers)';

export async function cekSaldo(env) {
  const signature = await sign(env.DIGIFLAZZ_USERNAME, env.DIGIFLAZZ_API_KEY, 'cek-saldo');
  const r = await fetch(`${BASE}/cek-saldo`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'User-Agent': UA },
    body: JSON.stringify({ cmd: 'deposit', username: env.DIGIFLAZZ_USERNAME, sign: signature }),
  });
  return r.json().catch(() => null);
}

export async function ambilPriceList(env, cmd = 'prepaid') {
  const signature = await sign(env.DIGIFLAZZ_USERNAME, env.DIGIFLAZZ_API_KEY, 'pricelist');
  const r = await fetch(`${BASE}/price-list`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'User-Agent': UA },
    body: JSON.stringify({ cmd, username: env.DIGIFLAZZ_USERNAME, sign: signature }),
  });
  return r.json().catch(() => null);
}

/* Kirim order top-up / pembelian produk digital. */
export async function kirimOrder(env, { refId, sku, customerNo }) {
  const signature = await sign(env.DIGIFLAZZ_USERNAME, env.DIGIFLAZZ_API_KEY, refId);
  const r = await fetch(`${BASE}/transaction`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'User-Agent': UA },
    body: JSON.stringify({
      username: env.DIGIFLAZZ_USERNAME,
      buyer_sku_code: sku,
      customer_no: customerNo,
      ref_id: refId,
      sign: signature,
    }),
  });
  return r.json().catch(() => null);
}
