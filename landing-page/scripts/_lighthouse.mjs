/* Lighthouse pada landing page.
   chrome-launcher milik Lighthouse ditolak membuat folder profil di mesin ini
   (EPERM), jadi Edge dinyalakan sendiri dengan port debug lalu Lighthouse
   disuruh menempel ke port itu (--port). Instansi ini terpisah dari tab kerja
   di :9224 supaya audit tidak mengganggu verifikasi lain.

   Satu instansi Edge dipakai ulang untuk beberapa halaman terbukti rapuh:
   Lighthouse menutup target di akhir setiap audit, sehingga audit berikutnya
   kena `Target closed` atau `NO_NAVSTART`. Jadi setiap halaman mendapat
   instansi Edge sendiri yang dimatikan setelah selesai, plus satu percobaan
   ulang untuk kegagalan yang sifatnya sementara. */
import { execFileSync, spawn } from 'node:child_process';
import { readFileSync, mkdirSync, rmSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import path from 'node:path';

const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const KELUARAN = path.resolve('cache/lighthouse');
mkdirSync(KELUARAN, { recursive: true });

const halaman = [
  ['beranda', 'http://localhost:3001/'],
  ['masuk', 'http://localhost:3001/login'],
  ['tentang', 'http://localhost:3001/about'],
].filter(([nama]) => !process.argv[2] || nama === process.argv[2]);

/** Nyalakan Edge dengan port debug sendiri; kembalikan handle prosesnya. */
async function nyalakanEdge(port, profil) {
  /* Profil bersih tiap kali: profil sisa audit sebelumnya bisa membawa
     service worker atau cache yang mengubah hasil pengukuran. */
  rmSync(profil, { recursive: true, force: true });
  const proc = spawn(
    EDGE,
    [
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${profil}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--window-size=1440,900',
      /* Headless dipakai KHUSUS untuk Lighthouse. Jendela bergrafis di mesin
         ini tidak pernah benar-benar di depan (agen menjalankannya di latar),
         sehingga Windows menghentikan rendering dan Lighthouse gagal dengan
         NO_FCP / captureScreenshot timeout. Tanpa jendela, tidak ada occlusion
         yang bisa menghentikan paint. Verifikasi visual lain (:9224) tetap
         bergrafis — headless hanya untuk pengukuran ini. */
      '--headless=new',
      '--disable-features=CalculateNativeWinOcclusion',
      '--disable-backgrounding-occluded-windows',
      '--disable-renderer-backgrounding',
      '--disable-background-timer-throttling',
      'about:blank',
    ],
    { detached: true, stdio: 'ignore' },
  );

  for (let i = 0; i < 40; i++) {
    await sleep(500);
    try {
      if ((await fetch(`http://127.0.0.1:${port}/json/version`)).ok) return proc;
    } catch {
      /* belum siap */
    }
  }
  proc.kill();
  throw new Error(`Edge tidak membuka port ${port}`);
}

function jalankanLighthouse(url, port, json) {
  /* Lighthouse tetap membuat folder kerja di %TEMP% walau browsernya sudah
     disediakan lewat --port, dan folder itu kena EPERM di mesin ini. Semua
     variabel temp diarahkan ke dalam proyek. */
  const tmp = path.resolve('cache/tmp-lighthouse');
  mkdirSync(tmp, { recursive: true });
  execFileSync(
    'npx',
    [
      '--yes', 'lighthouse', url,
      '--quiet',
      `--port=${port}`,
      '--output=json',
      `--output-path=${json}`,
      '--only-categories=performance,accessibility,best-practices,seo',
      '--form-factor=desktop',
      '--screenEmulation.disabled',
      '--throttling-method=provided',
      /* Satu percobaan navigasi saja; kalau gagal, retry ditangani di luar
         supaya browsernya ikut diganti. */
      '--max-wait-for-load=45000',
    ],
    {
      stdio: ['ignore', 'ignore', 'pipe'],
      shell: true,
      timeout: 240000,
      env: { ...process.env, TMPDIR: tmp, TEMP: tmp, TMP: tmp },
    },
  );
}

let gagalTotal = 0;

for (const [indeks, [nama, url]] of halaman.entries()) {
  const json = path.join(KELUARAN, `${nama}.json`);
  const port = 9333 + indeks;
  const profil = path.resolve(`cache/edge-lighthouse-${indeks}`);
  console.log(`\n=== ${nama} — ${url} ===`);

  let sukses = false;
  let pesanTerakhir = '';

  for (let percobaan = 1; percobaan <= 2 && !sukses; percobaan++) {
    let edge;
    try {
      edge = await nyalakanEdge(port, profil);
      jalankanLighthouse(url, port, json);
      sukses = true;
    } catch (e) {
      pesanTerakhir = String(e.stderr || e.message).slice(0, 300);
      if (percobaan === 1) console.log(`  percobaan 1 gagal, mencoba ulang: ${pesanTerakhir.split('\n')[0]}`);
    } finally {
      edge?.kill();
      await sleep(1200);
    }
  }

  if (!sukses) {
    console.log(`  GAGAL setelah 2 percobaan: ${pesanTerakhir}`);
    gagalTotal++;
    continue;
  }

  const l = JSON.parse(readFileSync(json, 'utf8'));
  for (const c of Object.values(l.categories)) {
    console.log(`  ${String(Math.round(c.score * 100)).padStart(3)}  ${c.title}`);
  }
  const metrik = [
    'first-contentful-paint',
    'largest-contentful-paint',
    'total-blocking-time',
    'cumulative-layout-shift',
  ];
  for (const m of metrik) {
    const a = l.audits[m];
    if (a?.displayValue) console.log(`       ${a.displayValue.padStart(9)}  ${a.title}`);
  }
  const gagal = Object.values(l.audits)
    .filter((a) => a.score !== null && a.score < 1 && a.scoreDisplayMode === 'binary')
    .slice(0, 12);
  if (gagal.length) {
    console.log('  --- audit gagal ---');
    for (const a of gagal) console.log(`       ${a.title}`);
  } else {
    console.log('  --- tidak ada audit biner yang gagal ---');
  }
}

console.log(`\nLaporan penuh: ${KELUARAN}`);
process.exit(gagalTotal ? 1 : 0);
