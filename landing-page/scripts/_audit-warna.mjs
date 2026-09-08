// Audit warna + struktur landing page.
// Hasil DITULIS ke .audit/laporan-warna.md supaya bisa dibaca lewat read_file
// (stdout terminal di mesin ini tidak selalu kembali utuh).
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';

const FILES = [
  'tailwind.config.js',
  'src/styles.css',
  'public/index.html',
  'public/about.html',
  'public/produk-berita.html',
  'public/produk-market.html',
  'public/kebijakan-privasi.html',
  'public/syarat-ketentuan.html',
  'public/kebijakan-refund.html',
  'public/js/app.js',
  'public/js/globe.js',
  'scripts/build-brief.mjs',
  'scripts/build-penanda.mjs',
  'server.js'
];

/* ---------- kontras WCAG ---------- */
const srgb = c => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
const lum = hex => {
  const h = hex.replace('#', '');
  const f = h.length === 3 ? h.split('').map(x => x + x).join('') : h.slice(0, 6);
  const [r, g, b] = [0, 2, 4].map(i => parseInt(f.slice(i, i + 2), 16) / 255);
  return 0.2126 * srgb(r) + 0.7152 * srgb(g) + 0.0722 * srgb(b);
};
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};
const nilai = r => (r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : r >= 3 ? 'AA-besar' : 'GAGAL');

/* ---------- skala brand baru ---------- */
const SKALA = {
  50: '#F3F5FB', 100: '#E4E9F5', 200: '#C9D2E9', 300: '#A3B0D5', 400: '#7684B3',
  500: '#515D8E', 600: '#3B4574', 700: '#323A61', 800: '#272E4D', 900: '#1C2137', 950: '#121625'
};

const out = [];
const P = s => out.push(s);

P('# Audit warna landing page UNIFRAS');
P('');
P('## 1. Skala brand baru dari #3B4574 (hue dijaga ~229 deg)');
P('');
P('| token | hex | vs putih | nilai | vs #F7F9FC | vs brand-900 #1C2137 | nilai |');
P('|---|---|---|---|---|---|---|');
for (const [k, v] of Object.entries(SKALA)) {
  const a = ratio(v, '#FFFFFF'), b = ratio(v, '#F7F9FC'), c = ratio(v, '#1C2137');
  P(`| ${k} | \`${v}\` | ${a.toFixed(2)} | ${nilai(a)} | ${b.toFixed(2)} | ${c.toFixed(2)} | ${nilai(c)} |`);
}

P('');
P('## 2. Pasangan yang benar-benar dipakai di halaman');
P('');
const PASANG = [
  ['teks utama di terang', '#0A1128', '#FFFFFF'],
  ['teks utama di terang (canvas)', '#0A1128', '#F7F9FC'],
  ['teks body di terang', '#334155', '#FFFFFF'],
  ['teks redup di terang', '#64748B', '#FFFFFF'],
  ['brand-600 sbg teks di putih', '#3B4574', '#FFFFFF'],
  ['brand-600 sbg teks di canvas', '#3B4574', '#F7F9FC'],
  ['brand-600 sbg teks di surface-muted', '#3B4574', '#EEF3F8'],
  ['putih di tombol brand-600', '#FFFFFF', '#3B4574'],
  ['putih di tombol hover brand-700', '#FFFFFF', '#323A61'],
  ['putih di hero brand-900', '#FFFFFF', '#1C2137'],
  ['brand-300 sbg teks redup di hero', '#A3B0D5', '#1C2137'],
  ['brand-200 sbg teks redup di hero', '#C9D2E9', '#1C2137'],
  ['amber penanda di hero', '#FFBF00', '#1C2137'],
  ['sukses di terang', '#15803D', '#FFFFFF'],
  ['sukses di bg sukses', '#15803D', '#EAF7EE'],
  ['warning di terang', '#B45309', '#FFFFFF'],
  ['warning di bg warning', '#B45309', '#FFF6E6'],
  ['garis #D8E1EC di putih (non-teks)', '#D8E1EC', '#FFFFFF'],
  ['LAMA blue-700 di putih', '#1873CC', '#FFFFFF'],
  ['LAMA blue-500 di putih', '#1E90FF', '#FFFFFF']
];
P('| pasangan | fg | bg | rasio | nilai |');
P('|---|---|---|---|---|');
for (const [n, f, b] of PASANG) {
  const r = ratio(f, b);
  P(`| ${n} | \`${f}\` | \`${b}\` | ${r.toFixed(2)} | ${nilai(r)} |`);
}

