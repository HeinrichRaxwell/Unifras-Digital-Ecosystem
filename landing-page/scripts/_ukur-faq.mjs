/* Mengukur rentang gulir yang tersedia untuk kolom FAQ yang menempel.
   Sticky hanya bisa menempel selama wadahnya masih di viewport, jadi kalau
   kolom kanan tidak jauh lebih tinggi dari kolom kiri, tidak ada yang terasa. */
import WebSocket from 'ws';

const CDP = 'http://127.0.0.1:9224';
const tidur = (ms) => new Promise((r) => setTimeout(r, ms));

const list = await (await fetch(`${CDP}/json/list`)).json();
const p = list.find((t) => t.type === 'page' && t.url.startsWith('http'));
const ws = new WebSocket(p.webSocketDebuggerUrl);
await new Promise((r) => ws.on('open', r));

let id = 0;
const kirim = (method, params = {}) =>
  new Promise((res, rej) => {
    const pesanId = ++id;
    const jam = setTimeout(() => rej(new Error(`batas waktu ${method}`)), 8000);
    const dengar = (raw) => {
      const m = JSON.parse(raw);
      if (m.id !== pesanId) return;
      clearTimeout(jam);
      ws.off('message', dengar);
      m.error ? rej(new Error(m.error.message)) : res(m.result);
    };
    ws.on('message', dengar);
    ws.send(JSON.stringify({ id: pesanId, method, params }));
  });

const nilai = async (expr) =>
  (await kirim('Runtime.evaluate', { expression: expr, returnByValue: true })).result.value;

await kirim('Runtime.enable');
await kirim('Page.enable');
await kirim('Page.navigate', { url: 'http://localhost:3001/' });
await tidur(1600);

const hasil = await nilai(`(() => {
  const grid = document.querySelector('#faq > div');
  const kiri = grid.children[0];
  const kanan = grid.children[1];
  const cs = getComputedStyle(kiri);
  const csGrid = getComputedStyle(grid);
  const csSec = getComputedStyle(document.querySelector('#faq'));
  return {
    tinggiGrid: Math.round(grid.getBoundingClientRect().height),
    tinggiKiri: Math.round(kiri.getBoundingClientRect().height),
    tinggiKanan: Math.round(kanan.getBoundingClientRect().height),
    viewport: innerHeight,
    posisiKiri: cs.position,
    topKiri: cs.top,
    alignSelfKiri: cs.alignSelf,
    transformKiri: cs.transform,
    opacityKiri: cs.opacity,
    classKiri: kiri.className,
    displayGrid: csGrid.display,
    alignItemsGrid: csGrid.alignItems,
    overflowSection: csSec.overflow,
    rentangTempelTeori: Math.round(grid.getBoundingClientRect().height - kiri.getBoundingClientRect().height),
  };
})()`);

console.log(JSON.stringify(hasil, null, 2));
ws.close();
