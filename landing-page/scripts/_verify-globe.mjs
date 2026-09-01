/* Membuktikan globe three.js benar-benar tergambar, bukan hanya ada di DOM.

   Empat hal yang diuji:
   1. Kanvas punya konteks WebGL dan ukuran nyata (bukan 0x0).
   2. Piksel di kanvas benar-benar berubah antar dua bingkai (bola berputar).
   3. Titik daratan dan garis pantai berhasil dibuat (bukan bola kosong).
   4. Tidak ada pesan konsol sama sekali, termasuk pelanggaran CSP. */
import { WebSocket } from 'ws';

const daftar = await (await fetch('http://127.0.0.1:9224/json/list')).json();
const tab = daftar.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
if (!tab) {
  console.error('GAGAL: tidak ada tab yang bisa dikendalikan di :9224');
  process.exit(1);
}

const ws = new WebSocket(tab.webSocketDebuggerUrl, { perMessageDeflate: false });
await new Promise((r) => ws.once('open', r));

let id = 0;
const tunggu = new Map();
const pesanKonsol = [];

ws.on('message', (data) => {
  const m = JSON.parse(data);
  if (m.id && tunggu.has(m.id)) {
    tunggu.get(m.id)(m);
    tunggu.delete(m.id);
  }
  if (m.method === 'Runtime.consoleAPICalled') {
    pesanKonsol.push(
      `${m.params.type}: ` + m.params.args.map((a) => a.value ?? a.description ?? '?').join(' ')
    );
  }
  if (m.method === 'Log.entryAdded') {
    pesanKonsol.push(`${m.params.entry.level}: ${m.params.entry.text}`);
  }
});

const kirim = (method, params = {}) =>
  new Promise((res) => {
    const n = ++id;
    tunggu.set(n, res);
    ws.send(JSON.stringify({ id: n, method, params }));
  });

const ev = async (expr) => {
  const r = await kirim('Runtime.evaluate', {
    expression: expr,
    returnByValue: true,
    awaitPromise: true,
  });
  if (r.result?.exceptionDetails) {
    throw new Error(r.result.exceptionDetails.text + ' ' + (r.result.exceptionDetails.exception?.description || ''));
  }
  return r.result?.result?.value;
};

await kirim('Runtime.enable');
await kirim('Log.enable');
await kirim('Page.enable');

await kirim('Page.navigate', { url: 'http://localhost:3001/' });
await new Promise((r) => setTimeout(r, 1200));
/* Globe hanya menyala saat bagiannya terlihat, jadi digulir ke sana dulu. */
await ev(`document.getElementById('globe-wrap').scrollIntoView({block:'center'})`);

/* Titik daratan butuh unduh land.json + rasterisasi; diberi waktu sampai
   tahapnya berpindah ke 'jalan', maksimal 20 detik. */
let tahap = null;
for (let i = 0; i < 40; i++) {
  await new Promise((r) => setTimeout(r, 500));
  tahap = await ev(`window.__globe && window.__globe.tahap`);
  if (tahap === 'jalan' || String(tahap || '').includes('gagal')) break;
}

const lacak = await ev(`JSON.stringify(window.__globe)`);
console.log('pelacak:', lacak);

const kotak = await ev(`(() => {
  const c = document.getElementById('globe-canvas');
  const k = c.getBoundingClientRect();
  return { lebar: Math.round(k.width), tinggi: Math.round(k.height),
           bufW: c.width, bufH: c.height,
           webgl: !!(c.getContext('webgl2') || c.getContext('webgl')),
           kelas: c.className };
})()`);
console.log('kanvas:', JSON.stringify(kotak));

/* Sidik piksel: kanvas WebGL dibaca lewat toDataURL, dibandingkan antar waktu.
   preserveDrawingBuffer tidak dinyalakan, jadi pembacaan dilakukan tepat
   setelah bingkai digambar lewat requestAnimationFrame.

   Jendela Edge di latar tidak selalu menjalankan rAF (Windows menghentikan
   compositor tab yang tak terlihat), jadi promise-nya dibatasi waktu. Kalau rAF
   tidak pernah menyala, pembacaan tetap dilakukan supaya skrip tidak menggantung
   400 detik seperti sebelumnya. */
const sidik = () =>
  ev(`new Promise((res) => {
    const baca = (rafHidup) => {
      const c = document.getElementById('globe-canvas');
      const d = c.toDataURL('image/png');
      let h = 0;
      for (let i = 0; i < d.length; i++) h = (h * 31 + d.charCodeAt(i)) | 0;
      res({ sidik: h, panjang: d.length, bingkai: window.__globe.bingkai, rafHidup });
    };
    let sudah = false;
    const jam = setTimeout(() => { if (!sudah) { sudah = true; baca(false); } }, 1500);
    requestAnimationFrame(() => {
      if (sudah) return;
      sudah = true;
      clearTimeout(jam);
      baca(true);
    });
  })`);

const a = await sidik();
await new Promise((r) => setTimeout(r, 1200));
const b = await sidik();

console.log('t0:', JSON.stringify(a));
console.log('t1:', JSON.stringify(b));

const masalah = [];
if (!kotak.webgl) masalah.push('konteks WebGL tidak ada');
if (kotak.lebar < 100 || kotak.tinggi < 100) masalah.push(`ukuran kanvas terlalu kecil: ${kotak.lebar}x${kotak.tinggi}`);
if (kotak.lebar !== kotak.tinggi) masalah.push(`kanvas tidak persegi: ${kotak.lebar}x${kotak.tinggi}`);
if (!kotak.kelas.includes('is-ready')) masalah.push('kelas is-ready belum dipasang, globe masih transparan');
if (tahap !== 'jalan') masalah.push(`tahap berhenti di "${tahap}"`);
if (b.bingkai <= a.bingkai) masalah.push(`bingkai tidak bertambah: ${a.bingkai} -> ${b.bingkai}`);
if (a.sidik === b.sidik) masalah.push('piksel tidak berubah antar bingkai (bola tidak berputar)');

const lacakObj = JSON.parse(lacak);
if (!lacakObj.titik) masalah.push('titik daratan 0');
if (!lacakObj.cincin) masalah.push('garis pantai 0 cincin');
if (pesanKonsol.length) masalah.push(`konsol: ${pesanKonsol.length} pesan -> ${pesanKonsol.slice(0, 6).join(' | ')}`);

if (masalah.length) {
  console.error('\nGAGAL:\n- ' + masalah.join('\n- '));
  ws.close();
  process.exit(1);
}

console.log(
  `\nGLOBE JALAN: ${kotak.lebar}x${kotak.tinggi}, ${lacakObj.titik} titik daratan, ` +
    `${lacakObj.cincin} cincin garis pantai, piksel berubah, konsol bersih.`
);
ws.close();
/* 'ws' menahan event loop; tanpa exit eksplisit proses menggantung. */
process.exit(0);
