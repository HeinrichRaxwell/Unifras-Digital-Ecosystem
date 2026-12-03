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
 await writeFile(new URL(slug+'.html',out),`${head(title+' - UNIFRAS',description,'/'+slug)}${header('legal')}<main id="main" tabindex="-1" class="site-width policy-page"><nav class="breadcrumbs" aria-label="Jejak navigasi"><a href="/">Beranda</a><span>/</span><a href="/kebijakan">Pusat kebijakan</a><span>/</span><span>${esc(title)}</span></nav><div class="policy-heading"><h1>${esc(title)}</h1><p>${description}</p><p class="field-hint">Terakhir diperbarui: ${slug === 'kebijakan-privasi' ? '3 Desember 2026' : '10 Agustus 2026'}</p></div><div class="legal-layout"><aside class="legal-toc"><strong>Dalam dokumen ini</strong><nav aria-label="Daftar isi ${esc(title)}">${toc}<a href="/kebijakan">Semua kebijakan ${arrow}</a></nav></aside><article class="legal-prose">${prose}</article></div></main>${footer()}`);
}
await writeFile(new URL('kebijakan.html',out),`${head('Pusat kebijakan - UNIFRAS','Dokumen privasi, syarat penggunaan dan kebijakan pengembalian dana UNIFRAS.','/kebijakan')}${header('legal')}<main id="main" tabindex="-1" class="site-width policy-page"><nav class="breadcrumbs" aria-label="Jejak navigasi"><a href="/">Beranda</a><span>/</span><span>Pusat kebijakan</span></nav><div class="policy-heading"><h1>Kebijakan dan ketentuan.</h1><p>Pelajari bagaimana layanan kami digunakan, data Anda dikelola, serta pengembalian dana ditangani.</p></div><section class="policy-band"><div><h2>Temukan dokumen yang Anda perlukan.</h2><p>Kebijakan privasi membahas data pribadi. Syarat penggunaan mengatur penggunaan layanan, sedangkan kebijakan refund menjelaskan transaksi dan pengembalian dana. Baca bersama status serta ketentuan khusus produk yang Anda gunakan.</p></div></section><div class="policy-directory">${pages.map(([slug,title,description],i)=>`<a href="/${slug}"><h2>${esc(title)}</h2><p>${description}</p><span class="text-link">Baca dokumen ${arrow}</span></a>`).join('')}</div><p class="policy-contact">Ada hal yang ingin ditanyakan mengenai dokumen ini?<br>Hubungi <a href="mailto:support@unifras.com">support@unifras.com</a> atau kunjungi <a href="/contact">halaman kontak</a>.</p></main>${footer()}`);
console.log('Built 3 published legal documents and policy hub; policy wording preserved.');
