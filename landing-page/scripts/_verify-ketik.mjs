/* Verifikasi akhir di browser sungguhan: mengetik ke form, memicu validasi,
   dan mencatat setiap pelanggaran CSP atau kesalahan konsol. */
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
if (!tab) {
  console.error('Tidak ada tab CDP.');
  process.exit(1);
}

const ws = new WebSocket(tab.webSocketDebuggerUrl, { perMessageDeflate: false });
await new Promise((r) => ws.once('open', r));
let id = 0;
const menunggu = new Map();
const konsol = [];

ws.on('message', (m) => {
  const p = JSON.parse(m);
  if (p.id && menunggu.has(p.id)) {
    menunggu.get(p.id)(p);
    menunggu.delete(p.id);
    return;
  }
  if (p.method === 'Log.entryAdded') {
    const e = p.params.entry;
    if (e.level === 'error' || /Content Security Policy/i.test(e.text)) {
      konsol.push(`[${e.level}] ${e.text.slice(0, 150)}`);
    }
  }
  if (p.method === 'Runtime.exceptionThrown') {
    konsol.push(`[exception] ${p.params.exceptionDetails.text}`);
  }
});

/* Batas waktu per perintah. Tanpa ini, satu perintah yang tak dijawab
   (mis. evaluate yang konteksnya hancur karena navigasi) menggantung
   seluruh skrip tanpa petunjuk apa pun. */
const kirim = (method, params = {}, batas = 8000) =>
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

const evaluasi = async (expr) => {
  const r = await kirim('Runtime.evaluate', {
    expression: expr,
    returnByValue: true,
    awaitPromise: true,
  });
  if (r.MACET) {
    console.log('  MACET pada Runtime.evaluate:', expr.slice(0, 70).replace(/\s+/g, ' '));
    return null;
  }
  return r.result?.result?.value;
};

await kirim('Runtime.enable');
await kirim('Log.enable');
await kirim('Page.enable');

const hasil = [];
const catat = (ok, label, ket = '') => {
  const baris = `  ${ok ? 'LULUS' : 'GAGAL'}  ${label}${ket ? ' — ' + ket : ''}`;
  hasil.push(baris);
  // dicetak langsung supaya kalau macet, terlihat pemeriksaan terakhir yang lewat
  console.log(baris);
};

/* ---- Halaman daftar: mengetik sungguhan lewat CDP ---- */
await kirim('Page.navigate', { url: 'http://localhost:3001/register' });
await sleep(1600);

const medan = await evaluasi(`(() => {
  const f = document.querySelector('#auth-form');
  if (!f) return null;
  return {
    mode: f.dataset.authMode,
    field: [...f.querySelectorAll('input')].map(i => ({
      name: i.name, type: i.type, ro: i.readOnly, dis: i.disabled,
    })),
  };
})()`);

catat(!!medan, 'form daftar ditemukan', medan ? `mode=${medan.mode}` : 'tidak ada');
if (medan) {
  const wajib = ['name', 'email', 'phone_number', 'password'];
  const ada = medan.field.map((f) => f.name);
  catat(
    wajib.every((w) => ada.includes(w)),
    'field sesuai kontrak API',
    ada.filter(Boolean).join(', '),
  );
  catat(
    medan.field.every((f) => !f.ro && !f.dis),
    'semua field bisa diketik',
    medan.field.filter((f) => f.ro || f.dis).length + ' terkunci',
  );
}

/* Mengetik sandi lemah lalu memeriksa meter dan pesan.
   Input.insertText dipakai karena dispatchKeyEvent tanpa keyCode tidak
   menghasilkan teks di field. */
await evaluasi(`document.querySelector('#password').focus()`);
await kirim('Input.insertText', { text: 'abc' });
await sleep(500);

const lemah = await evaluasi(`(() => {
  const i = document.querySelector('#password');
  const m = document.querySelector('#pwd-meter');
  const b = document.querySelector('#pwd-meter-bar');
  const t = document.querySelector('#pwd-meter-label');
  return {
    nilai: i.value,
    lebar: b ? b.style.width : null,
    tingkat: m ? m.dataset.level : null,
    teks: t ? t.textContent.trim() : null,
  };
})()`);

catat(lemah.nilai === 'abc', 'ketikan masuk ke field', `nilai="${lemah.nilai}"`);
catat(
  !!lemah.teks && lemah.tingkat !== 'kosong',
  'meter kekuatan bereaksi',
  `${lemah.tingkat}/${lemah.teks} lebar ${lemah.lebar}`,
);

