/* Generator QRIS Dinamis — port dari ppob-service/src/payments/qris-dinamis.js.
 *
 * Payload statis di bawah adalah hasil dekode QRIS cetak resmi
 * PT UNIFRAS DIGITAL EKOSISTEM (NMID ID1026582967224, acquirer GoPay/GoBiz
 * 93600914, MCC 4814). Mengubah tag 01 dari 11 (statis) ke 12 (dinamis),
 * menyuntikkan tag 54 (nominal) dan 62-05 (referensi), lalu menghitung ulang
 * CRC16-CCITT. Tanpa tag 54 pembayar harus mengetik nominal sendiri.
 */

const QRIS_STATIS_UNIFRAS =
  '00020101021126610014COM.GO-JEK.WWW01189360091437523613750210G7523613750303UMI51440014ID.CO.QRIS.WWW0215ID10265829672240303UMI5204481453033605802ID5925Unifras Digital Ekosistem6013JAKARTA BARAT61051165062140703A0111036216304AFFC';

export function crc16(str) {
  let crc = 0xffff;
  for (let i = 0; i < str.length; i++) {
    crc ^= str.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

export function buatPayloadDinamis(amount, referenceId = '') {
  const nominal = Math.round(Number(amount));
  if (!nominal || nominal <= 0) {
    throw new Error('Nominal transaksi harus lebih besar dari 0');
  }

  let payload = '000201010212';

  const idxTag53 = QRIS_STATIS_UNIFRAS.indexOf('5303360');
  if (idxTag53 === -1) {
    throw new Error('QRIS statis dasar tidak memiliki tag mata uang IDR 5303360');
  }
  payload += QRIS_STATIS_UNIFRAS.substring(12, idxTag53 + 7);

  const strNominal = String(nominal);
  payload += `54${String(strNominal.length).padStart(2, '0')}${strNominal}`;

  const idxTag58 = QRIS_STATIS_UNIFRAS.indexOf('5802ID');
  const idxTag62 = QRIS_STATIS_UNIFRAS.indexOf('62', idxTag58);
  payload += QRIS_STATIS_UNIFRAS.substring(idxTag58, idxTag62);

  const cleanRef = String(referenceId || '').trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 20);
  let tag62Content = '0703A01';
  if (cleanRef) {
    tag62Content += `05${String(cleanRef.length).padStart(2, '0')}${cleanRef}`;
  }
  tag62Content += '1103621';
  payload += `62${String(tag62Content.length).padStart(2, '0')}${tag62Content}`;

  payload += '6304';
  return payload + crc16(payload);
}
