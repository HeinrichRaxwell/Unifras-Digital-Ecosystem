/* Menutup audit `manual` Lighthouse yang tidak bisa diskor otomatis:
   focusable-controls, logical-tab-order, focus-traps, managed-focus,
   offscreen-content-hidden.

   Kenapa perlu: skor a11y 100 TIDAK berarti keyboard beres — Lighthouse
   menyerahkan semua itu ke pemeriksaan manusia. Dua risiko nyata di halaman
   ini: (1) menu mobile yang tertutup tapi tautannya masih bisa di-Tab, jadi
   fokus hilang ke elemen tak terlihat; (2) menu terbuka tanpa jalan keluar
   lewat Escape.

   Jalankan: URL=http://127.0.0.1:3014/ node scripts/_probe-fokus.mjs */
import { chromium } from 'playwright';
import { writeFileSync, mkdirSync } from 'node:fs';

const URL = process.env.URL || 'http://127.0.0.1:3001/';
const br = await chromium.launch();

const baris = [];
const P = (s) => baris.push(s);
let gagal = 0;
const rusak = [];
const cela = (s) => {
  gagal++;
  rusak.push(s);
};

const aktif = (page) =>
  page.evaluate(() => {
    const el = document.activeElement;
    if (!el || el === document.body) return null;
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    const opacity = parseFloat(cs.opacity);
    const terlihat =
      r.width > 0 &&
      r.height > 0 &&
      cs.visibility !== 'hidden' &&
      cs.display !== 'none' &&
      opacity > 0.01 &&
      // di luar viewport-atas/bawah masih sah (halaman panjang), yang tidak
      // sah adalah elemen yang disembunyikan di luar layar secara horizontal
      r.right > -1 &&
      r.left < window.innerWidth + 1;
    return {
      tag: el.tagName.toLowerCase(),
      teks: (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 38),
      terlihat,
      opacity,
      // .reveal = animasi masuk berbasis IntersectionObserver: opacity 0 sampai
      // section-nya tersorot. Perlu dibedakan dari elemen yang benar-benar
      // disembunyikan, supaya temuan tidak salah alamat.
      reveal: el.classList.contains('reveal') || !!el.closest('.reveal'),
      sudahTampil: !!el.closest('.is-visible') || el.classList.contains('is-visible'),
      ariaHidden: !!el.closest('[aria-hidden="true"]'),
      diMenu: !!el.closest('#nav-menu, .nav-mobile, [data-nav-panel]'),
      cincin: cs.outlineStyle !== 'none' || cs.boxShadow !== 'none',
      rect: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)],
    };
  });

/* ---------- 1. Desktop: urutan Tab & cincin fokus ---------- */
{
  const page = await br.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);

  P('# Probe fokus keyboard');
  P('');
  P(`Sumber: ${URL}`);
  P('');
  P('## 1. Desktop 1440x900 — 22 Tab pertama');
  P('');
  P('| # | elemen | teks | terlihat | cincin fokus | posisi |');
  P('|---|---|---|---|---|---|');

  let sebelumnyaY = -Infinity;
  let lompatMundur = 0;
  for (let i = 1; i <= 22; i++) {
    await page.keyboard.press('Tab');
    const a = await aktif(page);
    if (!a) {
      P(`| ${i} | (kembali ke body) | - | - | - | - |`);
      break;
    }
    if (!a.terlihat) {
      /* Beda sebab, beda beratnya:
         - `.reveal` yang belum tampil: elemen SAH, cuma animasi masuknya belum
           jalan karena Tab tidak menggeser layar sampai section-nya tersorot.
           Ini masalah nyata untuk pengguna keyboard (fokus pindah ke sesuatu
           yang tak terlihat), tapi obatnya bukan menyembunyikan elemen —
           melainkan memaksa reveal selesai saat elemen menerima fokus.
         - selain itu: benar-benar tersembunyi, harus tidak fokusable. */
      if (a.reveal) {
        cela(
          `Tab #${i} mendarat di elemen .reveal yang belum tampil (opacity ${a.opacity}): <${a.tag}> "${a.teks}" — fokus tidak terlihat sampai animasi masuk selesai`
        );
      } else {
        cela(`Tab #${i} mendarat di elemen tak terlihat: <${a.tag}> "${a.teks}"`);
      }
    }
    if (a.ariaHidden) cela(`Tab #${i} mendarat di dalam aria-hidden: <${a.tag}> "${a.teks}"`);
    if (!a.cincin) cela(`Tab #${i} tanpa indikator fokus: <${a.tag}> "${a.teks}"`);
    // Urutan tab logis: y tidak boleh melompat jauh ke atas (toleransi 120px
    // untuk elemen sebaris & header sticky).
    if (a.rect[1] < sebelumnyaY - 120) lompatMundur++;
    sebelumnyaY = a.rect[1];
    P(
      `| ${i} | \`${a.tag}\` | ${a.teks} | ${a.terlihat ? 'ya' : '**TIDAK**'} | ${a.cincin ? 'ada' : '**tidak**'} | ${a.rect.join(',')} |`
    );
  }
  P('');
  P(`- lompatan urutan tab ke atas: ${lompatMundur}`);
  await page.close();
}

