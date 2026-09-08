// Bangun skala warna dari satu warna inti #3B4574 lalu VERIFIKASI kontrasnya.
// Tujuan: tidak ada satu pun kombinasi teks/latar yang dipakai di halaman
// berada di bawah WCAG AA. Kalau ada, script ini yang harus gagal, bukan
// pengguna yang menemukannya nanti.

const hex2rgb = (h) => {
  const s = h.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16));
};
const rgb2hex = (r, g, b) =>
  '#' + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');

const lin = (c) => {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
};
const lum = (hex) => {
  const [r, g, b] = hex2rgb(hex);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};
const ratio = (a, b) => {
  const la = lum(a);
  const lb = lum(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
};

// --- RGB <-> HSL ---
const rgb2hsl = (r, g, b) => {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (!d) return [0, 0, l];
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h;
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
  else if (max === g) h = ((b - r) / d + 2) / 6;
  else h = ((r - g) / d + 4) / 6;
  return [h * 360, s, l];
};
const hsl2rgb = (h, s, l) => {
  h = ((h % 360) + 360) % 360 / 360;
  if (!s) { const v = l * 255; return [v, v, v]; }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const f = (t) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255];
};

const CORE = '#3B4574';
const [H, S, L] = rgb2hsl(...hex2rgb(CORE));
console.log(`CORE ${CORE}  =>  hsl(${H.toFixed(1)}, ${(S * 100).toFixed(1)}%, ${(L * 100).toFixed(1)}%)`);
console.log(`luminance ${lum(CORE).toFixed(5)}  |  vs putih ${ratio(CORE, '#FFFFFF').toFixed(2)}:1\n`);

// Skala: hue dijaga persis (H=229.5). Saturasi DINAIKKAN agresif di ujung gelap
// — kalau tidak, L rendah membuat warna meluncur ke hitam netral dan tema
// "biru + putih" kehilangan birunya. Di ujung terang saturasi diturunkan supaya
// tidak jadi lavender.
const step = (l, sMul = 1) => rgb2hex(...hsl2rgb(H, Math.min(1, S * sMul), l));

const scale = {
  'brand-950': step(0.135, 1.52),
  'brand-900': step(0.175, 1.42),
  'brand-800': step(0.225, 1.28),
  'brand-700': step(0.278, 1.12),
  'brand-600': CORE,
  'brand-500': step(0.44, 0.95),
  'brand-400': step(0.56, 0.85),
  'brand-300': step(0.7, 0.72),
  'brand-200': step(0.83, 0.6),
  'brand-100': step(0.915, 0.5),
  'brand-50': step(0.965, 0.42),
};

console.log('=== SKALA ===');
for (const [k, v] of Object.entries(scale)) {
  console.log(k.padEnd(11), v, ' putih:', ratio(v, '#FFFFFF').toFixed(2).padStart(5), ' vs brand-950:', ratio(v, scale['brand-950']).toFixed(2));
}

// Netral: sedikit condong ke hue brand supaya satu keluarga, bukan abu-abu murni.
const neutral = {
  canvas: rgb2hex(...hsl2rgb(H, 0.28, 0.975)),
  'surface-card': '#FFFFFF',
  'surface-muted': rgb2hex(...hsl2rgb(H, 0.3, 0.945)),
  line: rgb2hex(...hsl2rgb(H, 0.22, 0.88)),
  'line-strong': rgb2hex(...hsl2rgb(H, 0.2, 0.8)),
};
console.log('\n=== NETRAL ===');
for (const [k, v] of Object.entries(neutral)) console.log(k.padEnd(14), v);

// Teks
const text = {
  'text-strong': scale['brand-950'],
  'text-body': rgb2hex(...hsl2rgb(H, 0.16, 0.34)),
  'text-muted': rgb2hex(...hsl2rgb(H, 0.13, 0.46)),
};
console.log('\n=== TEKS di atas canvas & putih ===');
for (const [k, v] of Object.entries(text)) {
  console.log(k.padEnd(13), v, ' putih:', ratio(v, '#FFFFFF').toFixed(2).padStart(5), ' canvas:', ratio(v, neutral.canvas).toFixed(2).padStart(5), ' muted:', ratio(v, neutral['surface-muted']).toFixed(2));
}

