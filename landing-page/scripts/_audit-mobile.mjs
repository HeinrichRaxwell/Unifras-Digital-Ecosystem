/* Audit tampilan mobile pada lebar nyata.
   Yang diukur: luapan mendatar, ukuran sasaran sentuh (<44px = sulit),
   teks terlalu kecil, dan elemen yang keluar dari layar. */
import http from 'node:http';
import { setTimeout as sleep } from 'node:timers/promises';
import { WebSocket } from 'ws';

const PORT = process.argv[2] || '9224';
const LEBAR = [
  [360, 800, 'Android kecil'],
  [390, 844, 'iPhone 14'],
  [414, 896, 'iPhone Plus'],
  [768, 1024, 'iPad tegak'],
  [1024, 768, 'iPad lanskap'],
];
const HALAMAN = ['/', '/login', '/register', '/about', '/contact'];

const list = await new Promise((res, rej) => {
  http.get(`http://127.0.0.1:${PORT}/json/list`, (r) => {
    let d = '';
    r.on('data', (c) => (d += c));
    r.on('end', () => res(JSON.parse(d)));
  }).on('error', rej);
});

const tab = list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
if (!tab) throw new Error('Tab tidak ada.');

const ws = new WebSocket(tab.webSocketDebuggerUrl, { perMessageDeflate: false });
await new Promise((r) => ws.once('open', r));
let id = 0;
const tunggu = new Map();
ws.on('message', (m) => {
  const p = JSON.parse(m);
  if (p.id && tunggu.has(p.id)) {
    tunggu.get(p.id)(p);
    tunggu.delete(p.id);
  }
});
const kirim = (method, params = {}) =>
  new Promise((res) => {
    const n = ++id;
    tunggu.set(n, res);
    ws.send(JSON.stringify({ id: n, method, params }));
  });

const evalJs = async (expr) => {
  const r = await kirim('Runtime.evaluate', {
    expression: expr,
    returnByValue: true,
    awaitPromise: true,
  });
  if (r.result?.exceptionDetails) return { _err: r.result.exceptionDetails.text };
  return r.result?.result?.value;
};

const UKUR = `(() => {
  const de = document.documentElement;
  const luapan = de.scrollWidth - de.clientWidth;

  const pelaku = [];
  if (luapan > 1) {
    for (const el of document.querySelectorAll('body *')) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const cs = getComputedStyle(el);
      if (cs.position === 'fixed') continue;
      if (r.right > de.clientWidth + 1 || r.left < -1) {
        pelaku.push({
          tag: el.tagName.toLowerCase(),
          cls: (el.className || '').toString().slice(0, 55),
          kiri: Math.round(r.left),
          kanan: Math.round(r.right),
          lebar: Math.round(r.width),
        });
      }
      if (pelaku.length >= 6) break;
    }
  }

  const sentuhKecil = [];
  for (const el of document.querySelectorAll('a, button, input, select, [role="button"]')) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden') continue;
    // Skip-link sengaja 1x1 dan hanya muncul saat difokus; bukan sasaran sentuh.
    if (el.classList.contains('sr-only') || cs.clipPath === 'inset(50%)') continue;
    // WCAG 2.5.8 AA: minimum 24x24 CSS px. 44px adalah anjuran (bukan syarat AA).
    const gagalAA = r.height < 24 || r.width < 24;
    if (gagalAA || r.height < 40 || r.width < 40) {
      sentuhKecil.push({
        tag: el.tagName.toLowerCase(),
        teks: (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 26),
        w: Math.round(r.width),
        h: Math.round(r.height),
        aa: gagalAA,
      });
    }
    if (sentuhKecil.length >= 8) break;
  }

  const kecil = [];
  for (const el of document.querySelectorAll('p, span, li, a, div, td')) {
    if (!el.firstChild || el.firstChild.nodeType !== 3) continue;
    const t = el.textContent.trim();
    if (t.length < 8) continue;
    // Elemen yang tidak dirender tidak bisa dibaca siapa pun, jadi bukan temuan.
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.display === 'none' || cs.opacity === '0') continue;
    const fs = parseFloat(cs.fontSize);
    if (fs && fs < 12) kecil.push({ fs: fs.toFixed(1), teks: t.slice(0, 30) });
    if (kecil.length >= 5) break;
  }

  return {
    lebarLayar: de.clientWidth,
    luapan,
    pelaku,
    sentuhKecil,
    sentuhKecilTotal: sentuhKecil.length,
    kecil,
  };
})()`;

await kirim('Runtime.enable');
await kirim('Page.enable');
await kirim('Emulation.setEmulationEnabledForTesting', {}).catch(() => {});

let masalah = 0;

for (const [w, h, nama] of LEBAR) {
  await kirim('Emulation.setDeviceMetricsOverride', {
    width: w,
    height: h,
    deviceScaleFactor: 0,
    mobile: true,
  });
  /* Tanpa ini, tablet diemulasikan sebagai desktop sehingga aturan
     pointer:coarse tidak pernah aktif dan hasil ukur menyesatkan. */
  await kirim('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });

  console.log(`\n${'='.repeat(58)}\n${nama} — ${w}x${h}\n${'='.repeat(58)}`);

  for (const hal of HALAMAN) {
    await kirim('Page.navigate', { url: `http://localhost:3001${hal}` });
    await sleep(1400);
    const d = await evalJs(UKUR);

    if (!d || d._err) {
      console.log(`  ${hal.padEnd(10)} GALAT: ${d?._err || 'kosong'}`);
      masalah++;
      continue;
    }

    const gagalAA = d.sentuhKecil.filter((s) => s.aa);
    const tanda = [];
    if (d.luapan > 1) tanda.push(`LUAPAN ${d.luapan}px`);
    if (gagalAA.length) tanda.push(`${gagalAA.length} GAGAL WCAG AA (<24px)`);
    if (d.kecil.length) tanda.push(`${d.kecil.length} teks <12px`);

    const anjuran = d.sentuhKecil.length - gagalAA.length;

    if (!tanda.length) {
      const catatan = anjuran ? ` — ${anjuran} sasaran 24-40px (anjuran, bukan syarat AA)` : '';
      console.log(`  ${hal.padEnd(10)} bersih (layar ${d.lebarLayar}px)${catatan}`);
      continue;
    }

    masalah++;
    console.log(`  ${hal.padEnd(10)} ${tanda.join(' | ')}`);
    d.pelaku.forEach((p) =>
      console.log(`      luapan: <${p.tag}> w=${p.lebar} kanan=${p.kanan} .${p.cls}`),
    );
    gagalAA.slice(0, 4).forEach((s) =>
      console.log(`      AA: <${s.tag}> ${s.w}x${s.h} "${s.teks}"`),
    );
    d.kecil.slice(0, 3).forEach((k) => console.log(`      teks ${k.fs}px "${k.teks}"`));
  }
}

await kirim('Emulation.clearDeviceMetricsOverride');
console.log(`\n${masalah ? `TOTAL kombinasi bermasalah: ${masalah}` : 'Semua kombinasi bersih'}`);
ws.close();
process.exit(0);