/* ---------- inventaris ---------- */
P('');
P('## 3. Inventaris hex per berkas');
P('');
const semuaHex = new Map();
const ada = [];
for (const f of FILES) {
  if (!existsSync(f)) continue;
  ada.push(f);
  const t = readFileSync(f, 'utf8');
  const hit = t.match(/#[0-9a-fA-F]{3}(?:[0-9a-fA-F]{3}(?:[0-9a-fA-F]{2})?)?\b/g) || [];
  const per = new Map();
  for (const h of hit) {
    const k = h.toUpperCase();
    per.set(k, (per.get(k) || 0) + 1);
    if (!semuaHex.has(k)) semuaHex.set(k, new Set());
    semuaHex.get(k).add(f);
  }
  if (!per.size) continue;
  const list = [...per.entries()].sort((a, b) => b[1] - a[1]).map(([h, n]) => `${h}x${n}`).join(' ');
  P(`- **${f}** -> ${list}`);
}
P('');
P(`Berkas hilang: ${FILES.filter(f => !existsSync(f)).join(', ') || '(tidak ada)'}`);

P('');
P('## 4. Hex unik -> berkas mana saja (target repaint)');
P('');
for (const [h, set] of [...semuaHex.entries()].sort()) {
  P(`- \`${h}\` : ${[...set].join(', ')}`);
}

P('');
P('## 5. Pemakaian token warna Tailwind');
P('');
const TOK = /\b(?:text|bg|border|from|via|to|ring|fill|stroke|decoration|divide|shadow|outline|accent|caret|placeholder)-(?:brand-[a-z0-9]+|blue-\d{2,3}|slate-\d{2,3}|sky-\d{2,3}|indigo-\d{2,3})(?:\/(?:\d{1,3}|\[[^\]]+\]))?/g;
for (const f of ada) {
  const t = readFileSync(f, 'utf8');
  const hit = t.match(TOK) || [];
  if (!hit.length) continue;
  const per = new Map();
  for (const h of hit) per.set(h, (per.get(h) || 0) + 1);
  P(`- **${f}** -> ` + [...per.entries()].sort((a, b) => b[1] - a[1]).map(([h, n]) => `${h}x${n}`).join(' '));
}

P('');
P('## 6. Struktur index.html (section / landmark)');
P('');
const html = readFileSync('public/index.html', 'utf8').split(/\r?\n/);
html.forEach((l, i) => {
  const m = l.match(/<(section|header|footer|main|nav)\b[^>]*>/);
  if (m) {
    const id = (l.match(/id="([^"]+)"/) || [])[1] || '-';
    const cls = (l.match(/class="([^"]*)"/) || [])[1] || '';
    P(`- ${String(i + 1).padStart(4)} <${m[1]}> id=${id} class="${cls.slice(0, 110)}"`);
  }
});

P('');
P('## 7. CSP di server.js');
P('');
const srv = readFileSync('server.js', 'utf8').split(/\r?\n/);
srv.forEach((l, i) => {
  if (/Content-Security-Policy|style-src|script-src|default-src|img-src|connect-src/.test(l)) {
    P(`- ${i + 1}: ${l.trim().slice(0, 200)}`);
  }
});

P('');
P('## 8. Aset media di public/');
P('');
import { readdirSync, statSync } from 'node:fs';
const walk = d => {
  let r = [];
  let e = [];
  try { e = readdirSync(d, { withFileTypes: true }); } catch { return r; }
  for (const x of e) {
    if (x.name === 'node_modules') continue;
    const p = `${d}/${x.name}`;
    if (x.isDirectory()) r = r.concat(walk(p));
    else if (/\.(jpg|jpeg|png|webp|avif|svg|mp4|webm|gif)$/i.test(x.name)) r.push(`${p} (${statSync(p).size} B)`);
  }
  return r;
};
const aset = walk('public');
P(aset.length ? aset.map(a => `- ${a}`).join('\n') : '- TIDAK ADA aset media sama sekali.');

if (!existsSync('.audit')) mkdirSync('.audit');
writeFileSync('.audit/laporan-warna.md', out.join('\n'), 'utf8');
console.log('OK ->', out.length, 'baris');
