/**
 * Driver: transfer bank manual + kode unik pada nominal.
 *
 * Founder (1/9/2026):
 *   "Klo untuk seller topup itu pke mutasi bank"
 *   "Jadi klo ada yang topup langsung kerekening kita, ngga lewat pg"
 *   "Pake kode unik. Contoh mereka top up 1,000,000 jadi 1,000,215"
 *
 * Jadi jalur ini murni: kasih nomor rekening + nominal yang sudah disisipi
 * kode unik, lalu cocokkan dengan mutasi rekening. Tidak ada API pihak ketiga,
 * tidak ada tanda tangan webhook — pencocokan dilakukan oleh pencocok mutasi
 * (src/payments/pencocok-mutasi.js), bukan oleh callback dari luar.
 *
 * Rekening tujuan datang dari .env, BUKAN hardcode:
 *   BANK_TOPUP_KODE=BCA
 *   BANK_TOPUP_NOMOR=1234567890
 *   BANK_TOPUP_NAMA=PT ...
 * Kalau tiganya belum ada, driver melaporkan siap()=false sehingga registri
 * tidak pernah menawarkannya — bukan gagal saat seller sudah klik bayar.
 */

const { JENIS, tolak } = require('../kontrak');

/** Berapa lama seller punya waktu untuk transfer. */
const JAM_KEDALUWARSA = parseInt(process.env.BANK_TOPUP_JAM_KEDALUWARSA || '24', 10);

function rekening() {
  return {
    bank_code: process.env.BANK_TOPUP_KODE || null,
    bank_account_no: process.env.BANK_TOPUP_NOMOR || null,
    bank_account_name: process.env.BANK_TOPUP_NAMA || null,
  };
}

module.exports = {
  kode: 'manual_bank',
  nama: 'Transfer Bank + Kode Unik',
  jenis: JENIS.MANUAL_BANK,

  siap() {
    const r = rekening();
    return Boolean(r.bank_code && r.bank_account_no && r.bank_account_name);
  },

  /** Metadata yang dibutuhkan layanan top-up. */
  rekening,
  jamKedaluwarsa: () => JAM_KEDALUWARSA,

  /**
   * Menghasilkan tagihan transfer bank manual dengan nomor rekening & instruksi.
   * Mendukung pembelian produk langsung maupun top-up saldo seller.
   */
  async buatTagihan({ referenceId, amount, pelanggan, item }) {
    const r = rekening();
    if (!r.bank_code || !r.bank_account_no) {
      throw Object.assign(new Error('Rekening bank transfer belum dikonfigurasi di .env'), {
        kodeGalat: 'BANK_BELUM_DIATUR',
        status: 503,
      });
    }

    return {
      paymentRef: `MBANK-${referenceId}`,
      paymentUrl: null,
      metode: 'manual_bank',
      instruksi: {
        bank: r.bank_code,
        rekening: r.bank_account_no,
        atas_nama: r.bank_account_name,
        nominal_asli: amount,
        jam_kedaluwarsa: JAM_KEDALUWARSA,
      },
      mentah: { status: 'PENDING', referenceId },
    };
  },

  /* Tidak ada webhook. Mutasi masuk lewat pencocok, bukan HTTP dari luar. */
  verifikasiCallback() {
    return tolak('manual_bank tidak menerima callback; pencocokan lewat mutasi rekening');
  },
};
