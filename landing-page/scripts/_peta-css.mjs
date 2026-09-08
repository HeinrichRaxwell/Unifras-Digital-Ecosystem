// Peta CSS: daftar selector + hanya properti yang menyentuh warna.
// Tujuan: tahu persis kelas apa yang ada dan warna apa yang dipakainya,
// tanpa harus menarik 45KB CSS ke dalam konteks.
import { readFileSync, writeFileSync } from 'node:fs';

const src = readFileSync('src/styles.css', 'utf8');
const lines = src.split(/\r?\n/);

const WARNA = /(^|[^-\w])(color|background|background-color|background-image|border|border-color|border-top|border-bottom|border-left|border-right|outline|outline-color|fill|stroke|box-shadow|text-shadow|text-decoration-color|caret-color|accent-color|--[\w-]*(?:color|bg|line|text|brand|surface|canvas|ink|rail|shadow)[\w-]*)\s*:/;

const out = [];
const P = s => out.push(s);

// Bagi berdasarkan blok kurung kurawal sederhana (CSS ini tidak memakai nesting rumit).
let depth = 0;
let selBuf = '';
let selLine = 0;
const blok = [];
let cur = null;

for (let i = 0; i < lines.length; i++) {
  const raw = lines[i];
  const line = raw.replace(/\/\*.*?\*\//g, '');
  for (let c = 0; c < line.length; c++) {
    const ch = line[c];
    if (ch === '{') {
      depth++;
      if (depth === 1) {
        cur = { sel: selBuf.trim().replace(/\s+/g, ' '), start: selLine || i + 1, props: [] };
      } else if (cur) {
        // at-rule bersarang (mis. @media di dalam) — catat sebagai penanda
        cur.props.push({ line: i + 1, text: selBuf.trim().replace(/\s+/g, ' ') + ' {' });
      }
      selBuf = '';
      continue;
    }
    if (ch === '}') {
      depth--;
      if (depth === 0 && cur) { cur.end = i + 1; blok.push(cur); cur = null; }
      selBuf = '';
      continue;
    }
    if (ch === ';') {
      const d = selBuf.trim();
      if (cur && d && WARNA.test(d + ':')) {
        // sudah ditangkap lewat cek di bawah
      }
      if (cur && d) {
        if (WARNA.test(d.split(':')[0] + ':')) cur.props.push({ line: i + 1, text: d.replace(/\s+/g, ' ') });
      }
      selBuf = '';
      continue;
    }
    if (!selBuf && /\S/.test(ch)) selLine = i + 1;
    selBuf += ch;
  }
  if (selBuf && !/\S/.test(selBuf)) selBuf = '';
  else if (selBuf) selBuf += ' ';
}

P('# Peta selector src/styles.css');
P('');
P(`Total baris: ${lines.length} · blok top-level: ${blok.length}`);
P('');
P('## Blok yang MENYENTUH WARNA');
P('');
for (const b of blok) {
  if (!b.props.length) continue;
  P(`### ${b.start}-${b.end}  \`${b.sel}\``);
  for (const p of b.props) P(`- ${p.line}: \`${p.text}\``);
  P('');
}

P('## Blok tanpa properti warna (hanya nama + rentang)');
P('');
for (const b of blok) {
  if (b.props.length) continue;
  P(`- ${b.start}-${b.end} \`${b.sel}\``);
}

writeFileSync('.audit/css-map.md', out.join('\n'), 'utf8');
console.log('OK ->', out.length, 'baris,', blok.length, 'blok');
