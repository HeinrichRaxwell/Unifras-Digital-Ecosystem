/* Menarik keluar copywriting yang paling terlihat (eyebrow, judul, tombol,
   label) supaya bisa dinilai kualitasnya, bukan cuma dicek kata terlarangnya. */
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';

const PUB = new URL('../public/', import.meta.url).pathname.replace(/^\//, '');

const bersih = (s) =>
  s
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();

const halaman = (await readdir(PUB)).filter((f) => f.endsWith('.html')).sort();

for (const f of halaman) {
  const html = await readFile(path.join(PUB, f), 'utf8');
  const body = (html.match(/<body[\s\S]*<\/body>/i) || [''])[0];

  const ambil = (re) =>
    [...body.matchAll(re)].map((m) => bersih(m[1])).filter((t) => t && t.length < 220);

  const eyebrow = ambil(/class="[^"]*\beyebrow\b[^"]*"[^>]*>([\s\S]*?)</g);
  const h1 = ambil(/<h1[^>]*>([\s\S]*?)<\/h1>/g);
  const h2 = ambil(/<h2[^>]*>([\s\S]*?)<\/h2>/g);
  const h3 = ambil(/<h3[^>]*>([\s\S]*?)<\/h3>/g);
  const tombol = [
    ...ambil(/<button[^>]*>([\s\S]*?)<\/button>/g),
    ...ambil(/<a[^>]*class="[^"]*\bbtn-[^"]*"[^>]*>([\s\S]*?)<\/a>/g),
  ];

  console.log(`\n===== ${f} =====`);
  if (eyebrow.length) console.log('  EYEBROW : ' + eyebrow.join(' | '));
  if (h1.length) console.log('  H1      : ' + h1.join(' | '));
  if (h2.length) console.log('  H2      : ' + h2.join(' | '));
  if (h3.length) console.log('  H3      : ' + h3.slice(0, 12).join(' | '));
  if (tombol.length) console.log('  TOMBOL  : ' + [...new Set(tombol)].join(' | '));
}
