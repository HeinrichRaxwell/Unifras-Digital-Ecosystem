/* Kenapa requestSubmit() dengan sandi lemah membuat konteks eksekusi hilang?
   Pemeriksaan dipisah: isi -> submit -> (perintah baru) baca hasil. */
import { WebSocket } from 'ws';
import { setTimeout as sleep } from 'node:timers/promises';

const list = await (await fetch('http://127.0.0.1:9224/json/list')).json();
const tab = list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
const ws = new WebSocket(tab.webSocketDebuggerUrl, { perMessageDeflate: false });
await new Promise((r) => ws.once('open', r));

let id = 0;
const menunggu = new Map();
const peristiwa = [];
ws.on('message', (m) => {
  const p = JSON.parse(m);
  if (p.id && menunggu.has(p.id)) {
    menunggu.get(p.id)(p);
    menunggu.delete(p.id);
    return;
  }
  if (p.method) peristiwa.push(p.method + (p.params?.url ? ' ' + p.params.url : ''));
});
const kirim = (method, params = {}, batas = 6000) =>
  new Promise((res) => {
    const n = ++id;
    const jam = setTimeout(() => { menunggu.delete(n); res({ MACET: true }); }, batas);
    menunggu.set(n, (v) => { clearTimeout(jam); res(v); });
    ws.send(JSON.stringify({ id: n, method, params }));
  });
const ev = async (e) => {
  const r = await kirim('Runtime.evaluate', { expression: e, returnByValue: true });
  return r.MACET ? '<MACET>' : r.result?.result?.value;
};

await kirim('Runtime.enable');
await kirim('Page.enable');
await kirim('Page.navigate', { url: 'http://localhost:3001/register' });
await sleep(1800);

console.log('1. atribut form:', await ev(`(() => {
  const f = document.querySelector('#auth-form');
  return JSON.stringify({
    action: f.getAttribute('action'),
    method: f.getAttribute('method'),
    novalidate: f.hasAttribute('novalidate'),
    mode: f.dataset.authMode,
  });
})()`));

console.log('2. auth.js dieksekusi?', await ev(`typeof window.__authSiap`));
console.log('3. jumlah listener submit (via getEventListeners tak ada di CDP evaluate) — dicek lewat penanda');

await ev(`(() => {
  const f = document.querySelector('#auth-form');
  f.querySelector('#name').value = 'Uji Diag';
  f.querySelector('#email').value = 'diag@unifras.test';
  f.querySelector('#phone_number').value = '081234567890';
  f.querySelector('#password').value = 'abc';
  const k = f.querySelector('#password2'); if (k) k.value = 'abc';
  const s = f.querySelector('[name=terms]'); if (s) s.checked = true;
  window.__submitDipanggil = 0;
  f.addEventListener('submit', () => { window.__submitDipanggil++; }, { capture: true });
  return 'terisi';
})()`);

peristiwa.length = 0;
console.log('4. panggil requestSubmit...');
const r = await kirim('Runtime.evaluate', {
  expression: `document.querySelector('#auth-form').requestSubmit(), 'dikirim'`,
  returnByValue: true,
}, 6000);
console.log('   hasil:', r.MACET ? '<MACET — konteks hilang>' : r.result?.result?.value);

await sleep(1200);
console.log('5. peristiwa setelah submit:', peristiwa.slice(0, 8).join(' | ') || '(tidak ada)');
console.log('6. lokasi sekarang:', await ev('location.href'));
console.log('7. pesan notice:', await ev(`(() => {
  const n = document.querySelector('#auth-notice');
  return n ? JSON.stringify({ hidden: n.hidden, teks: n.textContent.trim().slice(0,80) }) : 'tidak ada elemen';
})()`));

ws.close();
