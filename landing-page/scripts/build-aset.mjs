/* Membuat og-image.png (1200x630) dan icon-192/512.png dari aset SVG yang
   sudah ada, dirender oleh browser nyata lewat CDP lalu ditangkap sebagai PNG.
   Tidak memakai gambar stok: semua bentuk berasal dari wordmark/favicon sendiri. */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import WebSocket from 'ws';

const ASET = 'public/assets';
mkdirSync(ASET, { recursive: true });

const wordmark = readFileSync(`${ASET}/wordmark.svg`, 'utf8').replace(/<!--[\s\S]*?-->/g, '').trim();
const favicon = readFileSync(`${ASET}/favicon.svg`, 'utf8').trim();

const NAVY = '#0A1128';
const BIRU = '#1E90FF';
const AMBER = '#FFBF00';

/* Kartu berbagi: wordmark + satu kalimat definisi. Tanpa angka, supaya tidak
   pernah basi dan tidak perlu diperbarui saat data berubah. */
const ogHtml = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { width: 1200px; height: 630px; background: ${NAVY}; overflow: hidden;
         font-family: system-ui, -apple-system, 'Segoe UI', sans-serif; position: relative; }
  .cahaya { position: absolute; width: 900px; height: 900px; border-radius: 50%;
            background: radial-gradient(circle, rgba(30,144,255,.20) 0%, rgba(30,144,255,0) 62%);
            top: -380px; right: -260px; }
  .cahaya2 { position: absolute; width: 620px; height: 620px; border-radius: 50%;
             background: radial-gradient(circle, rgba(255,191,0,.10) 0%, rgba(255,191,0,0) 65%);
             bottom: -300px; left: -180px; }
  .kisi { position: absolute; inset: 0; opacity: .5;
          background-image: linear-gradient(rgba(255,255,255,.032) 1px, transparent 1px),
                            linear-gradient(90deg, rgba(255,255,255,.032) 1px, transparent 1px);
          background-size: 48px 48px; }
  .isi { position: relative; padding: 84px 88px; height: 100%;
         display: flex; flex-direction: column; justify-content: space-between; }
  /* Wordmark memakai fill="currentColor". Di situs nyata .hl-path tidak diberi
     warna sendiri, jadi di sini pun harus satu warna — kalau tidak, kartu
     berbagi memakai wordmark yang beda dari yang ada di halaman. */
  .merek { color: #FFFFFF; }
  .merek svg { height: 76px; width: auto; display: block; }
  h1 { color: rgba(255,255,255,.92); font-size: 58px; line-height: 1.16; font-weight: 700;
       letter-spacing: -.02em; max-width: 900px; }
  h1 em { font-style: normal; color: ${BIRU}; }
  .baris { display: flex; align-items: center; gap: 26px; }
  .tag { color: rgba(255,255,255,.88); font-size: 25px; font-weight: 500; }
  .titik { width: 7px; height: 7px; border-radius: 50%; background: ${AMBER}; }
  .rel { position: absolute; left: 0; right: 0; bottom: 0; height: 8px;
         background: linear-gradient(90deg, ${BIRU} 0%, #7DC0FF 52%, ${AMBER} 100%); }
</style></head><body>
  <div class="cahaya"></div><div class="cahaya2"></div><div class="kisi"></div>
  <div class="isi">
    <div class="merek">${wordmark}</div>
    <h1>Satu akun untuk <em>transaksi</em>, <em>informasi</em>, dan <em>solusi bisnis</em>.</h1>
    <div class="baris">
      <span class="tag">UnifrasCell</span><span class="titik"></span>
      <span class="tag">UNIFRAS Market</span><span class="titik"></span>
      <span class="tag">UNIFRAS Business</span>
    </div>
  </div>
  <div class="rel"></div>
</body></html>`;

/* Ikon aplikasi: favicon dipakai penuh bidang, tanpa sudut membulat karena
   Android/iOS yang memotong sendiri. */
const ikonHtml = (px) => `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  * { margin:0; padding:0 }
  body { width:${px}px; height:${px}px; background:${NAVY};
         display:flex; align-items:center; justify-content:center; overflow:hidden }
  svg { width:${Math.round(px * 0.82)}px; height:${Math.round(px * 0.82)}px }
  svg rect:first-of-type { display:none }
</style></head><body>${favicon}</body></html>`;

/* ---- jalur CDP ---- */
const daftar = await (await fetch('http://127.0.0.1:9224/json/list')).json();
const target = daftar.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
if (!target) throw new Error('Tidak ada tab Edge di port 9224.');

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

const render = async (html, w, h, berkas) => {
  // deviceScaleFactor 1 wajib: layar ini DPR 1.25, kalau tidak dipaksa
  // hasilnya jadi 1500x788 dan bukan ukuran yang diminta.
  await kirim('Emulation.setDeviceMetricsOverride', {
    width: w, height: h, deviceScaleFactor: 1, mobile: false,
  });
  const url = 'data:text/html;charset=utf-8,' + encodeURIComponent(html);
  await kirim('Page.navigate', { url });
  await new Promise((r) => setTimeout(r, 900));
  const shot = await kirim('Page.captureScreenshot', {
    format: 'png',
    clip: { x: 0, y: 0, width: w, height: h, scale: 1 },
    captureBeyondViewport: true,
  });
  const b64 = shot.result?.data;
  if (!b64) throw new Error(`gagal menangkap ${berkas}: ${JSON.stringify(shot).slice(0, 200)}`);
  const buf = Buffer.from(b64, 'base64');
  writeFileSync(`${ASET}/${berkas}`, buf);
  console.log(`  ${berkas.padEnd(18)} ${w}x${h}  ${(buf.length / 1024).toFixed(1)} KB`);
};

console.log('Merender aset:');
await render(ogHtml, 1200, 630, 'og-image.png');
await render(ikonHtml(192), 192, 192, 'icon-192.png');
await render(ikonHtml(512), 512, 512, 'icon-512.png');
await render(ikonHtml(180), 180, 180, 'apple-touch-icon.png');

await kirim('Emulation.clearDeviceMetricsOverride');
ws.close();
console.log('\nSelesai.');
