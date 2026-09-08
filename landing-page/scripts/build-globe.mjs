/* Memaket src/globe/globe.js menjadi public/js/globe.js dengan esbuild.

   Halaman ini tidak punya bundler di runtime dan CSP-nya script-src 'self',
   jadi three.js + d3-geo tidak bisa diimpor dari CDN maupun lewat import map.
   esbuild menggabungkan semuanya jadi satu berkas milik sendiri, dan
   tree-shaking membuang bagian three yang tidak dipakai. */
import { build } from 'esbuild';
import { statSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { readFileSync } from 'node:fs';

const KELUARAN = 'public/js/globe.js';

const hasil = await build({
  entryPoints: ['src/globe/globe.js'],
  outfile: KELUARAN,
  bundle: true,
  format: 'esm',
  target: ['es2020'],
  minify: true,
  // Source map eksternal: satu-satunya audit Lighthouse yang masih gagal
  // adalah valid-source-maps untuk globe.js (542 KB minified). Tanpa map,
  // stack trace error three.js di produksi tidak bisa dibaca sama sekali.
  sourcemap: true,
  legalComments: 'none',
  logLevel: 'warning',
  metafile: true,
});

const kb = statSync(KELUARAN).size / 1024;
const gz = gzipSync(readFileSync(KELUARAN)).length / 1024;
console.log(`globe.js: ${kb.toFixed(0)} KB (${gz.toFixed(0)} KB gzip)`);

/* Ambang supaya berkas ini tidak diam-diam membengkak saat impor bertambah. */
const BATAS_GZIP_KB = 220;
if (gz > BATAS_GZIP_KB) {
  console.error(`GAGAL: ${gz.toFixed(0)} KB gzip melebihi batas ${BATAS_GZIP_KB} KB.`);
  process.exit(1);
}

/* Bukti tree-shaking bekerja: paket yang benar-benar masuk. */
const masuk = Object.keys(hasil.metafile.inputs)
  .filter((p) => p.includes('node_modules'))
  .map((p) => p.split('node_modules/')[1].split('/')[0]);
console.log('paket dipaket:', [...new Set(masuk)].join(', '));
