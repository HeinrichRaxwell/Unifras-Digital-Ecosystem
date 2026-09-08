// Cari elemen dengan style inline + cek kenapa border-top .section-light
// tidak terpakai. Dua-duanya temuan dari verif-runtime.
import { chromium } from 'playwright';
import { writeFileSync, mkdirSync } from 'node:fs';

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const csp = [];
page.on('console', m => { const t = m.text(); if (/Content Security|Refused to apply/i.test(t)) csp.push(t.slice(0, 200)); });
await page.goto('http://127.0.0.1:3001/', { waitUntil: 'networkidle' });

const inline = await page.evaluate(() => [...document.querySelectorAll('[style]')].map(el => ({
  tag: el.tagName.toLowerCase(),
  id: el.id || '',
  cls: (el.className && el.className.toString ? el.className.toString() : '').slice(0, 60),
  style: el.getAttribute('style').slice(0, 90),
  panjangIsi: (el.textContent || '').trim().slice(0, 40),
})));

const border = await page.evaluate(() => {
  const el = document.querySelector('.section-light');
  if (!el) return 'tidak ada .section-light';
  const cs = getComputedStyle(el);
  const aturan = [];
  for (const ss of document.styleSheets) {
    let r;
    try { r = ss.cssRules; } catch { continue; }
    for (const rule of r) {
      if (rule.selectorText && /\.section-light\b/.test(rule.selectorText) && /border/.test(rule.cssText)) {
        aturan.push(rule.selectorText + ' { ' + rule.style.cssText.slice(0, 120) + ' }');
      }
    }
  }
  return JSON.stringify({
    kelas: el.className,
    borderTopWidth: cs.borderTopWidth,
    borderTopStyle: cs.borderTopStyle,
    borderTopColor: cs.borderTopColor,
    aturan,
  }, null, 2);
});

mkdirSync('.audit', { recursive: true });
const out = [
  '# Style inline yang tersisa (' + inline.length + ')',
  '',
  ...inline.map((x, i) => `${i + 1}. <${x.tag}${x.id ? ' id=' + x.id : ''} class="${x.cls}"> style="${x.style}"  teks:"${x.panjangIsi}"`),
  '',
  '# .section-light border-top',
  border,
  '',
  '# Pelanggaran CSP di konsol: ' + csp.length,
  ...csp.map(c => '  - ' + c),
].join('\n');
writeFileSync('.audit/inline-dan-border.md', out, 'utf8');
console.log(out);
await browser.close();
