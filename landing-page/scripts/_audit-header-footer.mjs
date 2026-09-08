/* Audit khusus header (nav) & footer: apakah warna, kontras, dan struktur
   keduanya konsisten dengan sistem warna yang dipakai halaman.

   Kenapa terpisah dari _audit-warna.mjs: audit itu membaca berkas (statis) dan
   membandingkan hex terhadap daftar pasangan yang ditulis tangan. Yang belum
   pernah diukur adalah warna EFEKTIF header/footer di browser — hasil akhir
   setelah Tailwind, opacity (`bg-brand-navy/95`), backdrop-blur, dan CSS
   bertumpuk. Opacity itu yang berbahaya: `/95` di atas latar terang membuat
   warna nyata berbeda dari token nominalnya.

   Jalankan: URL=http://127.0.0.1:3014/ node scripts/_audit-header-footer.mjs */
import { chromium } from 'playwright';
import { writeFileSync, mkdirSync } from 'node:fs';

const URL = process.env.URL || 'http://127.0.0.1:3001/';

const srgb = (c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
const lum = ([r, g, b]) => 0.2126 * srgb(r / 255) + 0.7152 * srgb(g / 255) + 0.0722 * srgb(b / 255);
const rasio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};
const nilai = (r, besar) => (r >= (besar ? 4.5 : 7) ? 'AAA' : r >= (besar ? 3 : 4.5) ? 'AA' : 'GAGAL');

const br = await chromium.launch();
const page = await br.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(URL, { waitUntil: 'networkidle' });
await page.waitForTimeout(1500);

/* Ukur dua keadaan nav. Saat di puncak halaman nav sengaja transparan; kelas
   latar + blur baru dipasang app.js setelah halaman digeser. Keadaan kedua
   itulah yang berisiko: `bg-brand-navy/95` di atas section terang menghasilkan
   warna efektif yang berbeda dari token nominalnya. */
const bacaNav = async () =>
  page.evaluate(() => {
    const el = document.getElementById('navbar');
    if (!el) return null;
    const cs = getComputedStyle(el);
    return {
      kelas: el.className,
      bg: cs.backgroundColor,
      border: `${cs.borderBottomColor} ${cs.borderBottomWidth}`,
      blur: cs.backdropFilter,
    };
  });

const navPuncak = await bacaNav();
await page.evaluate(() => window.scrollTo(0, 1200));
await page.waitForTimeout(700);
const navGeser = await bacaNav();

/* Nav sticky yang semi-transparan TIDAK mewarisi latar dari induk DOM-nya —
   yang lewat di belakangnya adalah section yang sedang digeser. Jadi kontras
   teks nav harus diuji terhadap komposit nav-over-section-paling-terang, bukan
   terhadap body. Warna section terang dibaca dari DOM, bukan diasumsikan. */
