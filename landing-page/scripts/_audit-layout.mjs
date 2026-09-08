// Audit UX/layout di browser nyata, 3 viewport. Tujuannya menghasilkan DAFTAR
// BUG KONKRET (bukan opini) untuk d5: urutan heading, duplikasi konten,
// overflow horizontal, target sentuh, kontras terhitung, gambar tanpa alt.
import { chromium } from 'playwright';
import { writeFileSync, mkdirSync } from 'fs';

// URL bisa ditimpa lewat env supaya audit bisa dijalankan pada server uji
// (mis. _dengan-server.sh yang memakai :3014). Sebelumnya :3001 di-hardcode,
// jadi audit gagal ERR_CONNECTION_REFUSED saat :3001 tidak hidup.
const URL = process.env.URL || 'http://127.0.0.1:3001/';
const VIEWPORTS = [
  { nama: 'mobile', width: 390, height: 844 },
  { nama: 'tablet', width: 768, height: 1024 },
  { nama: 'desktop', width: 1440, height: 900 },
];

const PROBE = `(() => {
  const out = { heading: [], dupH3: [], overflow: [], targetAA: [], targetAAA: [], kontras: [], noAlt: [], sticky: [] };

  // --- 1. Urutan heading di DOM ---
  const hs = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')];
  let prev = 0;
  for (const h of hs) {
    const lv = +h.tagName[1];
    const teks = (h.textContent || '').replace(/\\s+/g, ' ').trim().slice(0, 60);
    const sec = h.closest('section,footer,header');
    const wadah = sec ? (sec.id ? '#' + sec.id : sec.tagName.toLowerCase()) : '(lepas)';
    const lompat = prev && lv > prev + 1;
    if (lompat) out.heading.push({ wadah, dari: 'h' + prev, ke: 'h' + lv, teks });
    prev = lv;
  }
  // h2 lebih dari satu dalam satu section = section mengerjakan dua topik
  for (const sec of document.querySelectorAll('section')) {
    const h2 = [...sec.querySelectorAll(':scope > h2, :scope > * > h2, :scope > * > * > h2')];
    if (h2.length > 1) {
      out.heading.push({
        wadah: sec.id ? '#' + sec.id : '(tanpa id)',
        dari: 'GANDA', ke: h2.length + '\u00d7h2',
        teks: h2.map(x => (x.textContent || '').trim().slice(0, 34)).join(' || '),
      });
    }
  }

  // --- 2. Duplikasi teks heading kecil (indikasi section kembar) ---
  const peta = new Map();
  for (const h of document.querySelectorAll('h3,h4')) {
    const t = (h.textContent || '').replace(/\\s+/g, ' ').trim();
    if (!t) continue;
    const sec = h.closest('section,footer');
    const w = sec ? (sec.id ? '#' + sec.id : '(tanpa id)') : '?';
    if (!peta.has(t)) peta.set(t, []);
    peta.get(t).push(w);
  }
  for (const [t, w] of peta) if (w.length > 1) out.dupH3.push({ teks: t.slice(0, 60), di: w.join(', ') });

  // --- 3. Overflow horizontal ---
  const vw = document.documentElement.clientWidth;
  out.docScrollW = document.documentElement.scrollWidth;
  out.vw = vw;
  if (document.documentElement.scrollWidth > vw + 1) {
    for (const el of document.querySelectorAll('body *')) {
      const r = el.getBoundingClientRect();
      if (r.width === 0) continue;
      if (r.right > vw + 1 || r.left < -1) {
        const cs = getComputedStyle(el);
        if (cs.position === 'fixed' || cs.visibility === 'hidden' || cs.display === 'none') continue;
        out.overflow.push({
          el: el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + '.' + (el.className || '').toString().split(' ').filter(Boolean).slice(0, 2).join('.'),
          left: Math.round(r.left), right: Math.round(r.right), w: Math.round(r.width),
        });
      }
    }
    out.overflow = out.overflow.slice(0, 12);
  }

  // --- 4. Target sentuh ---
  // Dua ambang, bukan satu. WCAG 2.2 AA (2.5.8 Target Size Minimum) = 24x24 CSS px;
  // 44x44 itu AAA (2.5.5 Target Size Enhanced). Sebelumnya semua diukur ke 44 dan
  // hasilnya 46 "temuan" yang mayoritas bukan pelanggaran.
  //
  // Dua pengecualian resmi 2.5.8 yang dulu tidak dihormati:
  //  - Inline: target berada di dalam kalimat, tingginya terikat line-height teks
  //    sekitarnya. Link "kanal dukungan" di tengah paragraf masuk sini.
  //  - Tersembunyi sampai fokus: skip-link sr-only berukuran 1x1 sampai difokus,
  //    lalu jadi tombol penuh. Mengukurnya saat blur = mengukur yang salah.
  // Area sentuh efektif juga dihitung: .dot melebar lewat ::before inset -9px,
  // jadi kotak elemennya 13px tapi yang bisa diklik 27px.
  const areaEfektif = el => {
    let w = el.getBoundingClientRect().width, h = el.getBoundingClientRect().height;
    for (const ps of ['::before', '::after']) {
      const p = getComputedStyle(el, ps);
      if (!p || p.content === 'none' || p.position !== 'absolute') continue;
      const sisi = ['top', 'right', 'bottom', 'left'].map(k => parseFloat(p[k]));
      if (sisi.some(v => Number.isNaN(v))) continue;
      // inset negatif = melebar keluar
      w = Math.max(w, w - sisi[1] - sisi[3]);
      h = Math.max(h, h - sisi[0] - sisi[2]);
    }
    return { w, h };
  };
  for (const el of document.querySelectorAll('a[href], button, input, select, [role="button"]')) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.display === 'none') continue;

    // tersembunyi sampai fokus (sr-only): kotaknya bukan target sesungguhnya
    if (el.classList.contains('sr-only') || (r.width <= 2 && r.height <= 2)) continue;

    // inline di dalam kalimat: dikecualikan 2.5.8.
    // Hanya display:inline murni. 'inline-flex'/'inline-block' TIDAK ikut:
    // keduanya menerima padding & min-height, jadi tidak terikat line-height
    // teks sekitarnya dan tetap wajib diukur (CTA panah masuk kategori ini).
    const indukTeks = (el.parentElement?.textContent || '').trim().length;
    const diriTeks = (el.textContent || '').trim().length;
    if (cs.display === 'inline' && indukTeks > diriTeks + 8) continue;

    const { w, h } = areaEfektif(el);
    const gagalAA = h < 24 || w < 24;
    if (!gagalAA && h >= 44 && w >= 44) continue;
    const rec = {
      el: el.tagName.toLowerCase() + (el.id ? '#' + el.id : ''),
      teks: (el.textContent || el.getAttribute('aria-label') || '').replace(/\\s+/g, ' ').trim().slice(0, 30),
      w: Math.round(w), h: Math.round(h),
    };
    (gagalAA ? out.targetAA : out.targetAAA).push(rec);
  }
  out.targetAA = out.targetAA.slice(0, 20);
  out.targetAAA = out.targetAAA.slice(0, 20);

  // --- 5. Kontras terhitung untuk teks nyata ---
  const lum = ([r, g, b]) => { const f = c => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const parse = s => { const m = (s || '').match(/rgba?\\(([^)]+)\\)/); if (!m) return null; const p = m[1].split(/[,\\s/]+/).filter(Boolean).map(Number); return { rgb: p.slice(0, 3), a: p.length > 3 ? p[3] : 1 }; };
  const bgOf = el => {
    let n = el;
    while (n && n !== document.documentElement) {
      const c = parse(getComputedStyle(n).backgroundColor);
      if (c && c.a > 0.85) return c.rgb;
      n = n.parentElement;
    }
    return [255, 255, 255];
  };
  const seen = new Set();
  for (const el of document.querySelectorAll('p,h1,h2,h3,h4,span,a,li,button,label,td,th,dt,dd,small,strong')) {
    const t = (el.textContent || '').trim();
    if (!t || t.length < 3) continue;
    if (el.children.length && [...el.children].some(c => (c.textContent || '').trim().length > 2)) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || +cs.opacity < 0.15) continue;
    const fg = parse(cs.color);
    if (!fg) continue;
    const bg = bgOf(el);
    const L1 = lum(fg.rgb), L2 = lum(bg);
    const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    const px = parseFloat(cs.fontSize);
    const bold = +cs.fontWeight >= 700;
    const besar = px >= 24 || (bold && px >= 18.66);
    const target = besar ? 3 : 4.5;
    if (ratio < target) {
      const sec = el.closest('section,footer,header');
      const key = cs.color + '|' + bg.join(',') + '|' + (sec ? sec.id : '');
      if (seen.has(key)) continue;
      seen.add(key);
      out.kontras.push({
        wadah: sec ? (sec.id ? '#' + sec.id : sec.tagName.toLowerCase()) : '?',
        teks: t.replace(/\\s+/g, ' ').slice(0, 40),
        fg: cs.color, bg: 'rgb(' + bg.join(',') + ')',
        ratio: Math.round(ratio * 100) / 100, target, px: Math.round(px),
      });
    }
  }

  // --- 6. Gambar tanpa alt ---
  for (const img of document.querySelectorAll('img')) {
    if (!img.hasAttribute('alt')) out.noAlt.push(img.getAttribute('src') || '(tanpa src)');
  }

  // --- 7. Sticky yang mati karena ancestor overflow ---
  for (const el of document.querySelectorAll('*')) {
    const cs = getComputedStyle(el);
    if (cs.position !== 'sticky') continue;
    let n = el.parentElement, rusak = null;
    while (n && n !== document.documentElement) {
      const p = getComputedStyle(n);
      if (['hidden', 'scroll', 'auto'].includes(p.overflowX) || ['hidden', 'scroll', 'auto'].includes(p.overflowY)) {
        rusak = n.tagName.toLowerCase() + (n.id ? '#' + n.id : '') + ' overflow:' + p.overflowX + '/' + p.overflowY;
        break;
      }
      n = n.parentElement;
    }
    out.sticky.push({ el: el.tagName.toLowerCase() + (el.id ? '#' + el.id : ''), rusak: rusak || 'OK' });
  }
  return out;
})()`;