/* Sandi kuat: harus naik ke kategori tertinggi. */
await evaluasi(`(() => {
  const i = document.querySelector('#password');
  i.value = 'Rahasia#2026aman';
  i.dispatchEvent(new Event('input', { bubbles: true }));
})()`);
await sleep(400);
const kuat = await evaluasi(`(() => {
  const m = document.querySelector('#pwd-meter');
  const t = document.querySelector('#pwd-meter-label');
  return { tingkat: m?.dataset.level, teks: t?.textContent.trim() };
})()`);
catat(
  kuat.tingkat === 'kuat' && kuat.tingkat !== lemah.tingkat,
  'sandi kuat dinilai beda',
  `${lemah.tingkat} -> ${kuat.tingkat}`,
);

/* Submit dengan sandi lemah harus ditolak di sisi klien.
   Diisi, dikirim, lalu dibaca sebagai tiga perintah terpisah: menunggu di
   dalam satu evaluate async membuat CDP tak menjawab sampai batas waktu. */
await evaluasi(`(() => {
  const f = document.querySelector('#auth-form');
  f.querySelector('#name').value = 'Uji Ketik';
  f.querySelector('#email').value = 'ketik@unifras.test';
  f.querySelector('#phone_number').value = '081234567890';
  f.querySelector('#password').value = 'abc';
  const k = f.querySelector('#password2');
  if (k) k.value = 'abc';
  const s = f.querySelector('[name=terms]');
  if (s) s.checked = true;
  return 'terisi';
})()`);

await evaluasi(`document.querySelector('#auth-form').requestSubmit(), 'dikirim'`);
await sleep(900);

const tolakan = await evaluasi(`(() => {
  const n = document.querySelector('#auth-notice');
  return {
    pesan: n && !n.hidden ? n.textContent.trim().slice(0, 90) : null,
    url: location.pathname,
  };
})()`);
catat(
  !!tolakan?.pesan && /8|simbol/i.test(tolakan.pesan),
  'sandi lemah ditolak sebelum kirim',
  tolakan?.pesan || 'tanpa pesan',
);

/* ---- Halaman masuk ---- */
await kirim('Page.navigate', { url: 'http://localhost:3001/login' });
await sleep(1500);

const masuk = await evaluasi(`(() => {
  const f = document.querySelector('#auth-form');
  const i = f?.querySelector('#email');
  if (i) { i.focus(); i.value = 'coba@unifras.test'; i.dispatchEvent(new Event('input', {bubbles:true})); }
  const p = f?.querySelector('#password');
  const t = f?.querySelector('[data-toggle-pwd]');
  const sebelum = p?.type;
  t?.click();
  const sesudah = p?.type;
  t?.click();
  return { mode: f?.dataset.authMode, email: i?.value, sebelum, sesudah, kembali: p?.type };
})()`);

catat(masuk.mode === 'login', 'form masuk mode benar', masuk.mode);
catat(masuk.email === 'coba@unifras.test', 'email bisa diketik', masuk.email);
catat(
  masuk.sebelum === 'password' && masuk.sesudah === 'text' && masuk.kembali === 'password',
  'toggle lihat sandi',
  `${masuk.sebelum} -> ${masuk.sesudah} -> ${masuk.kembali}`,
);

/* ---- Kesalahan konsol / CSP di tiga halaman ---- */
for (const p of ['/', '/about', '/contact']) {
  await kirim('Page.navigate', { url: 'http://localhost:3001' + p });
  await sleep(1300);
}

const csp = konsol.filter((k) => /Content Security Policy/i.test(k));
catat(csp.length === 0, 'tidak ada pelanggaran CSP', csp.length + ' temuan');
catat(konsol.length === 0, 'konsol bersih', konsol.length + ' pesan');

console.log('\n' + hasil.join('\n'));
if (konsol.length) {
  console.log('\nPesan konsol:');
  konsol.slice(0, 8).forEach((k) => console.log('  ' + k));
}
const gagal = hasil.filter((h) => h.includes('GAGAL')).length;
console.log(`\n${gagal === 0 ? 'Semua pemeriksaan LULUS' : gagal + ' pemeriksaan GAGAL'}`);

ws.close();
process.exit(0);
