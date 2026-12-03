/* Kompilasi PNG (16/32/48) menjadi satu favicon.ico (format ICO). */
const fs = require('fs');
const path = require('path');
const landingDir = path.resolve(__dirname, '..');
const pub = path.join(landingDir, 'public');

const pngs = [16, 32, 48].map((s) => ({
  size: s,
  data: fs.readFileSync(path.join(pub, `favicon-${s}x${s}.png`)),
}));

/* ICO header: 6 byte + 16 byte per image + raw PNG data */
const count = pngs.length;
const headerSize = 6 + count * 16;
let offset = headerSize;
const entries = [];
let body = Buffer.alloc(0);
for (const { size, data } of pngs) {
  const e = Buffer.alloc(16);
  e.writeUInt8(size === 256 ? 0 : size, 0); // width
  e.writeUInt8(size === 256 ? 0 : size, 1); // height
  e.writeUInt8(0, 2); // colors
  e.writeUInt8(0, 3); // reserved
  e.writeUInt16LE(1, 4); // planes
  e.writeUInt16LE(32, 6); // bpp
  e.writeUInt32LE(data.length, 8); // size
  e.writeUInt32LE(offset, 12); // offset
  entries.push(e);
  offset += data.length;
}
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(count, 4);
fs.writeFileSync(path.join(pub, 'favicon.ico'), Buffer.concat([header, ...entries, ...pngs.map((p) => p.data)]));
console.log('favicon.ico ditulis:', pngs.map((p) => p.size).join('/'), 'px');
