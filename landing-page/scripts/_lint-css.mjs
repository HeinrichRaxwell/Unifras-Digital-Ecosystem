import fs from 'node:fs';

const s = fs.readFileSync(process.argv[2] || 'src/styles.css', 'utf8');
const lines = s.split('\n');
let depth = 0;
let inComment = false;

lines.forEach((line, i) => {
  const n = i + 1;
  let rest = line;

  // lacak komentar blok
  while (rest.length) {
    if (inComment) {
      const e = rest.indexOf('*/');
      if (e < 0) { rest = ''; break; }
      inComment = false;
      rest = rest.slice(e + 2);
    } else {
      const o = rest.indexOf('/*');
      if (o < 0) break;
      const code = rest.slice(0, o);
      depth += (code.match(/{/g) || []).length - (code.match(/}/g) || []).length;
      inComment = true;
      rest = rest.slice(o + 2);
    }
  }

  if (inComment) return;

  // cek baris di luar komentar: teks bebas tanpa tanda CSS
  const t = rest.trim();
  if (!t) return;
  const looksCss =
    /[{}:;]/.test(t) || t.startsWith('@') || t.startsWith('.') ||
    t.startsWith('#') || t.startsWith('*') || t.endsWith(',') || t.startsWith(')');
  if (!looksCss) console.log(`L${n}: TEKS BEBAS -> ${t.slice(0, 80)}`);

  depth += (rest.match(/{/g) || []).length - (rest.match(/}/g) || []).length;
});

console.log(`\nbrace depth akhir: ${depth} (harus 0), komentar terbuka: ${inComment}`);
