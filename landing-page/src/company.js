/**
 * Fakta perusahaan — satu sumber untuk schema JSON-LD, llms.txt, dan sitemap.
 * Diambil dari dokumen vault. Kalau berubah, ubah di sini saja lalu jalankan
 * `npm run seo`.
 *
 * Aturan: hanya fakta yang benar dan bisa diverifikasi publik. Field yang
 * belum pasti dibiarkan null dan otomatis tidak ikut ke output.
 */
const SITE = 'https://unifras.com';

const company = {
  legalName: 'PT Unifras Digital Ekosistem',
  brand: 'UNIFRAS',
  url: SITE,
  foundingDate: '2026',
  country: 'ID',

  // Belum diisi karena belum final/terverifikasi publik. Jangan dikarang.
  legalId: null, // NIB
  taxId: null, // NPWP badan
  street: null, // alamat kantor terdaftar
  city: 'Jakarta Selatan',
  region: 'DKI Jakarta',
  postalCode: null,
  phone: null, // nomor WhatsApp resmi
  logoPng: '/assets/icon-512.png', // 512x512 nyata; Google menolak SVG untuk logo

  email: {
    support: 'support@unifras.com',
    partnership: 'partnership@unifras.com',
    press: 'press@unifras.com',
    privacy: 'privacy@unifras.com',
  },

  /** Kalimat definisi. Ini yang paling sering dikutip mesin generatif. */
  definition:
    'UNIFRAS adalah ekosistem digital Indonesia yang dioperasikan PT Unifras Digital Ekosistem, menyatukan layanan pembayaran dan produk digital (UnifrasCell), portal informasi, serta solusi berlangganan untuk usaha dalam satu akun terpadu.',

  /** Nama lain yang dipakai orang saat mencari. Membantu disambiguasi entitas. */
  aliases: ['Unifras', 'PT Unifras Digital Ekosistem', 'Unifras Digital Ecosystem', 'UnifrasCell'],

  services: [
    {
      name: 'UnifrasCell',
      slug: 'cell',
      url: 'https://cell.unifras.com',
      summary:
        'Pembelian pulsa, paket data, token listrik PLN, voucher game, dan pembayaran tagihan. Harga tampil transparan sebelum pembayaran, dan dana kembali otomatis ke saldo jika pengisian gagal.',
    },
    {
      name: 'UNIFRAS Market',
      slug: 'market',
      url: 'https://market.unifras.com',
      summary:
        'Pemantauan pasar dan data ekonomi: indeks IHSG, kurs mata uang, serta lapisan data global dari sumber resmi.',
    },
    {
      name: 'UNIFRAS Business',
      slug: 'business',
      url: `${SITE}/#bisnis`,
      summary:
        'Solusi berlangganan untuk usaha: pengelolaan transaksi terpusat, laporan terjadwal, dan program kemitraan agen.',
    },
  ],

  /**
   * Pertanyaan yang benar-benar diajukan orang. Jawaban ditulis lengkap dalam
   * satu paragraf supaya bisa dikutip utuh tanpa perlu konteks tambahan.
   */
  faq: [
    {
      q: 'Apa itu UNIFRAS?',
      a: 'UNIFRAS adalah ekosistem digital Indonesia yang dioperasikan oleh PT Unifras Digital Ekosistem. UNIFRAS menyatukan layanan pembayaran dan produk digital (UnifrasCell), portal informasi, serta solusi berlangganan untuk usaha dalam satu akun terpadu, sehingga pengguna tidak perlu berpindah aplikasi untuk kebutuhan yang berbeda.',
    },
    {
      q: 'Siapa yang mengelola UNIFRAS?',
      a: 'UNIFRAS dikelola oleh PT Unifras Digital Ekosistem, badan usaha yang terdaftar di Indonesia. Pendaftaran layanan elektroniknya sebagai Penyelenggara Sistem Elektronik (PSE) Privat pada Kementerian Komunikasi dan Digital sedang diproses, dan nomor tanda daftar akan dicantumkan setelah diterbitkan. Pengelolaan data pribadi mengikuti UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi.',
    },
    {
      q: 'Apa itu UnifrasCell?',
      a: 'UnifrasCell adalah layanan pembayaran dan produk digital milik UNIFRAS di cell.unifras.com. Melalui UnifrasCell pengguna dapat membeli pulsa, paket data, token listrik PLN, voucher game, dan membayar tagihan. Harga akhir ditampilkan sebelum pembayaran dikonfirmasi, dan jika pengisian gagal dana dikembalikan otomatis ke saldo pengguna.',
    },
    {
      q: 'Bagaimana cara membeli pulsa di UNIFRAS?',
      a: 'Masukkan nomor ponsel pada kolom pengisian di halaman utama unifras.com atau di cell.unifras.com. Operator terdeteksi otomatis dari nomor tersebut, lalu pilih nominal yang tersedia beserta harga akhirnya. Setelah pembayaran melalui QRIS atau transfer bank dikonfirmasi, pulsa dikirim otomatis ke nomor tujuan.',
    },
    {
      q: 'Apakah harga di UNIFRAS transparan?',
      a: 'Ya. Harga akhir setiap produk digital ditampilkan sebelum pengguna menyelesaikan pembayaran, tanpa biaya tambahan yang muncul di tahap akhir. Harga dapat berubah mengikuti penyesuaian resmi dari operator, dan perubahan tersebut selalu tercermin pada harga yang ditampilkan saat transaksi dibuat.',
    },
    {
      q: 'Bagaimana jika transaksi gagal?',
      a: 'Jika pembayaran sudah berhasil tetapi pengisian produk digital dinyatakan gagal, seluruh dana dikembalikan otomatis ke saldo akun pengguna tanpa perlu pengajuan manual. Ketentuan lengkapnya tercantum pada Kebijakan Refund di unifras.com/kebijakan-refund.',
    },
    {
      q: 'Apakah satu akun UNIFRAS bisa dipakai di semua layanan?',
      a: 'Ya. UNIFRAS memakai satu akun terpadu, sehingga pengguna yang mendaftar sekali dapat mengakses UnifrasCell, portal informasi, dan layanan berlangganan bisnis tanpa membuat akun baru di setiap layanan.',
    },
  ],
};

module.exports = { company, SITE };
