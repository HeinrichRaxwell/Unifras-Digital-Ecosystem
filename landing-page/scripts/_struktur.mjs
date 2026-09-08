// Peta struktur index.html: setiap <section>/<footer> beserta id, kelas latar,
// rentang baris, dan heading di dalamnya. Dipakai untuk memutuskan di mana
// ScrollExpand dipasang tanpa menarik 66 KB HTML ke konteks.
import { readFileSync, writeFileSync, mkdirSync } from 'fs';

const file = process.argv[2] || 'public/index.html';
const baris = readFileSync(file, 'utf8').split(/\r?\n/);

const buka = [];
const blok = [];
baris.forEach((t, i) => {
  const no = i + 1;
  const m = t.match(/<(section|footer|main)\b([^>]*)>/);
  if (m) {
    const attr = m[2];
    const id = (attr.match(/id="([^"]+)"/) || [, ''])[1];
    const cls = (attr.match(/class="([^"]*)"/) || [, ''])[1];
    buka.push({ tag: m[1], id, cls, mulai: no, heading: [] });
  }
  const c = t.match(/<\/(section|footer|main)>/);
  if (c && buka.length) {
    const b = buka.pop();
    b.selesai = no;
    blok.push(b);
  }
  // heading dicatat ke blok terluar yang masih terbuka
  const h = t.match(/<h([1-3])\b[^>]*>(.*?)<\/h\1>/);
  if (h && buka.length) {
    const teks = h[2].replace(/<[^>]+>/g, '').trim().slice(0, 70);
    if (teks) buka[buka.length - 1].heading.push(`h${h[1]}:${teks}`);
  }
});
blok.sort((a, b) => a.mulai - b.mulai);

const L = [`# Struktur ${file}`, '', `Total baris: ${baris.length}`, ''];
for (const b of blok) {
  const latar = /section-light-muted/.test(b.cls) ? 'TERANG-MUTED'
    : /section-light/.test(b.cls) ? 'TERANG'
    : /section-dark|bg-brand-9|bg-brand-8/.test(b.cls) ? 'GELAP' : '—';
  L.push(`## <${b.tag}> ${b.id ? '#' + b.id : '(tanpa id)'} — baris ${b.mulai}–${b.selesai} (${b.selesai - b.mulai + 1} baris) [${latar}]`);
  L.push(`- class: \`${b.cls || '(kosong)'}\``);
  if (b.heading.length) L.push(`- heading: ${b.heading.join(' | ')}`);
  L.push('');
}
mkdirSync('.audit', { recursive: true });
writeFileSync('.audit/struktur.md', L.join('\n'), 'utf8');
console.log(`OK -> .audit/struktur.md | ${blok.length} blok`);
