/* Menemukan langkah CDP mana yang menggantung, dengan batas waktu per perintah. */
import { WebSocket } from 'ws';

const list = await (await fetch('http://127.0.0.1:9224/json/list')).json();
const tab = list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
const ws = new WebSocket(tab.webSocketDebuggerUrl, { perMessageDeflate: false });
await new Promise((r) => ws.once('open', r));

let id = 0;
const menunggu = new Map();
ws.on('message', (m) => {
  const p = JSON.parse(m);
  if (p.id && menunggu.has(p.id)) {
    menunggu.get(p.id)(p);
    menunggu.delete(p.id);
  }
});

const kirim = (method, params = {}, batas = 6000) =>
  new Promise((res) => {
    const n = ++id;
    const jam = setTimeout(() => {
      menunggu.delete(n);
      res({ MACET: method });
    }, batas);
    menunggu.set(n, (v) => {
      clearTimeout(jam);
      res(v);
    });
    ws.send(JSON.stringify({ id: n, method, params }));
  });

const langkah = [
  ['Runtime.enable', {}],
  ['Log.enable', {}],
  ['Page.enable', {}],
  ['Page.navigate', { url: 'http://localhost:3001/register' }],
  ['DOM.enable', {}],
  ['Input.insertText', { text: '' }],
  ['Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 }],
  ['Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 }],
  ['Runtime.evaluate', { expression: 'document.querySelectorAll("input").length', returnByValue: true }],
];

for (const [m, p] of langkah) {
  const t0 = Date.now();
  const r = await kirim(m, p);
  const ms = Date.now() - t0;
  const nilai = r.MACET ? 'MACET (tak ada jawaban 6s)' : r.error ? `error: ${r.error.message}` : 'ok';
  console.log(`${String(ms).padStart(5)}ms  ${m.padEnd(26)} ${nilai}`);
}

ws.close();
