// Verifikasi skala brand final + cetak blok siap tempel untuk tailwind.config.js.
// Gate: kalau ada peran yang gagal target kontrasnya, exit 1 — jangan sampai
// skala dipakai lalu ketahuan gagal di Lighthouse.
import { writeFileSync } from 'node:fs';

const srgb = c => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
const lum = hex => {
  const h = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  return 0.2126 * srgb(r) + 0.7152 * srgb(g) + 0.0722 * srgb(b);
};
const K = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

// Skala brand: satu keluarga hue ~226-229 deg. Ujung tergelap = #0A1128, navy
// yang sudah jadi identitas UNIFRAS (hue 225.8 deg, praktis sekeluarga dengan
// #3B4574 di 229.3 deg) sehingga hero/footer tidak perlu ganti karakter.
// Inti #3B4574 duduk di 600 supaya masih ada dua langkah lebih gelap untuk
// hover/active tombol.
const B = {
  50: '#F2F4F9',
  100: '#E1E5F0',
  200: '#C2C9DF',
  300: '#96A0C6',
  400: '#6D79A8',
  500: '#4F5A8C',
  600: '#3B4574', // <- warna inti dari founder
  700: '#2A3358',
  800: '#1E2749',
  900: '#141C38',
  950: '#0A1128'  // <- navy identitas, hero + footer
};

const NETRAL = {
  canvas: '#F7F9FC',
  card: '#FFFFFF',
  muted: '#EEF3F8',
  line: '#D8E1EC',
  strong: '#0A1128',
  body: '#334155',
  // #64748B (slate-500) GAGAL AA di latar #EEF3F8 (4.26) dan #E1E5F0 (3.78) —
  // dua latar yang benar-benar dipakai section muted & kartu rencana.
  // Diganti #5A6180: hue sekeluarga brand (229 deg), lolos AA di keempat latar
  // terang, dan masih 6.08 vs body 10.35 sehingga hierarkinya tetap terbaca.
  dim: '#5A6180'
};

const AMBER = '#FFBF00';

// Peran -> [fg, bg, minimum]. 4.5 = teks normal, 3.0 = teks besar / komponen grafis.
const PERAN = [
  ['CTA: putih di brand-600', '#FFFFFF', B[600], 4.5],
  ['CTA hover: putih di brand-700', '#FFFFFF', B[700], 4.5],
  ['CTA active: putih di brand-800', '#FFFFFF', B[800], 4.5],
  ['Teks aksi brand-600 di kartu putih', B[600], NETRAL.card, 4.5],
  ['Teks aksi brand-600 di canvas', B[600], NETRAL.canvas, 4.5],
  ['Teks aksi brand-600 di muted', B[600], NETRAL.muted, 4.5],
  ['Hover teks aksi brand-800 di putih', B[800], NETRAL.card, 4.5],
  ['Judul di terang', NETRAL.strong, NETRAL.card, 4.5],
  ['Judul di canvas', NETRAL.strong, NETRAL.canvas, 4.5],
  ['Body di terang', NETRAL.body, NETRAL.card, 4.5],
  ['Body di canvas', NETRAL.body, NETRAL.canvas, 4.5],
  ['Body di muted', NETRAL.body, NETRAL.muted, 4.5],
  ['Redup di terang', NETRAL.dim, NETRAL.card, 4.5],
  ['Redup di canvas', NETRAL.dim, NETRAL.canvas, 4.5],
  ['Redup di muted', NETRAL.dim, NETRAL.muted, 4.5],
  ['Redup di brand-100 (kartu rencana)', NETRAL.dim, B[100], 4.5],
  ['Body di brand-100', NETRAL.body, B[100], 4.5],
  ['Judul di brand-100', NETRAL.strong, B[100], 4.5],
  ['Aksi brand-600 di brand-100', B[600], B[100], 4.5],
  ['Aksi brand-600 di brand-50', B[600], B[50], 4.5],
  ['Putih di hero brand-950', '#FFFFFF', B[950], 4.5],
  ['Teks redup hero: brand-200', B[200], B[950], 4.5],
  ['Aksen hero: brand-300', B[300], B[950], 4.5],
  ['Aksen di kartu hero brand-900', B[300], B[900], 4.5],
  ['Body hero di kartu brand-900', B[200], B[900], 4.5],
  ['Amber penanda di brand-950', AMBER, B[950], 3.0],
  ['Amber penanda di brand-900', AMBER, B[900], 3.0],
  ['Garis brand-800 di brand-950 (grafis)', B[800], B[950], 1.0],
  ['Sukses di terang', '#15803D', NETRAL.card, 4.5],
  ['Sukses di bg sukses', '#15803D', '#EAF7EE', 4.5],
  ['Warning di terang', '#B45309', NETRAL.card, 4.5],
  ['Warning di bg warning', '#B45309', '#FFF6E6', 4.5],
  ['Fokus ring brand-600 di canvas (grafis)', B[600], NETRAL.canvas, 3.0],
  ['Fokus ring brand-300 di brand-950 (grafis)', B[300], B[950], 3.0]
];

const baris = [];
let gagal = 0;
for (const [nama, f, b, min] of PERAN) {
  const r = K(f, b);
  const ok = r >= min;
  if (!ok) gagal++;
  baris.push(`${ok ? 'OK  ' : 'GAGAL'} ${r.toFixed(2).padStart(6)} (min ${min})  ${nama}  ${f} / ${b}`);
}

console.log('=== skala brand ===');
for (const [k, v] of Object.entries(B)) {
  console.log(`brand-${k.padEnd(3)} ${v}  vs putih ${K(v, '#FFFFFF').toFixed(2).padStart(6)}  vs brand-950 ${K(v, B[950]).toFixed(2).padStart(6)}`);
}
console.log('\n=== peran ===');
console.log(baris.join('\n'));
console.log(`\nGAGAL: ${gagal}`);

const blok = Object.entries(B).map(([k, v]) => `          ${k}: '${v}',`).join('\n');
writeFileSync('.audit/skala-brand.txt', `brand: {\n${blok}\n        },\n`, 'utf8');

if (gagal) process.exit(1);
