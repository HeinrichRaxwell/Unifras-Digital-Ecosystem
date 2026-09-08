/* Memeriksa konsistensi `aria-disabled` pada tautan layanan yang belum siap.

   Kenapa perlu: disableLink() memasang aria-disabled='true' untuk SEMUA tautan
   layanan non-online, termasuk yang href-nya anchor internal dan sengaja
   dibiarkan hidup (mis. #ekosistem). Hasilnya kontradiktif — pembaca layar
   mengumumkan "unavailable" padahal kliknya benar-benar menggulir halaman.
   Lighthouse tidak menangkap ini karena aria-disabled adalah atribut yang sah.

   Aturan yang diuji:
   - aria-disabled='true' HANYA boleh ada kalau kliknya memang dicegah.
   - Tautan dengan tujuan internal yang hidup TIDAK boleh aria-disabled.
   - Tiap tautan pending wajib punya title (alasan) supaya bukan sekadar mati. */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';

const URL = process.env.URL || 'http://127.0.0.1:3001/';

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(URL, { waitUntil: 'networkidle' });
await page.waitForTimeout(1200);

const data = await page.evaluate(() => {
  const out = [];
  document.querySelectorAll('a[data-link]').forEach((a) => {
    const href = a.getAttribute('href') || '';
    out.push({
      kunci: a.dataset.link,
      teks: (a.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 34),
      href,
      pending: a.dataset.pending === '1',
      ariaDisabled: a.getAttribute('aria-disabled'),
      title: a.getAttribute('title') || '',
      anchorHidup: href.startsWith('#') && href.length > 1,
      labelPending: a.dataset.labelPending || '',
    });
  });
  return out;
});

await browser.close();

const baris = ['# Probe tautan layanan pending', '', `Sumber: ${URL}`, ''];
baris.push('| kunci | teks | href | pending | aria-disabled | alasan |');
baris.push('|---|---|---|---|---|---|');
for (const d of data) {
  baris.push(
    `| ${d.kunci} | ${d.teks} | \`${d.href}\` | ${d.pending ? 'ya' : '-'} | ${d.ariaDisabled || '-'} | ${d.title.slice(0, 40) || '-'} |`
  );
}

const temuan = [];
for (const d of data) {
  if (d.ariaDisabled === 'true' && d.anchorHidup) {
    temuan.push(
      `${d.kunci} "${d.teks}": aria-disabled=true tapi href \`${d.href}\` masih menggulir halaman — kontradiktif`
    );
  }
  if (d.pending && !d.title) {
    temuan.push(`${d.kunci} "${d.teks}": pending tanpa title/alasan`);
  }
}

baris.push('', '## Temuan', '');
baris.push(temuan.length ? temuan.map((t) => `- ${t}`).join('\n') : '- (tidak ada)');

mkdirSync('.audit', { recursive: true });
writeFileSync('.audit/tautan-pending.md', baris.join('\n'), 'utf8');
console.log(`OK -> .audit/tautan-pending.md | tautan:${data.length} temuan:${temuan.length}`);
for (const t of temuan) console.log('  ' + t);
