/** Published policy snapshots are canonical. Vault imports require editorial review. */
import { readFile, writeFile } from 'node:fs/promises';
import { head, header, footer, esc, arrow } from '../src/site-layout.mjs';
const pages = [
 ['kebijakan-privasi','Kebijakan Privasi','Cara kami mengumpulkan, menggunakan dan menjaga informasi pribadi Anda.'],
 ['syarat-ketentuan','Syarat & Ketentuan','Hak, tanggung jawab dan ketentuan penggunaan layanan UNIFRAS.'],
 ['kebijakan-refund','Kebijakan Refund','Ketentuan pembatalan transaksi dan pengembalian dana pada layanan UNIFRAS.'],
];
const out = new URL('../public/',import.meta.url);
for (const [slug,title,description] of pages) {
 const prose = await readFile(new URL('../src/legal/'+slug+'.html',import.meta.url),'utf8');
 const headings = [...prose.matchAll(/<h2[^>]*id="([^"]+)"[^>]*>([\s\S]*?)<\/h2>/g)];
 const toc = headings.map(m=>`<a href="#${esc(m[1])}">${m[2].replace(/<[^>]*>/g,'')}</a>`).join('');
 await writeFile(new URL(slug+'.html',out),`${head(title+' - UNIFRAS',description,'/'+slug)}${header()}<main id="main" tabindex="-1" class="site-width policy-page"><nav class="breadcrumbs" aria-label="Jejak navigasi"><a href="/">Beranda</a><span>/</span><a href="/kebijakan">Pusat kebijakan</a><span>/</span><span>${esc(title)}</span></nav><div class="policy-heading"><p class="eyebrow">KEBIJAKAN & KETENTUAN</p><h1>${esc(title)}</h1><p>${description}</p><p class="field-hint">Terakhir diperbarui: 10 Agustus 2026</p></div><div class="legal-layout"><aside class="legal-toc"><strong>Dalam dokumen ini</strong><nav aria-label="Daftar isi ${esc(title)}">${toc}<a href="/kebijakan">Semua kebijakan ${arrow}</a></nav></aside><article class="legal-prose">${prose}</article></div></main>${footer()}`);
}
await writeFile(new URL('kebijakan.html',out),`${head('Pusat kebijakan - UNIFRAS','Dokumen privasi, syarat penggunaan dan kebijakan pengembalian dana UNIFRAS.','/kebijakan')}${header()}<main id="main" tabindex="-1" class="site-width policy-page"><nav class="breadcrumbs" aria-label="Jejak navigasi"><a href="/">Beranda</a><span>/</span><span>Pusat kebijakan</span></nav><div class="policy-heading"><p class="eyebrow">TRANSPARANSI & LAYANAN</p><h1>Informasi yang jelas.<br>Keputusan yang tenang.</h1><p>Pelajari bagaimana layanan kami digunakan, data Anda dikelola, serta pengembalian dana ditangani.</p></div><div class="policy-directory">${pages.map(([slug,title,description],i)=>`<a href="/${slug}"><span class="eyebrow">0${i+1} / DOKUMEN</span><h2>${esc(title)}</h2><p>${description}</p><span class="text-link">Baca dokumen ${arrow}</span></a>`).join('')}</div><p class="policy-contact">Ada hal yang ingin ditanyakan mengenai dokumen ini?<br>Hubungi <a href="mailto:support@unifras.com">support@unifras.com</a> atau kunjungi <a href="/contact">halaman kontak</a>.</p></main>${footer()}`);
console.log('Built 3 published legal documents and policy hub; policy wording preserved.');
