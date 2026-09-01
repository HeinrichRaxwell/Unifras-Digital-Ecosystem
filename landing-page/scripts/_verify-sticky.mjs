/* Menguji apakah elemen sticky benar-benar menempel saat halaman digulir.
   `position: sticky` gagal senyap kalau ada leluhur dengan overflow selain
   visible, jadi yang diukur adalah posisi nyata di layar, bukan nilai CSS. */
import WebSocket from 'ws';

const CDP = 'http://127.0.0.1:9224';
const tidur = (ms) => new Promise((r) => setTimeout(r, ms));

const tab = async () => {
  const list = await (await fetch(`${CDP}/json/list`)).json();
  const p = list.find((t) => t.type === 'page' && t.url.startsWith('http'));
  if (!p) throw new Error('tidak ada tab halaman di CDP');
  return p.webSocketDebuggerUrl;
};

let id = 0;
const buka = (url) =>
  new Promise((res, rej) => {
    const ws = new WebSocket(url);
    ws.on('open', () => res(ws));
    ws.on('error', rej);
  });

function kirim(ws, method, params = {}, batas = 8000) {
  return new Promise((res, rej) => {
    const pesanId = ++id;
    const jam = setTimeout(() => rej(new Error(`batas waktu: ${method}`)), batas);
    const dengar = (raw) => {
      const m = JSON.parse(raw);
      if (m.id !== pesanId) return;
      clearTimeout(jam);
      ws.off('message', dengar);
      m.error ? rej(new Error(`${method}: ${m.error.message}`)) : res(m.result);
    };
    ws.on('message', dengar);
    ws.send(JSON.stringify({ id: pesanId, method, params }));
  });
}

const nilai = async (ws, expr) => {
  const r = await kirim(ws, 'Runtime.evaluate', { expression: expr, returnByValue: true });
  return r.result.value;
};

/* Kandidat leluhur yang bisa mematikan sticky. */
const CEK_LELUHUR = `(() => {
  const out = [];
  const el = document.querySelector(SEL);
  if (!el) return { ada: false };
  let p = el.parentElement;
  while (p && p !== document.documentElement) {
    const cs = getComputedStyle(p);
    const buruk = ['overflow','overflowX','overflowY']
      .filter((k) => !['visible','clip'].includes(cs[k]))
      .map((k) => k + '=' + cs[k]);
    if (cs.transform !== 'none') buruk.push('transform=' + cs.transform.slice(0,20));
    if (cs.contain !== 'none') buruk.push('contain=' + cs.contain);
    if (buruk.length) out.push({ tag: p.tagName.toLowerCase(), cls: (p.className||'').toString().slice(0,60), buruk });
    p = p.parentElement;
  }
  const cs = getComputedStyle(el);
  return { ada: true, position: cs.position, top: cs.top, leluhur: out };
})()`;

const KASUS = [
  ['/syarat-ketentuan', 'aside', 'daftar isi legal', null],
  ['/kebijakan-privasi', 'aside', 'daftar isi legal', null],
  ['/kebijakan-refund', 'aside', 'daftar isi legal', null],
  ['/contact', 'aside', 'daftar isi legal', null],
  /* Blok FAQ tertutup hanya 481px, lebih pendek dari viewport, sehingga tidak
     ada rentang gulir dan sticky tidak akan pernah terpicu. Semua jawaban
     dibuka dulu agar kolom kanan lebih tinggi dari layar — kondisi nyata saat
     pengguna membaca beberapa jawaban sekaligus. */
  ['/', '#faq > div > div:first-child', 'judul FAQ', '#faq details'],
];

const ws = await buka(await tab());
await kirim(ws, 'Runtime.enable');
await kirim(ws, 'Page.enable');