// Teks di atas permukaan gelap
console.log('\n=== TEKS di atas brand-950 / brand-900 ===');
const onDark = {
  white: '#FFFFFF',
  'brand-100': scale['brand-100'],
  'brand-200': scale['brand-200'],
  'brand-300': scale['brand-300'],
  'brand-400': scale['brand-400'],
};
for (const [k, v] of Object.entries(onDark)) {
  console.log(k.padEnd(11), v, ' vs 950:', ratio(v, scale['brand-950']).toFixed(2).padStart(5), ' vs 900:', ratio(v, scale['brand-900']).toFixed(2).padStart(5), ' vs 800:', ratio(v, scale['brand-800']).toFixed(2));
}

// Semantik state — dipertahankan maknanya, hue diselaraskan agar tidak norak.
const state = {
  success: '#15803D',
  'success-soft': '#E9F6EE',
  'success-ink': '#0F5C2E',
  warning: '#B45309',
  'warning-soft': '#FDF3E3',
  danger: '#B42318',
  'danger-soft': '#FDECEA',
};
console.log('\n=== STATE ===');
console.log('success di soft :', ratio(state['success-ink'], state['success-soft']).toFixed(2));
console.log('warning di soft :', ratio(state.warning, state['warning-soft']).toFixed(2));
console.log('danger  di soft :', ratio(state.danger, state['danger-soft']).toFixed(2));
console.log('success di putih:', ratio(state.success, '#FFFFFF').toFixed(2));

// CTA: cek mana yang layak memuat teks putih (butuh >= 4.5)
console.log('\n=== KELAYAKAN CTA (teks putih) ===');
for (const [k, v] of Object.entries(scale)) {
  const r = ratio(v, '#FFFFFF');
  if (r >= 4.5) console.log('OK  ', k.padEnd(11), v, r.toFixed(2));
}

// GATE: kombinasi yang benar-benar dipakai halaman harus lolos.
const checks = [
  ['CTA putih di brand-600', '#FFFFFF', scale['brand-600'], 4.5],
  ['CTA putih di brand-700 (hover)', '#FFFFFF', scale['brand-700'], 4.5],
  ['link brand-600 di putih', scale['brand-600'], '#FFFFFF', 4.5],
  ['link brand-600 di canvas', scale['brand-600'], neutral.canvas, 4.5],
  ['link brand-600 di surface-muted', scale['brand-600'], neutral['surface-muted'], 4.5],
  ['heading text-strong di canvas', text['text-strong'], neutral.canvas, 4.5],
  ['body text-body di canvas', text['text-body'], neutral.canvas, 4.5],
  ['muted text-muted di canvas', text['text-muted'], neutral.canvas, 4.5],
  ['muted text-muted di surface-muted', text['text-muted'], neutral['surface-muted'], 4.5],
  ['putih di brand-950 (hero)', '#FFFFFF', scale['brand-950'], 4.5],
  ['brand-200 di brand-950', scale['brand-200'], scale['brand-950'], 4.5],
  ['brand-300 di brand-950', scale['brand-300'], scale['brand-950'], 4.5],
  ['brand-300 di brand-900', scale['brand-300'], scale['brand-900'], 4.5],
  ['brand-200 di brand-800', scale['brand-200'], scale['brand-800'], 4.5],
  ['amber di brand-950', '#FFBF00', scale['brand-950'], 4.5],
  ['success-ink di success-soft', state['success-ink'], state['success-soft'], 4.5],
  ['warning di warning-soft', state.warning, state['warning-soft'], 4.5],
  ['danger di danger-soft', state.danger, state['danger-soft'], 4.5],
];

console.log('\n=== GATE AA ===');
let fail = 0;
for (const [name, fg, bg, min] of checks) {
  const r = ratio(fg, bg);
  const ok = r >= min;
  if (!ok) fail++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name.padEnd(34)} ${r.toFixed(2).padStart(6)}  (min ${min})`);
}
console.log(fail ? `\n${fail} KOMBINASI GAGAL — perbaiki skala dulu.` : '\nSemua kombinasi lolos AA.');

// Keluarkan sebagai JSON supaya dipakai generator token, bukan disalin tangan.
const out = { core: CORE, scale, neutral, text, state };
console.log('\n=== JSON ===');
console.log(JSON.stringify(out, null, 2));
