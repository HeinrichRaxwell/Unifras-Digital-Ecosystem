/**
 * Fakta perusahaan — satu sumber untuk schema JSON-LD, llms.txt, dan sitemap.
 * Mengikuti LANDING_PAGE_V3_SPEC_LENGKAP §3 & §5.11 & §9.
 * Aturan: hanya fakta yang benar dan bisa diverifikasi. Field belum pasti = null.
 * Services di sini HANYA yang Live/Beta (Cell, Market). Produk belum rilis
 * disebut sebagai teks di FAQ, bukan Service di JSON-LD.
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

  /** Kalimat definisi (spec §3). Yang paling sering dikutip mesin generatif. */
  definition:
    'UNIFRAS adalah grup produk digital Indonesia yang dioperasikan PT Unifras Digital Ekosistem. Produknya mencakup layanan transaksi (UnifrasCell), informasi pasar (UNIFRAS Market), serta produk lain yang sedang dikembangkan: UNIFRAS News, UNIFRAS Bisnis, Pediatrika, dan Unifable, dengan satu akun terpadu.',

  /** Nama lain yang dipakai orang saat mencari. */
  aliases: ['Unifras', 'PT Unifras Digital Ekosistem', 'Unifras Digital Ecosystem', 'UnifrasCell'],

  /** Hanya produk yang sudah bisa dipakai (Live/Beta). Sisanya jangan di sini. */
  services: [
    {
      name: 'UnifrasCell',
      slug: 'cell',
      url: 'https://cell.unifras.com',
      summary:
        'Pulsa, paket data, token listrik PLN, voucher game, dan pembayaran tagihan. Harga akhir tampil sebelum pembayaran, dan dana kembali ke saldo jika pengisian gagal.',
    },
    {
      name: 'UNIFRAS Market',
      slug: 'market',
      url: 'https://market.unifras.com',
      summary:
        'Pantau kurs, IHSG, dan indikator ekonomi dunia dalam satu tampilan. Data berasal dari sumber pihak ketiga dan dapat tertunda. Tahap beta.',
    },
  ],

  /** 8 Q&A (spec §5.11) — harus identik dengan section FAQ di generator. */
  faq: [
    {
      q: 'Apa itu UNIFRAS?',
      a: 'UNIFRAS adalah grup produk digital Indonesia yang dioperasikan PT Unifras Digital Ekosistem. Produknya mencakup layanan transaksi (UnifrasCell) dan informasi pasar (UNIFRAS Market), serta produk lain yang sedang dikembangkan: UNIFRAS News, UNIFRAS Bisnis, Pediatrika, dan Unifable. Semuanya terhubung lewat satu akun.',
    },
    {
      q: 'Produk apa saja yang sudah bisa dipakai?',
      a: 'Saat ini yang tersedia adalah UnifrasCell dan UNIFRAS Market dalam tahap beta. Produk lain sedang dikembangkan. Setiap produk diberi status Live, Beta, Dalam Pengembangan, atau Segera di halaman utama.',
    },
    {
      q: 'Siapa yang mengelola UNIFRAS?',
      a: 'UNIFRAS dikelola oleh PT Unifras Digital Ekosistem, badan usaha terdaftar di Indonesia. Pendaftaran sebagai Penyelenggara Sistem Elektronik (PSE) Privat pada Kementerian Komunikasi dan Digital sedang diproses; nomor tanda daftar akan dicantumkan setelah terbit.',
    },
    {
      q: 'Apa itu UnifrasCell?',
      a: 'UnifrasCell adalah layanan transaksi digital UNIFRAS di cell.unifras.com untuk membeli pulsa, paket data, token listrik PLN, voucher game, dan membayar tagihan. Harga akhir ditampilkan sebelum pembayaran, dan jika pengisian gagal dana dikembalikan ke saldo UNIFRAS pengguna sesuai Kebijakan Refund.',
    },
    {
      q: 'Apakah satu akun bisa dipakai di semua produk?',
      a: 'Ya, untuk produk yang sudah terhubung. Anda cukup mendaftar sekali. Saldo UNIFRAS dipakai untuk bertransaksi di dalam ekosistem, bukan tabungan, dan tidak dapat dicairkan ke luar sistem.',
    },
    {
      q: 'Bagaimana UNIFRAS melindungi data saya, terutama data anak di Pediatrika?',
      a: 'Pengelolaan data pribadi mengikuti UU No. 27 Tahun 2022. Kata sandi disimpan sebagai hash satu arah. Data anak hanya diproses dengan persetujuan orang tua atau wali dan disimpan terpisah dari data transaksi. Rincian ada di Kebijakan Privasi.',
    },
    {
      q: 'Apakah UNIFRAS Market memberi nasihat investasi?',
      a: 'Tidak. Informasi di UNIFRAS Market bersifat umum dan bukan nasihat investasi. Data berasal dari sumber pihak ketiga dan dapat tertunda. Keputusan investasi sepenuhnya ada pada pengguna.',
    },
    {
      q: 'Bagaimana cara bermitra, bergabung sebagai penulis, atau menghubungi UNIFRAS?',
      a: 'Untuk kemitraan, tulis ke partnership@unifras.com. Untuk media, press@unifras.com. Untuk bantuan transaksi, support@unifras.com atau halaman Kontak. Integrasi API untuk mitra sedang disiapkan.',
    },
  ],
};

module.exports = { company, SITE };
