/**
 * UNIFRAS · Modul Generator QRIS Dinamis (EMVCo MPM Standard)
 * ---------------------------------------------------------------------------
 * Didasarkan pada QRIS Fisik Resmi PT UNIFRAS DIGITAL EKOSISTEM:
 * NMID: ID1026582967224 (Acquirer GoPay/GoBiz 93600914, Kategori UMI, MCC 4814)
 *
 * Mengubah tag 01=11 (statis) menjadi tag 01=12 (dinamis),
 * menyuntikkan tag 54 (nominal harga riil) dan tag 62-05 (reference ID),
 * serta menghitung ulang checksum integritas CRC16-CCITT (0x1021).
 */

const QRCode = require('qrcode');

// Payload statis asli hasil dekode QRIS cetak resmi UNIFRAS
const QRIS_STATIS_UNIFRAS = '00020101021126610014COM.GO-JEK.WWW01189360091437523613750210G7523613750303UMI51440014ID.CO.QRIS.WWW0215ID10265829672240303UMI5204481453033605802ID5925Unifras Digital Ekosistem6013JAKARTA BARAT61051165062140703A0111036216304AFFC';

/**
 * Kalkulasi CRC16-CCITT (Polynomial 0x1021, Init 0xFFFF)
 */
function crc16(str) {
  let crc = 0xFFFF;
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i);
    crc ^= (code << 8);
    for (let j = 0; j < 8; j++) {
      if (crc & 0x8000) {
        crc = ((crc << 1) ^ 0x1021) & 0xFFFF;
      } else {
        crc = (crc << 1) & 0xFFFF;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

/**
 * Buat payload QRIS Dinamis dengan menyuntikkan nominal dan nomor referensi
 * @param {number|string} amount - Nominal tagihan (angka bulat)
 * @param {string} referenceId - Nomor invoice / referensi transaksi (opsional, maks 25 char)
 * @returns {string} Payload EMVCo lengkap siap di-render menjadi QR Code
 */
function buatPayloadDinamis(amount, referenceId = '') {
  const nominal = Math.round(Number(amount));
  if (!nominal || nominal <= 0) {
    throw new Error('Nominal transaksi harus lebih besar dari 0');
  }

  // 1. Potong bagian awal (tag 00) dan set tag 01 = 12 (Point of Initiation: Dinamis)
  // Tag 00: 000201 -> length 6
  // Tag 01: 010212 (dinamis) -> length 6
  let payload = '000201010212';

  // 2. Ambil dari tag 26 (Acquirer GoPay) hingga tag 53 (Currency 360 IDR)
  // Di QRIS statis: dimulai setelah tag 01 (index 12) sampai akhir tag 53 (5303360)
  const idxTag53 = QRIS_STATIS_UNIFRAS.indexOf('5303360');
  if (idxTag53 === -1) {
    throw new Error('Format QRIS statis dasar tidak memiliki tag mata uang IDR 5303360');
  }
  const midMerchantPart = QRIS_STATIS_UNIFRAS.substring(12, idxTag53 + 7);
  payload += midMerchantPart;

  // 3. Suntikkan Tag 54: Transaction Amount
  const strNominal = String(nominal);
  const lenNominal = String(strNominal.length).padStart(2, '0');
  payload += `54${lenNominal}${strNominal}`;

  // 4. Ambil dari tag 58 (Country ID) hingga sebelum tag 62 (Additional Data)
  const idxTag58 = QRIS_STATIS_UNIFRAS.indexOf('5802ID');
  const idxTag62 = QRIS_STATIS_UNIFRAS.indexOf('62', idxTag58);
  const merchantInfoPart = QRIS_STATIS_UNIFRAS.substring(idxTag58, idxTag62);
  payload += merchantInfoPart;

  // 5. Rakit Tag 62: Additional Data (Terminal A01 + Reference ID 05)
  // Subtag 07: Terminal A01 -> 0703A01
  // Subtag 05: Reference Label -> 05[len][ref]
  // Subtag 11: Proprietary -> 1103621
  const cleanRef = String(referenceId || '').trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 20);
  let tag62Content = '0703A01';
  if (cleanRef) {
    const lenRef = String(cleanRef.length).padStart(2, '0');
    tag62Content += `05${lenRef}${cleanRef}`;
  }
  tag62Content += '1103621';
  const lenTag62 = String(tag62Content.length).padStart(2, '0');
  payload += `62${lenTag62}${tag62Content}`;

  // 6. Tambahkan Header Tag 63 (CRC16 length 04) dan hitung Checksum
  payload += '6304';
  const checksum = crc16(payload);
  payload += checksum;

  return payload;
}

/**
 * Generate Data URL gambar QR Code PNG dari payload QRIS
 * @param {string} payload - EMVCo TLV string
 * @returns {Promise<string>} Data URL base64 image/png
 */
async function generateQrImage(payload) {
  return await QRCode.toDataURL(payload, {
    errorCorrectionLevel: 'M',
    margin: 2,
    width: 380,
    color: {
      dark: '#000028', // Deep Midnight Navy khas UNIFRAS
      light: '#FFFFFF'
    }
  });
}

module.exports = {
  QRIS_STATIS_UNIFRAS,
  crc16,
  buatPayloadDinamis,
  generateQrImage
};
