/**
 * Uji koneksi MCP Gigantum langsung dengan token tersimpan.
 * Tujuan: tentukan apakah masalahnya token, DNS, atau protokol.
 * TIDAK mencetak token.
 */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const DIR = join(process.env.LOCALAPPDATA, 'hermes', 'mcp-tokens');
const tok = JSON.parse(readFileSync(join(DIR, 'gigantum.json'), 'utf8'));
const URL_MCP = 'https://api.gigantum.id/mcp';

const kedaluwarsa = new Date(tok.expires_at > 1e12 ? tok.expires_at : tok.expires_at * 1000);
console.log('token: tipe', tok.token_type, '| scope', tok.scope || '-');
console.log('kedaluwarsa:', kedaluwarsa.toISOString(), kedaluwarsa < new Date() ? '(KEDALUWARSA)' : '(valid)');
console.log('ada refresh_token:', Boolean(tok.refresh_token));

async function panggil(metode, params, sesi) {
  const h = {
    'content-type': 'application/json',
    accept: 'application/json, text/event-stream',
    authorization: `Bearer ${tok.access_token}`,
    'mcp-protocol-version': '2025-06-18',
  };
  if (sesi) h['mcp-session-id'] = sesi;

  const r = await fetch(URL_MCP, {
    method: 'POST',
    headers: h,
    body: JSON.stringify({ jsonrpc: '2.0', id: Date.now(), method: metode, params }),
    signal: AbortSignal.timeout(30_000),
  });

  const teks = await r.text();
  /* Server MCP boleh membalas SSE. Ambil baris data: pertama. */
  let data = teks;
  if (teks.startsWith('event:') || teks.includes('\ndata: ')) {
    const m = teks.match(/^data: (.*)$/m);
    if (m) data = m[1];
  }
  let json = null;
  try { json = JSON.parse(data); } catch { /* biarkan mentah */ }
  return { status: r.status, sesi: r.headers.get('mcp-session-id'), json, mentah: teks.slice(0, 400) };
}

/* Retry: resolver DNS Windows di mesin ini gagal intermiten. */
async function coba(fn, nama, n = 5) {
  for (let i = 1; i <= n; i++) {
    try {
      return await fn();
    } catch (e) {
      console.log(`  percobaan ${i}/${n} gagal: ${e.message}`);
      if (i === n) throw e;
      await new Promise((r) => setTimeout(r, 2000 * i));
    }
  }
}

console.log('\n=== initialize ===');
const init = await coba(
  () =>
    panggil('initialize', {
      protocolVersion: '2025-06-18',
      capabilities: {},
      clientInfo: { name: 'unifras-probe', version: '1.0' },
    }),
  'initialize'
);
console.log('HTTP', init.status, '| session:', init.sesi || '(tidak ada)');
if (init.json?.result) {
  const s = init.json.result.serverInfo || {};
  console.log('server:', s.name, s.version, '| protokol:', init.json.result.protocolVersion);
} else {
  console.log('balasan:', init.mentah);
}

if (init.status !== 200) {
  console.log('\nGAGAL di initialize — berhenti.');
  process.exit(1);
}

/* Wajib menurut spek: beri tahu server kita sudah siap. */
await fetch(URL_MCP, {
  method: 'POST',
  headers: {
    'content-type': 'application/json',
    accept: 'application/json, text/event-stream',
    authorization: `Bearer ${tok.access_token}`,
    'mcp-protocol-version': '2025-06-18',
    ...(init.sesi ? { 'mcp-session-id': init.sesi } : {}),
  },
  body: JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }),
  signal: AbortSignal.timeout(15_000),
}).catch((e) => console.log('  notifikasi initialized gagal (tidak fatal):', e.message));

console.log('\n=== tools/list ===');
const daftar = await coba(() => panggil('tools/list', {}, init.sesi), 'tools/list');
console.log('HTTP', daftar.status);
const tools = daftar.json?.result?.tools || [];
console.log('jumlah tool LIVE:', tools.length);

/* Bandingkan dengan cache Hermes. */
const cacheP = join(process.env.LOCALAPPDATA, 'hermes', 'cache', 'mcp_schema_cache.json');
let dicache = null;
try {
  const c = JSON.parse(readFileSync(cacheP, 'utf8'));
  dicache = (c.gigantum?.tools || []).map((t) => t.name || t);
} catch { /* tak ada cache */ }

const live = tools.map((t) => t.name);
console.log('jumlah tool di CACHE Hermes:', dicache ? dicache.length : '(tak terbaca)');

if (dicache) {
  const baru = live.filter((n) => !dicache.includes(n));
  const hilang = dicache.filter((n) => !live.includes(n));
  console.log('tool baru di server (belum di cache):', baru.length ? baru.join(', ') : '(tidak ada)');
  console.log('tool di cache tapi hilang di server:', hilang.length ? hilang.join(', ') : '(tidak ada)');
  console.log('CACHE ' + (baru.length + hilang.length === 0 ? 'SINKRON' : 'BASI'));
}

console.log('\ncontoh 12 tool:');
for (const t of tools.slice(0, 12)) {
  console.log('  -', t.name, '—', (t.description || '').slice(0, 70));
}

/* Uji satu tool baca-saja untuk membuktikan token benar-benar dipakai. */
const kandidat = tools.find((t) =>
  /list|search|quote|price|profile|index/i.test(t.name)
);
if (kandidat) {
  console.log(`\n=== uji panggil tool: ${kandidat.name} ===`);
  const wajib = kandidat.inputSchema?.required || [];
  console.log('argumen wajib:', wajib.length ? wajib.join(', ') : '(tidak ada)');
  if (wajib.length === 0) {
    const hasil = await coba(
      () => panggil('tools/call', { name: kandidat.name, arguments: {} }, init.sesi),
      'tools/call'
    );
    console.log('HTTP', hasil.status, '| isError:', hasil.json?.result?.isError ?? '-');
    const isi = hasil.json?.result?.content?.[0]?.text || hasil.mentah;
    console.log('cuplikan hasil:', String(isi).slice(0, 300));
  } else {
    console.log('dilewati: butuh argumen, tidak ditebak.');
  }
}
