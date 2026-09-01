/* Mencari varian biru yang lolos WCAG AA untuk teks putih, dengan hue Stitch
   (#1E90FF) dipertahankan. Rasio yang dibutuhkan: 4.5 untuk teks normal. */
const lin = (c) => {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const rasio = (a, b) => {
  const [t, r] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (t + 0.05) / (r + 0.05);
};
const hex = ([r, g, b]) => '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0').toUpperCase()).join('');
const PUTIH = [255, 255, 255];
const NAVY = [0x0a, 0x11, 0x28];
const BIRU = [0x1e, 0x90, 0xff];
const AMBER = [0xff, 0xbf, 0x00];

console.log('=== keadaan sekarang ===');
console.log('putih di atas #1E90FF :', rasio(PUTIH, BIRU).toFixed(2), '(butuh 4.5)');
console.log('navy  di atas #1E90FF :', rasio(NAVY, BIRU).toFixed(2));
console.log('navy  di atas #FFBF00 :', rasio(NAVY, AMBER).toFixed(2));
console.log('putih di atas #0A1128 :', rasio(PUTIH, NAVY).toFixed(2));

/* Gelapkan biru sepanjang garis menuju hitam; hue & saturasi relatif terjaga. */
console.log('\n=== biru digelapkan (putih di atasnya) ===');
for (let f = 100; f >= 50; f -= 5) {
  const c = BIRU.map((v) => Math.round((v * f) / 100));
  const r = rasio(PUTIH, c);
  console.log(`  ${String(f).padStart(3)}%  ${hex(c)}  rasio ${r.toFixed(2)}  ${r >= 4.5 ? 'LULUS AA' : ''}`);
}

/* Kandidat yang mempertahankan kecerahan biru penuh di kanal biru. */
console.log('\n=== kandidat manual ===');
for (const c of [
  [0x0b, 0x6f, 0xd6],
  [0x0d, 0x6e, 0xe0],
  [0x10, 0x6b, 0xd8],
  [0x00, 0x6a, 0xd6],
  [0x15, 0x65, 0xc0],
  [0x0f, 0x62, 0xcc],
]) {
  console.log(`  ${hex(c)}  putih=${rasio(PUTIH, c).toFixed(2)}  ${rasio(PUTIH, c) >= 4.5 ? 'LULUS' : 'gagal'}`);
}