const br = await chromium.launch({ args: ['--no-sandbox'] });
const L = ['# Audit layout & UX (browser nyata)', '', `Waktu: ${new Date().toISOString()}`, `URL: ${URL}`, ''];
let totalBug = 0;

for (const vp of VIEWPORTS) {
  const page = await br.newPage({ viewport: { width: vp.width, height: vp.height } });
  await page.goto(URL, { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(900);
  // buka semua <details> supaya FAQ ikut diaudit
  await page.evaluate(`document.querySelectorAll('details').forEach(d => d.open = true)`);
  await page.waitForTimeout(250);
  const r = await page.evaluate(PROBE);

  L.push(`## ${vp.nama} — ${vp.width}\u00d7${vp.height}`);
  L.push(`- scrollWidth ${r.docScrollW} vs viewport ${r.vw} \u2192 ${r.docScrollW > r.vw + 1 ? '**OVERFLOW HORIZONTAL**' : 'OK'}`);

  const bagian = [
    ['Urutan heading bermasalah', r.heading, x => `${x.wadah}: ${x.dari} \u2192 ${x.ke} \u2014 ${x.teks}`, true],
    ['Heading duplikat antar-section', r.dupH3, x => `"${x.teks}" di ${x.di}`, true],
    ['Elemen keluar viewport', r.overflow, x => `${x.el} left=${x.left} right=${x.right} w=${x.w}`, true],
    ['GAGAL AA \u2014 target sentuh < 24px (WCAG 2.5.8)', r.targetAA, x => `${x.el} "${x.teks}" ${x.w}\u00d7${x.h}`, true],
    ['Kontras gagal', r.kontras, x => `${x.wadah} "${x.teks}" ${x.fg} on ${x.bg} = ${x.ratio} (butuh ${x.target}, ${x.px}px)`, true],
    ['Gambar tanpa alt', r.noAlt, x => String(x), true],
    ['Sticky diblok ancestor', (r.sticky || []).filter(s => s.rusak !== 'OK'), x => `${x.el} \u2190 ${x.rusak}`, true],
    // Informatif, TIDAK dihitung bug: sudah lulus AA 24px, belum mencapai AAA 44px.
    ['Catatan AAA \u2014 target 24\u201343px (WCAG 2.5.5, bukan pelanggaran AA)', r.targetAAA, x => `${x.el} "${x.teks}" ${x.w}\u00d7${x.h}`, false],
  ];
  for (const [judul, arr, fmt, hitung] of bagian) {
    if (!arr || !arr.length) continue;
    if (hitung) totalBug += arr.length;
    L.push(`\n### ${judul} (${arr.length})`);
    for (const x of arr) L.push(`- ${fmt(x)}`);
  }
  L.push('');
  await page.close();
}
await br.close();

mkdirSync('.audit', { recursive: true });
writeFileSync('.audit/layout-ux.md', L.join('\n'), 'utf8');
console.log(`OK -> .audit/layout-ux.md | temuan:${totalBug}`);