let gagal = 0;
for (const [jalur, sel, nama, bukaSel] of KASUS) {
  await kirim(ws, 'Page.navigate', { url: `http://localhost:3001${jalur}` });
  await tidur(1400);
  await nilai(ws, 'window.scrollTo(0,0)');
  await tidur(200);

  if (bukaSel) {
    const dibuka = await nilai(
      ws,
      `(() => { const d = [...document.querySelectorAll(${JSON.stringify(bukaSel)})];
         d.forEach((e) => (e.open = true)); return d.length; })()`
    );
    await tidur(500);
    console.log(`         (${dibuka} jawaban dibuka agar ada rentang gulir)`);
  }

  const info = await nilai(ws, CEK_LELUHUR.replace(/SEL/g, JSON.stringify(sel)));
  if (!info?.ada) {
    console.log(`GAGAL  ${jalur} ${nama}: elemen "${sel}" tidak ada`);
    gagal++;
    continue;
  }

  /* Lebar viewport harus >=1024 supaya varian lg: aktif. */
  const lebar = await nilai(ws, 'innerWidth');
  const topCss = parseFloat(info.top) || 0;

  /* Elemen harus dibawa ke viewport dulu: kalau masih di bawah lipatan, dia
     memang belum boleh menempel dan pengukuran jadi tak berarti. Gulir dibuat
     `instant` supaya smooth-scroll situs tidak membuat pengukuran balapan. */
  await nilai(
    ws,
    `(() => { const e = document.querySelector(${JSON.stringify(sel)});
       const y = e.getBoundingClientRect().top + scrollY - ${topCss};
       window.scrollTo({ top: y, behavior: 'instant' }); })()`
  );
  await tidur(400);
  /* Blok ini memakai kelas `.reveal` (opacity 0 + translateY(24px)) yang baru
     dilepas setelah masuk viewport. Kalau diukur sebelum animasinya selesai,
     translate 24px itu terbaca sebagai "tidak menempel di 112px". Jadi tunggu
     transform-nya benar-benar netral, dengan batas waktu supaya tidak menggantung. */
  await nilai(
    ws,
    `(async () => { const e = document.querySelector(${JSON.stringify(sel)});
       for (let i = 0; i < 20; i++) {
         if (getComputedStyle(e).transform === 'none') break;
         await new Promise((r) => setTimeout(r, 100));
       } })()`
  );
  await tidur(700);
  const awal = await nilai(ws, `document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect().top`);
  const gulirAwal = await nilai(ws, 'Math.round(window.scrollY)');

  /* Lalu digulir jauh melewati elemen. Kalau menempel, jarak dari atas
     viewport tidak berubah walaupun halaman bergerak ratusan piksel. */
  await nilai(ws, 'window.scrollTo({ top: window.scrollY + 260, behavior: "instant" })');
  await tidur(400);
  const gulir = await nilai(ws, 'Math.round(window.scrollY)');
  const sesudah = await nilai(ws, `document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect().top`);
  const majuGulir = gulir - gulirAwal;
  if (majuGulir < 200) {
    console.log(`GAGAL  ${jalur} ${nama}: halaman tidak tergulir (maju ${majuGulir}px) — uji tidak sah`);
    gagal++;
    continue;
  }

  /* Menempel = posisinya di viewport tidak bergeser walau halaman bergulir.
     Dibandingkan terhadap posisi awalnya sendiri, bukan terhadap nilai `top`
     CSS, supaya transform sisa animasi tidak salah dihitung sebagai kegagalan. */
  const bergeser = Math.abs(sesudah - awal);
  const menempel = bergeser < 4;
  const label = menempel ? 'MENEMPEL' : `IKUT GULIR (bergeser ${bergeser.toFixed(0)}px)`;
  console.log(
    `${menempel ? 'LULUS ' : 'GAGAL '} ${jalur} — ${nama}: ${label} ` +
      `(position=${info.position}, top CSS=${topCss}px, atas ${awal.toFixed(0)}px -> ${sesudah.toFixed(0)}px ` +
      `setelah gulir +${majuGulir}px, lebar ${lebar}px)`
  );
  if (info.leluhur.length) {
    for (const l of info.leluhur) {
      console.log(`         leluhur mengganggu: <${l.tag} class="${l.cls}"> ${l.buruk.join(' ')}`);
    }
  }
  if (!menempel) gagal++;
}

ws.close();
console.log(gagal ? `\n${gagal} kasus gagal menempel` : '\nSemua elemen menempel saat digulir');
process.exit(gagal ? 1 : 0);