/* ---------- 2. Mobile: menu tertutup tidak boleh bisa di-Tab ---------- */
{
  const page = await br.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);

  const tombol = await page.evaluate(() => {
    const b =
      document.querySelector('#nav-toggle, [data-nav-toggle], button[aria-controls]') ||
      [...document.querySelectorAll('button')].find((x) =>
        /menu/i.test(x.getAttribute('aria-label') || '')
      );
    if (!b) return null;
    return {
      id: b.id || null,
      aria: b.getAttribute('aria-expanded'),
      controls: b.getAttribute('aria-controls'),
      label: b.getAttribute('aria-label'),
    };
  });

  P('');
  P('## 2. Mobile 390x844 — menu');
  P('');
  P(`- tombol menu: ${tombol ? JSON.stringify(tombol) : '**tidak ditemukan**'}`);

  if (!tombol) {
    cela('Tombol menu mobile tidak ditemukan — navigasi mobile tidak bisa diuji.');
  } else {
    // Keadaan tertutup: hitung elemen fokusable di dalam panel menu.
    const bisaFokusTertutup = await page.evaluate((sel) => {
      const panel = sel ? document.getElementById(sel) : null;
      if (!panel) return null;
      const f = [...panel.querySelectorAll('a[href], button, input, select, textarea')].filter(
        (e) => e.tabIndex >= 0 && !e.disabled
      );
      const cs = getComputedStyle(panel);
      return {
        jumlah: f.length,
        display: cs.display,
        visibility: cs.visibility,
        ariaHidden: panel.getAttribute('aria-hidden'),
        inert: panel.hasAttribute('inert'),
      };
    }, tombol.controls);

    P(`- panel saat tertutup: ${JSON.stringify(bisaFokusTertutup)}`);

    if (bisaFokusTertutup && bisaFokusTertutup.jumlah > 0) {
      const tersembunyi =
        bisaFokusTertutup.display === 'none' ||
        bisaFokusTertutup.visibility === 'hidden' ||
        bisaFokusTertutup.inert ||
        bisaFokusTertutup.ariaHidden === 'true';
      if (!tersembunyi) {
        cela(
          `Menu mobile tertutup masih menyimpan ${bisaFokusTertutup.jumlah} elemen fokusable yang tidak disembunyikan (display=${bisaFokusTertutup.display}).`
        );
      }
    }

    // Buka menu, lalu periksa fokus & Escape.
    const pemicu = tombol.id ? `#${tombol.id}` : 'button[aria-controls]';
    await page.click(pemicu);
    await page.waitForTimeout(600);

    const sesudahBuka = await page.evaluate((sel) => {
      const b = document.querySelector(sel);
      const panel = b && b.getAttribute('aria-controls')
        ? document.getElementById(b.getAttribute('aria-controls'))
        : null;
      return {
        aria: b ? b.getAttribute('aria-expanded') : null,
        panelTampak: panel ? getComputedStyle(panel).display !== 'none' : null,
      };
    }, pemicu);
    P(`- setelah diklik: ${JSON.stringify(sesudahBuka)}`);
    if (sesudahBuka.aria !== 'true') {
      cela(`aria-expanded tidak menjadi "true" setelah menu dibuka (nilai: ${sesudahBuka.aria}).`);
    }

    await page.keyboard.press('Escape');
    await page.waitForTimeout(500);
    const sesudahEsc = await page.evaluate((sel) => {
      const b = document.querySelector(sel);
      return b ? b.getAttribute('aria-expanded') : null;
    }, pemicu);
    P(`- setelah Escape: aria-expanded=${sesudahEsc}`);
    if (sesudahEsc === 'true') {
      cela('Escape tidak menutup menu mobile — pengguna keyboard terjebak di dalam panel.');
    }
  }
  await page.close();
}

await br.close();

P('');
P('## Ringkasan');
P('');
P(rusak.length ? rusak.map((r) => `- ${r}`).join('\n') : '- Tidak ada temuan.');

mkdirSync('.audit', { recursive: true });
writeFileSync('.audit/fokus.md', baris.join('\n'), 'utf8');
console.log(`OK -> .audit/fokus.md | temuan:${gagal}`);
for (const r of rusak.slice(0, 8)) console.log(`  ${r}`);