const latarTerang = await page.evaluate(() => {
  const parse = (s) => {
    const m = (s || '').match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const p = m[1].split(',').map((x) => parseFloat(x.trim()));
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  };
  const srgb = (c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  const lum = (c) => 0.2126 * srgb(c.r / 255) + 0.7152 * srgb(c.g / 255) + 0.0722 * srgb(c.b / 255);
  let terang = null;
  for (const el of document.querySelectorAll('section, div.section-light, main > *')) {
    const c = parse(getComputedStyle(el).backgroundColor);
    if (!c || c.a < 1) continue;
    if (!terang || lum(c) > lum(terang)) terang = c;
  }
  return terang ? [terang.r, terang.g, terang.b] : [255, 255, 255];
});

await page.evaluate(() => window.scrollTo(0, 0));
await page.waitForTimeout(700);

/* Fungsi (bukan string) supaya tidak ada lapisan escaping regex yang gampang
   salah. Warna efektif dihitung dengan naik ke induk sampai ketemu latar
   opak, lalu komposit alpha-nya — tanpa itu elemen ber-opacity terbaca seolah
   latarnya penuh. */
const data = await page.evaluate(() => {
  const parse = (s) => {
    const m = (s || '').match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const p = m[1].split(',').map((x) => parseFloat(x.trim()));
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  };
  const over = (f, b) => ({
    r: Math.round(f.r * f.a + b.r * (1 - f.a)),
    g: Math.round(f.g * f.a + b.g * (1 - f.a)),
    b: Math.round(f.b * f.a + b.b * (1 - f.a)),
    a: 1,
  });
  const bgEfektif = (el) => {
    let cur = el;
    const tumpuk = [];
    while (cur) {
      const c = parse(getComputedStyle(cur).backgroundColor);
      if (c && c.a > 0) {
        tumpuk.push(c);
        if (c.a === 1) break;
      }
      cur = cur.parentElement;
    }
    if (!tumpuk.length) return { r: 255, g: 255, b: 255, a: 1 };
    let hasil = tumpuk[tumpuk.length - 1];
    for (let i = tumpuk.length - 2; i >= 0; i--) hasil = over(tumpuk[i], hasil);
    return hasil;
  };

  const ukur = (el) => {
    const cs = getComputedStyle(el);
    const fg = parse(cs.color) || { r: 0, g: 0, b: 0, a: 1 };
    const bg = bgEfektif(el);
    const px = parseFloat(cs.fontSize);
    const berat = parseInt(cs.fontWeight, 10) || 400;
    return {
      teks: (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 44),
      fg: [fg.r, fg.g, fg.b],
      bg: [bg.r, bg.g, bg.b],
      px,
      besar: px >= 24 || (px >= 18.66 && berat >= 700),
      tag: el.tagName.toLowerCase(),
    };
  };

  const kumpul = (akar) => {
    if (!akar) return [];
    return [...akar.querySelectorAll('a, button, p, h2, h3, span, li, dt, dd')]
      .filter((e) => !e.children.length && (e.textContent || '').trim().length > 1)
      .filter((e) => {
        const r = e.getBoundingClientRect();
        const cs = getComputedStyle(e);
        return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none';
      })
      .map(ukur);
  };

  /* JANGAN querySelector('nav') — <nav class="scroll-dots"> muncul lebih dulu
     di DOM, jadi yang terukur titik-titik navigasi, bukan header. Header asli
     adalah #navbar. */
  const nav = document.getElementById('navbar');
  const dots = document.querySelector('nav.scroll-dots');
  const footer = document.querySelector('footer');

  const tokenLatar = (el) => {
    if (!el) return null;
    const bg = bgEfektif(el);
    return { rgb: [bg.r, bg.g, bg.b], nominal: getComputedStyle(el).backgroundColor };
  };

  return {
    navLatar: tokenLatar(nav),
    footerLatar: tokenLatar(footer),
    navBorder: nav
      ? `${getComputedStyle(nav).borderBottomColor} ${getComputedStyle(nav).borderBottomWidth}`
      : null,
    footerBorder: footer
      ? `${getComputedStyle(footer).borderTopColor} ${getComputedStyle(footer).borderTopWidth}`
      : null,
    nav: kumpul(nav),
    footer: kumpul(footer),
    // scroll-dots diukur terpisah: elemennya kecil dan berwarna sendiri,
    // jadi kalau kontrasnya jelek tidak boleh tersembunyi di angka header.
    dots: kumpul(dots),
    dotsLatar: tokenLatar(dots),
    footerHeading: footer
      ? [...footer.querySelectorAll('h1,h2,h3,h4')].map(
          (h) => `${h.tagName.toLowerCase()}: ${h.textContent.trim()}`
        )
      : [],
    navLandmark: nav ? nav.getAttribute('aria-label') : null,
    footerNavLabel: footer
      ? [...footer.querySelectorAll('nav')].map((n) => n.getAttribute('aria-label'))
      : [],
  };
});

await br.close();

const hex = ([r, g, b]) =>
  '#' + [r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('').toUpperCase();

const baris = [];
const P = (s) => baris.push(s);

P('# Audit header & footer (warna efektif di browser)');
P('');
P(`Sumber: ${URL}`);
P('');
P('## Latar & garis');
P('');
P('| bagian | latar efektif | nilai computed | garis |');
P('|---|---|---|---|');
P(
  `| nav | ${data.navLatar ? hex(data.navLatar.rgb) : '-'} | ${data.navLatar ? data.navLatar.nominal : '-'} | ${data.navBorder || '-'} |`
);
P(
  `| footer | ${data.footerLatar ? hex(data.footerLatar.rgb) : '-'} | ${data.footerLatar ? data.footerLatar.nominal : '-'} | ${data.footerBorder || '-'} |`
);

P('');
P('## Nav: puncak vs setelah digeser');
P('');
P('| keadaan | background | border-bottom | backdrop-filter |');
P('|---|---|---|---|');
for (const [nama, n] of [
  ['puncak (scrollY 0)', navPuncak],
  ['digeser (scrollY 1200)', navGeser],
]) {
  P(`| ${nama} | ${n ? n.bg : '-'} | ${n ? n.border : '-'} | ${n ? n.blur : '-'} |`);
}
P('');
P(`- kelas nav saat digeser: \`${navGeser ? navGeser.kelas : '-'}\``);

/* Skenario terburuk nav: latarnya semi-transparan, dan di belakangnya lewat
   section paling terang di halaman. */
let gagalNav = 0;
const rusakNav = [];
const parseRgb = (s) => {
  const m = (s || '').match(/rgba?\(([^)]+)\)/);
  if (!m) return null;
  const p = m[1].split(',').map((x) => parseFloat(x.trim()));
  return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
};
const navBg = navGeser ? parseRgb(navGeser.bg) : null;
let navTerburuk = null;
if (navBg && navBg.a < 1) {
  navTerburuk = [
    Math.round(navBg.r * navBg.a + latarTerang[0] * (1 - navBg.a)),
    Math.round(navBg.g * navBg.a + latarTerang[1] * (1 - navBg.a)),
    Math.round(navBg.b * navBg.a + latarTerang[2] * (1 - navBg.a)),
  ];
  P('');
  P('## Nav di atas section terang (kasus terburuk)');
  P('');
  P(`Section paling terang: ${hex(latarTerang)} · nav ${navGeser.bg}`);
  P(`Latar nav efektif saat melintasi section itu: **${hex(navTerburuk)}**`);
  P('');
  P('| teks | fg | rasio di kasus terburuk | nilai |');
  P('|---|---|---|---|');
  for (const e of data.nav) {
    const r = rasio(e.fg, navTerburuk);
    const v = nilai(r, e.besar);
    if (v === 'GAGAL') {
      gagalNav++;
      rusakNav.push(
        `nav-atas-terang: "${e.teks}" ${hex(e.fg)} di ${hex(navTerburuk)} = ${r.toFixed(2)}`
      );
    }
    P(`| ${e.teks} | ${hex(e.fg)} | ${r.toFixed(2)} | ${v} |`);
  }
}

let gagal = 0;
const rusak = [];
for (const [nama, daftar] of [
  ['nav', data.nav],
  ['scroll-dots', data.dots],
  ['footer', data.footer],
]) {
  P('');
  P(`## Kontras teks — ${nama} (${daftar.length} elemen)`);
  P('');
  P('| teks | fg | bg | px | rasio | nilai |');
  P('|---|---|---|---|---|---|');
  for (const e of daftar) {
    const r = rasio(e.fg, e.bg);
    const v = nilai(r, e.besar);
    if (v === 'GAGAL') {
      gagal++;
      rusak.push(`${nama}: "${e.teks}" ${hex(e.fg)} di ${hex(e.bg)} = ${r.toFixed(2)}`);
    }
    P(`| ${e.teks} | ${hex(e.fg)} | ${hex(e.bg)} | ${e.px} | ${r.toFixed(2)} | ${v} |`);
  }
}

P('');
P('## Struktur');
P('');
P(`- nav aria-label: ${data.navLandmark || '(tidak ada)'}`);
P(`- nav di footer: ${data.footerNavLabel.join(' | ') || '(tidak ada)'}`);
P(`- heading footer: ${data.footerHeading.join(' | ') || '(tidak ada)'}`);

mkdirSync('.audit', { recursive: true });
writeFileSync('.audit/header-footer.md', baris.join('\n'), 'utf8');
console.log(
  `OK -> .audit/header-footer.md | nav:${data.nav.length} dots:${data.dots.length} footer:${data.footer.length} gagal:${gagal} gagal-nav-atas-terang:${gagalNav}`
);
for (const r of [...rusak, ...rusakNav]) console.log(`  ${r}`);
