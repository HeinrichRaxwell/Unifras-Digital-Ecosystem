/* Probe transisi antar-section di browser nyata.
   Untuk tiap <section>: latar terhitung, border-top terhitung, dan latar
   section sebelumnya. Tujuannya menemukan "retakan" — garis terang 1px yang
   digambar di atas latar gelap (atau sebaliknya), jenis cacat yang sudah
   pernah diperbaiki untuk #hero tapi belum untuk pasangan lain.

   Jalankan: node scripts/_probe-transisi.mjs   (server :3001 harus hidup) */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';

const URL = process.env.URL || 'http://127.0.0.1:3001/';

const PROBE = `(() => {
  const rgb = s => (s.match(/\\d+(\\.\\d+)?/g) || []).slice(0, 3).map(Number);
  const lum = ([r, g, b]) => {
    const f = c => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  // Latar efektif: naik ke induk selama elemen transparan.
  const latar = el => {
    let n = el;
    while (n && n !== document.documentElement) {
      const c = getComputedStyle(n).backgroundColor;
      const p = rgb(c);
      const alpha = (c.match(/[\\d.]+\\)$/) || ['1'])[0];
      if (p.length === 3 && parseFloat(alpha) > 0.5) return { c, l: lum(p) };
      n = n.parentElement;
    }
    return { c: 'rgb(255,255,255)', l: 1 };
  };

  const bagian = [...document.querySelectorAll('section, footer')];
  const hasil = [];
  for (let i = 0; i < bagian.length; i++) {
    const el = bagian[i];
    if (!el.getBoundingClientRect().height) continue;
    const cs = getComputedStyle(el);
    const diri = latar(el);
    // Tetangga sebelumnya yang benar-benar tampil.
    let sblm = null;
    for (let j = i - 1; j >= 0; j--) {
      if (bagian[j].getBoundingClientRect().height) { sblm = bagian[j]; break; }
    }
    const bt = { w: parseFloat(cs.borderTopWidth) || 0, c: cs.borderTopColor };
    const rec = {
      id: el.id || el.tagName.toLowerCase(),
      latar: diri.c,
      lum: +diri.l.toFixed(3),
      borderTop: bt.w ? bt.w + 'px ' + bt.c : 'none',
      sblmId: sblm ? (sblm.id || sblm.tagName.toLowerCase()) : '(awal)',
      sblmLatar: sblm ? latar(sblm).c : '-',
      sblmLum: sblm ? +latar(sblm).l.toFixed(3) : null,
    };
    // Retakan: ada border-top, dan luminans border berlawanan arah dengan
    // latar section sebelumnya (garis terang di atas gelap, atau sebaliknya).
    if (bt.w > 0 && sblm) {
      const lb = lum(rgb(bt.c));
      const ls = rec.sblmLum;
      rec.retakan = (lb > 0.5 && ls < 0.2) || (lb < 0.2 && ls > 0.8);
      rec.lumBorder = +lb.toFixed(3);
    } else {
      rec.retakan = false;
    }
    // Lompatan kontras besar antar-section (informatif, bukan bug).
    if (sblm) rec.lompatan = +Math.abs(diri.l - rec.sblmLum).toFixed(3);
    hasil.push(rec);
  }
  return hasil;
})()`;

const br = await chromium.launch();
const page = await br.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(URL, { waitUntil: 'networkidle' });
const r = await page.evaluate(PROBE);
await br.close();

const L = ['# Probe transisi antar-section', '', `Waktu: ${new Date().toISOString()}`, `URL: ${URL}`, ''];
L.push('| section | latar | lum | border-top | sebelumnya | lum sblm | lompatan | retakan |');
L.push('|---|---|---|---|---|---|---|---|');
for (const x of r) {
  L.push(`| ${x.id} | ${x.latar} | ${x.lum} | ${x.borderTop} | ${x.sblmId} | ${x.sblmLum ?? '-'} | ${x.lompatan ?? '-'} | ${x.retakan ? '**YA**' : '-'} |`);
}
const retak = r.filter((x) => x.retakan);
L.push('', `## Retakan: ${retak.length}`);
for (const x of retak) L.push(`- ${x.id}: border-top ${x.borderTop} (lum ${x.lumBorder}) di atas ${x.sblmId} (lum ${x.sblmLum})`);

mkdirSync('.audit', { recursive: true });
writeFileSync('.audit/transisi.md', L.join('\n'), 'utf8');
console.log(`OK -> .audit/transisi.md | section:${r.length} retakan:${retak.length}`);
