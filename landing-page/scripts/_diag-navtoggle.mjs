/* Kenapa #nav-toggle terukur 26px padahal kelasnya w-10 (40px)? */
import WebSocket from 'ws';

const daftar = await (await fetch('http://127.0.0.1:9224/json/list')).json();
const target = daftar.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
const ws = new WebSocket(target.webSocketDebuggerUrl);
let id = 0;
const tunggu = new Map();
ws.on('message', (m) => {
  const d = JSON.parse(m);
  if (d.id && tunggu.has(d.id)) tunggu.get(d.id)(d);
});
const kirim = (method, params = {}) =>
  new Promise((res) => {
    const i = ++id;
    tunggu.set(i, res);
    ws.send(JSON.stringify({ id: i, method, params }));
  });
await new Promise((r) => ws.on('open', r));

await kirim('Page.enable');
await kirim('Emulation.setDeviceMetricsOverride', {
  width: 390, height: 844, deviceScaleFactor: 0, mobile: true,
});
await kirim('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
await kirim('Page.navigate', { url: 'http://127.0.0.1:3001/' });
await new Promise((r) => setTimeout(r, 2500));

const expr = `(() => {
  const b = document.getElementById('nav-toggle');
  if (!b) return 'nav-toggle tidak ada';
  const cs = getComputedStyle(b);
  const r = b.getBoundingClientRect();
  const ikon = b.querySelector('.material-symbols-outlined');
  const ci = ikon ? getComputedStyle(ikon) : null;
  return JSON.stringify({
    kotak: [Math.round(r.width), Math.round(r.height)],
    width: cs.width, minWidth: cs.minWidth, maxWidth: cs.maxWidth,
    display: cs.display, padding: cs.padding, boxSizing: cs.boxSizing,
    kelas: b.className,
    ikon: ci ? { width: ci.width, maxWidth: ci.maxWidth, fontSize: ci.fontSize, teks: ikon.textContent.trim() } : null,
    fontsReady: document.documentElement.className,
  }, null, 1);
})()`;
const r = await kirim('Runtime.evaluate', { expression: expr, returnByValue: true });
console.log(r.result?.result?.value || JSON.stringify(r.result));
ws.close();
