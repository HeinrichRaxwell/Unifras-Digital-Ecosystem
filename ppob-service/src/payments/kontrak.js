/**
 * UNIFRAS · Kontrak driver pembayaran
 * ---------------------------------------------------------------------------
 * Keputusan founder (Hamzah, 1/9/2026): "ganti midtrans hapus, buat lebih
 * universal, bisa multi payment gateway". Jadi tidak ada satu PG pun yang
 * di-import langsung oleh controller. Controller cuma tahu kontrak di bawah.
 *
 * Setiap driver WAJIB mengekspor objek dengan bentuk:
 *
 *   {
 *     kode:  'midtrans',            // sama dengan ppob.payment_gateways.kode
 *     nama:  'Midtrans Snap',
 *     jenis: 'redirect',            // redirect | qris | va | manual_bank | wallet
 *
 *     siap(): boolean
 *       true kalau kredensial di .env lengkap. Driver yang tidak siap
 *       otomatis tidak pernah dipilih — tanpa melempar galat saat boot.
 *
 *     async buatTagihan({ referenceId, amount, pelanggan, item }): {
 *       gateway, metode, paymentRef, redirectUrl, token, instruksi, mentah
 *     }
 *
 *     verifikasiCallback(body, headers): {
 *       sah:        boolean,     // hasil verifikasi tanda tangan
 *       referenceId: string,
 *       status:     'PAID' | 'EXPIRED' | 'FAILED' | 'PENDING',
 *       paymentRef: string|null,
 *       alasan:     string|null  // kalau sah=false
 *     }
 *   }
 *
 * ATURAN KERAS: `verifikasiCallback` harus menolak by default. Kalau driver
 * tidak bisa memverifikasi tanda tangan, ia WAJIB mengembalikan sah=false,
 * bukan sah=true. Webhook tanpa verifikasi = siapa pun bisa menandai
 * transaksi PAID lalu memicu pengisian pulsa gratis.
 */

/** Status pembayaran kanonik. Driver hanya boleh memetakan ke salah satu ini. */
const STATUS = Object.freeze({
  PAID: 'PAID',
  EXPIRED: 'EXPIRED',
  FAILED: 'FAILED',
  PENDING: 'PENDING',
});

/** Jenis gateway yang dikenali; menentukan bentuk instruksi ke klien. */
const JENIS = Object.freeze({
  REDIRECT: 'redirect',
  QRIS: 'qris',
  VA: 'va',
  MANUAL_BANK: 'manual_bank',
  WALLET: 'wallet',
});

const KUNCI_WAJIB = ['kode', 'nama', 'jenis', 'siap', 'buatTagihan', 'verifikasiCallback'];

/**
 * Validasi bentuk driver saat dimuat. Gagal cepat di boot lebih baik daripada
 * gagal diam-diam saat ada uang bergerak.
 */
function validasiDriver(driver, asal) {
  for (const k of KUNCI_WAJIB) {
    if (driver[k] === undefined) {
      throw new Error(`driver pembayaran ${asal}: properti '${k}' tidak ada`);
    }
  }
  if (typeof driver.siap !== 'function') {
    throw new Error(`driver pembayaran ${asal}: 'siap' harus fungsi`);
  }
  if (typeof driver.buatTagihan !== 'function') {
    throw new Error(`driver pembayaran ${asal}: 'buatTagihan' harus fungsi`);
  }
  if (typeof driver.verifikasiCallback !== 'function') {
    throw new Error(`driver pembayaran ${asal}: 'verifikasiCallback' harus fungsi`);
  }
  if (!Object.values(JENIS).includes(driver.jenis)) {
    throw new Error(
      `driver pembayaran ${asal}: jenis '${driver.jenis}' tidak dikenal (pilih: ${Object.values(JENIS).join(', ')})`
    );
  }
  return driver;
}

/** Hasil verifikasi yang menolak — dipakai driver saat tanda tangan salah. */
function tolak(alasan) {
  return { sah: false, referenceId: null, status: null, paymentRef: null, alasan };
}

module.exports = { STATUS, JENIS, validasiDriver, tolak };
