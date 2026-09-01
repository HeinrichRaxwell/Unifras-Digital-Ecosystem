/* Verifikasi panel data pasar di peramban nyata: apakah kalender, berita, dan
   status sumber map benar-benar terisi di DOM (bukan cuma API-nya hijau).
   Memakai Edge CDP yang sudah berjalan di :9224 — dibaca lewat DOM, bukan
   screenshot, karena jendela latar tidak dirender Windows. */
import WebSocket from 'ws';

const CDP = 'http://127.0.0.1:9224';

const daftarTarget = async () => (await fetch(`${CDP}/json/list`)).json();

function sesi(ws) {
  let id = 0;
  const tunggu = new Map();
  ws.on('message', (m) => {
    const p = JSON.parse(m);
    if (p.id && tunggu.has(p.id)) {
      const { ok, gagal } = tunggu.get(p.id);
      tunggu.delete(p.id);
      p.error ? gagal(new Error(p.error.message)) : ok(p.result);
    }
  });
  return (metode, params = {}) =>
    new Promise((ok, gagal) => {
      id += 1;
      tunggu.set(id, { ok, gagal });
      ws.send(JSON.stringify({ id, method: metode, params }));
    });
}

const target = (await daftarTarget()).find((t) => t.type === 'page' && t.url.includes('localhost:3001'));
if (!target) {
  console.error('tab localhost:3001 tidak ditemukan di CDP; buka dulu halamannya');
  process.exit(1);
}

const ws = new WebSocket(target.webSocketDebuggerUrl, { perMessageDeflate: false });
await new Promise((r) => ws.once('open', r));
const kirim = sesi(ws);

const galat = [];
await kirim('Runtime.enable');
await kirim('Log.enable');
ws.on('message', (m) => {
  const p = JSON.parse(m);
  if (p.method === 'Runtime.consoleAPICalled' && p.params.type === 'error') {
    galat.push(p.params.args.map((a) => a.value || a.description).join(' '));
  }
  if (p.method === 'Log.entryAdded' && p.params.entry.level === 'error') {
    galat.push(p.params.entry.text);
  }
});

await kirim('Page.enable');
await kirim('Page.navigate', { url: 'http://localhost:3001/' });
await new Promise((r) => setTimeout(r, 9000));

const evaluasi = async (ekspresi) => {
  const r = await kirim('Runtime.evaluate', { expression: ekspresi, returnByValue: true, awaitPromise: true });
  return r.result.value;
};

const laporan = await evaluasi(`(() => {
  const t = (id) => {
    const el = document.getElementById(id);
    return el ? el.textContent.trim().replace(/\\s+/g, ' ') : null;
  };
  const n = (sel) => document.querySelectorAll(sel).length;
  return {
    calBadge: t('cal-badge'),
    calNote: t('cal-note'),
    calIndikator: n('#cal-indikator > div'),
    calRilis: n('#cal-rilis > li'),
    newsBadge: t('news-badge'),
    newsNote: t('news-note'),
    newsItem: n('#news-list > li'),
    wmBadge: t('wm-badge'),
    wmNote: t('wm-note'),
    wmTotal: t('wm-total'),
    wmHealthy: t('wm-healthy'),
    wmList: n('#wm-list > li'),
    mkIhsg: t('market-ihsg-price') || t('market-time'),
    globe: (() => {
      const c = document.querySelector('#globe-canvas, canvas');
      if (!c) return 'tidak ada kanvas';
      return c.width + 'x' + c.height;
    })(),
  };
})()`);

console.log('=== PANEL DATA (dibaca dari DOM) ===');
for (const [k, v] of Object.entries(laporan)) {
  console.log(`${k.padEnd(14)} ${v === null ? '(tidak ada elemen)' : v}`);
}

console.log('\n=== GALAT KONSOL ===');
console.log(galat.length ? galat.slice(0, 10).join('\n') : '(bersih)');

ws.close();
process.exit(0);
