/* Self-check logika inti Cell Worker (tanpa framework). Jalankan:
 *   node --input-type=module cloudflare/cell-worker/selfcheck.mjs
 * Menguji MD5, QRIS dinamis, verifikasi webhook Digiflazz, peta status. */
import { md5Hex } from './src/md5.js';
import { verifikasiWebhookDigiflazz, petakanStatusDigiflazz } from './src/digiflazz-webhook.js';
import { buatPayloadDinamis, crc16 } from './src/qris.js';
import { createHmac } from 'crypto';

let pass = 0, fail = 0;
const t = (name, cond) => { if (cond) { pass++; console.log('OK  ', name); } else { fail++; console.log('FAIL', name); } };

t('md5 deterministik', md5Hex('abc') === md5Hex('abc'));
t('md5 abc benar', md5Hex('abc') === '900150983cd24fb0d6963f7d28e17f72');

const p = buatPayloadDinamis(10850, 'UNFTEST123');
t('qris ada tag54 nominal', p.includes('540510850'));
t('qris dinamis tag01=12', p.startsWith('000201010212'));
t('qris CRC cocok', crc16(p.slice(0, -4)) === p.slice(-4));
t('qris ref tersuntik', p.includes('UNFTEST123'));

const secret = 's3cret';
const body = JSON.stringify({ data: { ref_id: 'UNFX', status: 'Sukses', sn: 'SN123', rc: '00' } });
const good = 'sha1=' + createHmac('sha1', secret).update(body).digest('hex');
t('webhook sig valid', (await verifikasiWebhookDigiflazz({ DIGIFLAZZ_WEBHOOK_SECRET: secret }, body, good)).valid);
t('webhook sig salah ditolak', !(await verifikasiWebhookDigiflazz({ DIGIFLAZZ_WEBHOOK_SECRET: secret }, body, 'sha1=bad')).valid);
t('webhook tanpa secret lolos', (await verifikasiWebhookDigiflazz({}, body, '')).valid);

t('peta Sukses', petakanStatusDigiflazz('Sukses') === 'SUCCESS');
t('peta Gagal', petakanStatusDigiflazz('Gagal') === 'FAILED');
t('peta Pending', petakanStatusDigiflazz('Pending') === 'PENDING');
t('peta kosong', petakanStatusDigiflazz('') === 'PENDING');

console.log(`\nHASIL: ${pass} lulus, ${fail} gagal`);
process.exit(fail ? 1 : 0);