/* Menyimpan isi kanvas globe apa adanya lewat toDataURL.

   Page.captureScreenshot tidak bisa dipakai di mesin ini: jendela Edge yang
   dijalankan agen berada di latar dan Windows tidak merendernya, jadi
   compositor mengembalikan bingkai kosong walaupun WebGL menggambar. Membaca
   kanvas langsung memakai jalur readPixels, yang tidak bergantung compositor. */
import { WebSocket } from 'ws';
import { writeFileSync } from 'node:fs';

const daftar = await (await fetch('http://127.0.0.1:9224/json/list')).json();
const tab = daftar.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
const ws = new WebSocket(tab.webSocketDebuggerUrl, { perMessageDeflate: false });
await new Promise((r) => ws.once('open', r));

let id = 0;
const tunggu = new Map();
ws.on('message', (d) => {
  const m = JSON.parse(d);
  if (m.id && tunggu.has(m.id)) {
    tunggu.get(m.id)(m);
    tunggu.delete(m.id);
  }
});
const kirim = (method, params = {}) =>
  new Promise((res) => {
    const n = ++id;
    tunggu.set(n, res);
    ws.send(JSON.stringify({ id: n, method, params }));
  });
const ev = async (e) => {
  const r = await kirim('Runtime.evaluate', {
    expression: e,
    returnByValue: true,
    awaitPromise: true,
  });
  if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.text);
  return r.result?.result?.value;
};

await kirim('Runtime.enable');
await kirim('Page.enable');
await kirim('Page.navigate', { url: 'http://localhost:3001/' });
await new Promise((r) => setTimeout(r, 1200));
await ev(`document.getElementById('globe-wrap').scrollIntoView({block:'center'})`);

for (let i = 0; i < 40; i++) {
  await new Promise((r) => setTimeout(r, 500));
  if ((await ev(`window.__globe.tahap`)) === 'jalan') break;
}
await new Promise((r) => setTimeout(r, 800));

/* Kanvas diletakkan di atas latar navy supaya kontrasnya sama seperti di
   halaman; kanvas sendiri transparan (alpha: true). */
const data = await ev(`new Promise((res) => requestAnimationFrame(() => {
  const c = document.getElementById('globe-canvas');
  const rata = document.createElement('canvas');
  rata.width = c.width;
  rata.height = c.height;
  const x = rata.getContext('2d');
  x.fillStyle = '#0A1128';
  x.fillRect(0, 0, rata.width, rata.height);
  x.drawImage(c, 0, 0);
  res(rata.toDataURL('image/png'));
}))`);

const tujuan = 'D:/VsCode/Unifras-Project/landing-page/tmp-globe.png';
writeFileSync(tujuan, Buffer.from(data.split(',')[1], 'base64'));
const info = await ev(`JSON.stringify(window.__globe)`);
console.log(`tersimpan: ${tujuan}`);
console.log('pelacak:', info);
ws.close();
