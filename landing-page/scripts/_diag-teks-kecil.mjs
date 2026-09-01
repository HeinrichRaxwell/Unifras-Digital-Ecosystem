/* Cari elemen mana yang berukuran 11px di halaman utama pada 360px. */
import http from 'node:http';
import { setTimeout as sleep } from 'node:timers/promises';
import { WebSocket } from 'ws';

const list = await new Promise((res, rej) => {
  http.get('http://127.0.0.1:9224/json/list', (r) => {
    let d = '';
    r.on('data', (c) => (d += c));
    r.on('end', () => res(JSON.parse(d)));
  }).on('error', rej);
});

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
const kirim = (method, params = {}) =>
  new Promise((res) => {
    const n = ++id;
    menunggu.set(n, res);
    ws.send(JSON.stringify({ id: n, method, params }));
  });

await kirim('Runtime.enable');
await kirim('Page.enable');
await kirim('Emulation.setDeviceMetricsOverride', {
  width: 360,
  height: 800,
  deviceScaleFactor: 0,
  mobile: true,
});
await kirim('Page.navigate', { url: 'http://localhost:3001/' });
await sleep(1800);

const r = await kirim('Runtime.evaluate', {
  expression: `(() => {
    const out = [];
    for (const el of document.querySelectorAll('*')) {
      if (!el.firstChild || el.firstChild.nodeType !== 3) continue;
      const t = el.textContent.trim();
      if (t.length < 5) continue;
      const cs = getComputedStyle(el);
      const fs = parseFloat(cs.fontSize);
      if (fs && fs < 12) {
        out.push({
          tag: el.tagName.toLowerCase(),
          cls: (el.className || '').toString().slice(0, 60),
          fs: fs.toFixed(1),
          tampil: cs.display,
          terlihat: el.getBoundingClientRect().height > 0,
          teks: t.slice(0, 34),
        });
      }
      if (out.length >= 12) break;
    }
    return out;
  })()`,
  returnByValue: true,
});

const data = r.result?.result?.value || [];
console.log(`Ditemukan ${data.length} elemen <12px pada 360px:\n`);
data.forEach((d) =>
  console.log(
    `  ${d.fs}px  <${d.tag}> display=${d.tampil} terlihat=${d.terlihat}\n     .${d.cls}\n     "${d.teks}"`,
  ),
);

await kirim('Emulation.clearDeviceMetricsOverride');
ws.close();
process.exit(0);
