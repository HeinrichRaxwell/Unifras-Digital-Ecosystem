/* Render payload QRIS jadi PNG memakai qrcode-generator (JS murni, tanpa canvas).
   Worker tidak punya canvas, jadi matriks modul digambar manual ke buffer RGBA
   lalu di-encode sebagai PNG oleh encoder di ./png.js. */
import qrcode from 'qrcode-generator';
import { encodePng } from './png.js';

export function renderQrPng(payload, { skala = 8, margin = 4 } = {}) {
  const qr = qrcode(0, 'M');
  qr.addData(payload);
  qr.make();

  const modul = qr.getModuleCount();
  const sisi = (modul + margin * 2) * skala;
  const gelap = [0x00, 0x00, 0x28]; // Deep Midnight Navy UNIFRAS
  const terang = [0xff, 0xff, 0xff];

  const px = new Uint8Array(sisi * sisi * 4);
  for (let y = 0; y < sisi; y++) {
    for (let x = 0; x < sisi; x++) {
      const mx = Math.floor(x / skala) - margin;
      const my = Math.floor(y / skala) - margin;
      const hitam = mx >= 0 && my >= 0 && mx < modul && my < modul && qr.isDark(my, mx);
      const c = hitam ? gelap : terang;
      const i = (y * sisi + x) * 4;
      px[i] = c[0];
      px[i + 1] = c[1];
      px[i + 2] = c[2];
      px[i + 3] = 255;
    }
  }

      return encodePng({ width: sisi, height: sisi, data: px, channels: 4 });
}
