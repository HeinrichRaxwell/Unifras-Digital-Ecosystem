/**
 * UNIFRAS · Driver QRIS Resmi Dinamis (PT UNIFRAS DIGITAL EKOSISTEM)
 * ---------------------------------------------------------------------------
 * NMID: ID1026582967224
 * Acquirer: GoPay / GoBiz (93600914)
 * Jenis: QRIS Dinamis (EMVCo MPM)
 *
 * Mengunci nominal tagihan otomatis sesuai harga riil produk PPOB.
 */

const { JENIS, STATUS, tolak } = require('../kontrak');
const { buatPayloadDinamis, generateQrImage } = require('../qris-dinamis');

module.exports = {
  kode: 'qris_unifras',
  nama: 'QRIS Dinamis Resmi (Semua Bank & E-Wallet)',
  jenis: JENIS.QRIS,

  siap: () => true, // Selalu siap karena menggunakan kredensial NMID nasional resmi perusahaan

  async buatTagihan({ referenceId, amount, pelanggan, item }) {
    const nominal = Math.round(Number(amount));
    if (!nominal || nominal <= 0) {
      throw Object.assign(new Error('Nominal transaksi tidak valid'), {
        kodeGalat: 'NOMINAL_TIDAK_VALID',
        status: 400
      });
    }

    const payloadQris = buatPayloadDinamis(nominal, referenceId);
    const qrImageDataUrl = await generateQrImage(payloadQris);

    return {
      gateway: 'qris_unifras',
      metode: 'qris',
      paymentRef: referenceId,
      redirectUrl: null,
      token: payloadQris,
      statusAwal: STATUS.PENDING,
      instruksi: {
        tipe: 'qris',
        qr_string: payloadQris,
        qr_image: qrImageDataUrl,
        nmid: 'ID1026582967224',
        merchant_name: 'Unifras Digital Ekosistem',
        amount: nominal,
        panduan: [
          'Buka aplikasi BCA Mobile, Livin Mandiri, GoPay, OVO, DANA, ShopeePay, atau aplikasi bank lain.',
          'Pilih menu Scan / Bayar QRIS.',
          'Arahkan kamera ke kode QR di layar. Nominal Rp ' + nominal.toLocaleString('id-ID') + ' akan otomatis terkunci.',
          'Periksa nama penerima: Unifras Digital Ekosistem, lalu konfirmasi pembayaran dengan PIN Anda.'
        ]
      },
      mentah: {
        nmid: 'ID1026582967224',
        acquirer: 'GoPay / GoBiz (93600914)',
        payload: payloadQris
      }
    };
  },

  verifikasiCallback(body, headers) {
    // Jalur resmi manual / GoBiz listener
    const { reference_id, status, secret_key } = body || {};
    const expectedSecret = process.env.QRIS_INTERNAL_SECRET || 'unifras-qris-internal-2026';

    if (secret_key !== expectedSecret) {
      return tolak('Kunci otentikasi webhook QRIS tidak cocok.');
    }

    return {
      sah: true,
      referenceId: reference_id,
      status: status === 'SUCCESS' || status === 'PAID' ? STATUS.PAID : STATUS.PENDING,
      paymentRef: reference_id,
      alasan: null
    };
  }
};
