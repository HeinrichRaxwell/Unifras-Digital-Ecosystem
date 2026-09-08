/**
 * Driver: bayar pakai saldo top-up UNIFRAS.
 *
 * Founder: "Klo pembayaran pulsa pake duit top up integrasi nya cepet cuma
 * callback agregator."
 *
 * Artinya: tidak ada gateway, tidak ada callback pembayaran. Saldo didebit
 * saat checkout dan transaksi langsung berstatus PAID, lalu satu-satunya
 * callback yang perlu ditunggu adalah callback agregator produk (Digiflazz).
 *
 * Pendebitan saldo TIDAK dilakukan di sini — dilakukan oleh checkout
 * controller di dalam transaksi DB yang sama dengan penyisipan baris
 * transaksi, supaya saldo dan transaksi tak pernah tidak sinkron.
 */

const { JENIS, STATUS, tolak } = require('../kontrak');

module.exports = {
  kode: 'wallet',
  nama: 'Saldo Top-Up UNIFRAS',
  jenis: JENIS.WALLET,

  /* Selalu siap: tidak butuh kredensial pihak ketiga apa pun. */
  siap: () => true,

  async buatTagihan({ referenceId, amount }) {
    return {
      gateway: 'wallet',
      metode: 'saldo',
      paymentRef: referenceId,
      redirectUrl: null,
      token: null,
      /* Sudah lunas begitu dibuat — pendebitan saldo yang jadi buktinya. */
      statusAwal: STATUS.PAID,
      instruksi: {
        tipe: 'wallet',
        pesan: 'Dibayar dari saldo. Pengisian diproses sekarang.',
        amount,
      },
      mentah: null,
    };
  },

  /* Tidak ada webhook untuk saldo. Kalau ada yang memanggil, itu palsu. */
  verifikasiCallback() {
    return tolak('gateway wallet tidak menerima callback pembayaran');
  },
};
