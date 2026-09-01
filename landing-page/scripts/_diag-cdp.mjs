/* Uji jalur CDP paling sederhana untuk memisahkan masalah skrip
   dari masalah browser. */
import { WebSocket } from 'ws';

const list = await (await fetch('http://127.0.0.1:9224/json/list')).json();
const tab = list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
console.log('tab:', tab?.url);

const ws = new WebSocket(tab.webSocketDebuggerUrl, { perMessageDeflate: false });
const batas = setTimeout(() => {
  console.error('MACET: tidak ada jawaban dalam 12 detik');
  process.exit(1);
}, 12000);

await new Promise((r) => ws.once('open', r));
console.log('ws terbuka');

let id = 0;
const menunggu = new Map();
ws.on('message', (m) => {
  const p = JSON.parse(m);
  if (p.id && menunggu.has(p.id)) menunggu.get(p.id)(p);
});
const kirim = (method, params = {}) =>
  new Promise((res) => {
    const i = ++id;
    menunggu.set(i, res);
    ws.send(JSON.stringify({ id: i, method, params }));
  });

const v = await kirim('Runtime.evaluate', { expression: '1+1', returnByValue: true });
console.log('Runtime.evaluate 1+1 =', v.result?.result?.value);

const u = await kirim('Runtime.evaluate', { expression: 'location.href', returnByValue: true });
console.log('lokasi =', u.result?.result?.value);

const m = await kirim('Runtime.evaluate', {
  expression: 'JSON.stringify({w:innerWidth,h:innerHeight,dpr:devicePixelRatio})',
  returnByValue: true,
});
console.log('viewport =', m.result?.result?.value);

clearTimeout(batas);
ws.close();
console.log('selesai');
