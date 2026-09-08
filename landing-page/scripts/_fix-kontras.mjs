// Menentukan nilai pengganti untuk 5 kegagalan kontras yang ditemukan audit
// browser, plus inventaris pemakaian token yang terlibat supaya perubahan token
// tidak diam-diam merusak konteks lain.
//
// Akar masalah (dari .audit/layout-ux.md): sebelum repaint, `brand.blue` = #1E90FF
// (terang, aman di navy) dan section terang me-remap ke #1873CC. Setelah repaint
// gw set brand.blue = #3B4574 = NILAI YANG SAMA dengan remap terang, jadi remap
// jadi no-op dan semua pemakaian di latar GELAP (hero, worldmap) jatuh ke 2.04.
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'fs';

const hex = h => { const s = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(s.slice(i, i + 2), 16)); };
const lum = rgb => { const f = c => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }; return 0.2126 * f(rgb[0]) + 0.7152 * f(rgb[1]) + 0.0722 * f(rgb[2]); };
const rasio = (a, b) => { const L1 = lum(hex(a)), L2 = lum(hex(b)); return Math.round(((Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05)) * 100) / 100; };

// Latar yang dipakai di halaman
const NAVY = '#0A1128';       // hero, worldmap, kontak, footer
const NAVY_CARD = '#070C1C';  // input-dark, kartu di hero
const PUTIH = '#FFFFFF';
const MUTED = '#EEF3F8';
const WARN_SOFT = '#FFF6E6';
const BRAND100 = '#E1E5F0';

// Skala brand hasil repaint (dari tailwind.config.js)
const SKALA = {
  'brand-50': '#F4F5FA', 'brand-100': '#E1E5F0', 'brand-200': '#C2C9DF',
  'brand-300': '#96A0C6', 'brand-400': '#6B77A5', 'brand-500': '#3B4574',
  'brand-600': '#2F3A64', 'brand-700': '#252E52', 'brand-800': '#1B2340', 'brand-900': '#121834',
};

const L = ['# Kandidat perbaikan 5 kegagalan kontras', '', `Waktu: ${new Date().toISOString()}`, ''];

L.push('## 1+2. `brand-blue` / `.eyebrow` di latar GELAP (hero, #worldmap)');
L.push('Butuh >= 4.5 (teks 12px). Kandidat dari skala brand:\n');
L.push('| token | hex | vs #0A1128 | vs #070C1C | verdict 4.5 |');
L.push('|---|---|---|---|---|');
for (const [t, h] of Object.entries(SKALA)) {
  const a = rasio(h, NAVY), b = rasio(h, NAVY_CARD);
  L.push(`| ${t} | ${h} | ${a} | ${b} | ${a >= 4.5 && b >= 4.5 ? 'LOLOS' : 'gagal'} |`);
}
L.push('');
L.push('Catatan: nilai terang yang dipilih tetap harus LOLOS juga di latar terang');
L.push('kalau ada pemakaian tanpa remap. Cek balik ke #FFFFFF / #EEF3F8:\n');
L.push('| token | hex | vs #FFFFFF | vs #EEF3F8 |');
L.push('|---|---|---|---|');
for (const [t, h] of Object.entries(SKALA)) L.push(`| ${t} | ${h} | ${rasio(h, PUTIH)} | ${rasio(h, MUTED)} |`);

L.push('\n## 3. `.chip-amber` di latar TERANG (#bisnis "Paling Diminati")');
L.push(`- sekarang: #FFBF00 on #FFFFFF = ${rasio('#FFBF00', PUTIH)} (GAGAL)`);
for (const c of ['#B45309', '#92400E', '#7C2D12', '#8A5200']) {
  L.push(`- kandidat ${c}: on #FFFFFF = ${rasio(c, PUTIH)} | on #FFF6E6 = ${rasio(c, WARN_SOFT)}`);
}

L.push('\n## 4. `.btn-ghost` di latar TERANG (#bisnis "Hubungi Kami")');
L.push(`- sekarang teks #C2C9DF on #FFFFFF = ${rasio('#C2C9DF', PUTIH)} (GAGAL)`);
for (const c of ['#3B4574', '#2F3A64', '#252E52']) {
  L.push(`- kandidat teks ${c}: on #FFFFFF = ${rasio(c, PUTIH)} | on #EEF3F8 = ${rasio(c, MUTED)}`);
}
L.push('- border ghost di latar terang: #C2C9DF vs #FFFFFF hanya pembeda non-teks (butuh 3.0 utk UI): '
  + rasio('#C2C9DF', PUTIH) + ' -> kandidat #96A0C6 = ' + rasio('#96A0C6', PUTIH));

L.push('\n## 5. `.stage-note-icon` di luar `.stage-note` (build_circle)');
L.push(`- sekarang: #E1E5F0 on #FFF6E6 = ${rasio(BRAND100, WARN_SOFT)} (GAGAL)`);
L.push(`- target rule sudah ada (#B45309 on #FFF6E6 = ${rasio('#B45309', WARN_SOFT)}) tapi selector`);
L.push('  `.stage-note .stage-note-icon` tidak kena karena ikonnya bukan turunan `.stage-note`.');

// --- Inventaris pemakaian token yang mau diubah ---
L.push('\n## Inventaris pemakaian (agar perubahan token tidak merusak konteks lain)');
const files = readdirSync('public').filter(f => f.endsWith('.html')).map(f => 'public/' + f);
files.push('src/styles.css', 'tailwind.config.js', 'public/js/app.js');
const POLA = ['text-brand-blue', 'text-brand-slate', 'eyebrow', 'chip-amber', 'btn-ghost', 'stage-note-icon', 'border-brand-blue', 'bg-brand-blue'];
for (const p of POLA) {
  const hits = [];
  for (const f of files) {
    let s; try { s = readFileSync(f, 'utf8'); } catch { continue; }
    s.split(/\r?\n/).forEach((t, i) => { if (t.includes(p)) hits.push(`${f}:${i + 1}`); });
  }
  L.push(`- \`${p}\` -> ${hits.length} baris${hits.length ? ': ' + hits.slice(0, 14).join(', ') + (hits.length > 14 ? ` (+${hits.length - 14})` : '') : ''}`);
}

mkdirSync('.audit', { recursive: true });
writeFileSync('.audit/fix-kontras.md', L.join('\n'), 'utf8');
console.log('OK -> .audit/fix-kontras.md');
