const path = require('path');
const landingDir = path.resolve(__dirname, '..');
const root = path.resolve(landingDir, '..');
const sharp = require(path.join(root, 'node_modules/sharp'));

(async () => {
  const svgPath = path.join(landingDir, 'public/assets/favicon.svg');
  const outDir = path.join(landingDir, 'public');
  const plan = [
    [16, 'favicon-16x16.png', 16],
    [32, 'favicon-32x32.png', 32],
    [48, 'favicon-48x48.png', 48],
    [96, 'favicon-96x96.png', 96],
    [180, 'apple-touch-icon.png', 180],
    [192, 'web-app-manifest-192x192.png', 192],
    [512, 'web-app-manifest-512x512.png', 512],
  ];
  for (const [, name, size] of plan) {
    await sharp(svgPath, { density: 1200 })
      .resize(size, size)
      .png()
      .toFile(path.join(outDir, name));
    console.log('ok', name, size + 'px');
  }
  console.log('SELESAI');
})().catch((e) => { console.error('ERR', e.message); process.exit(1); });