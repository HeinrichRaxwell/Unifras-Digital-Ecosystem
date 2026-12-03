/* Company facts and public positioning. Product status lives in portfolio.js.
 * Never publish an ambition, planned feature, or pending permit as a fact. */
const SITE = 'https://unifras.com';
const company = {
  legalName:null, plannedLegalName:'PT Unifras Digital Ekosistem', displayName:'UNIFRAS', brand:'UNIFRAS', url:SITE, foundingDate:null, country:'ID',
  legalId:null, taxId:null, street:null, city:null, region:null, postalCode:null, phone:null,
  logoPng:'/assets/company-mark-512.png',
  email:{support:'support@unifras.com',partnership:'partnership@unifras.com',press:'press@unifras.com',privacy:'privacy@unifras.com'},
  definition:'UNIFRAS adalah inisiatif pengembangan produk dan bisnis digital di Indonesia. Portofolionya mencakup Pediatrika untuk kesehatan keluarga, Unifable untuk pengembangan game, UnifrasCell untuk produk digital, UNIFRAS Market untuk informasi pasar dan ekonomi, UNIFRAS Bisnis untuk perangkat lunak usaha, serta UNIFRAS News untuk media informasi. Setiap produk dikembangkan bertahap dan memiliki status ketersediaan yang berbeda.',
  shortDescription:'Inisiatif pengembangan produk dan bisnis di bidang teknologi, kesehatan keluarga, dan hiburan.',
  contentReviewed:'2026-12-03',
  sameAs:[], // Only verified public profiles owned by the company may be added.
  aliases:['Unifras','Unifras Digital Ecosystem'],
  services:[],
  faq:[
    {q:'Apa itu UNIFRAS?',a:'UNIFRAS adalah inisiatif pengembangan produk dan bisnis digital di Indonesia. Portofolionya mencakup Pediatrika untuk kesehatan keluarga, Unifable untuk pengembangan game, UnifrasCell untuk produk digital, UNIFRAS Market untuk informasi pasar dan ekonomi, UNIFRAS Bisnis untuk perangkat lunak usaha, serta UNIFRAS News untuk media informasi. Setiap produk dikembangkan bertahap dan memiliki status ketersediaan yang berbeda.'},
    {q:'Apa hubungan UNIFRAS dengan produk-produknya?',a:'UNIFRAS menaungi pengembangan berbagai produk dan bisnis. Masing-masing memiliki fokus, identitas, dan pengguna sendiri, termasuk Pediatrika, Unifable, dan UnifrasCell.'},
    {q:'Apakah semua produk sudah tersedia?',a:'Belum. UnifrasCell berada dalam tahap uji coba. Pediatrika, Unifable, UNIFRAS Market, dan UNIFRAS Bisnis sedang dikembangkan; UNIFRAS News masih dalam perencanaan. Status masing-masing ditampilkan di portofolio.'},
    {q:'Apakah perlu akun untuk mengenal UNIFRAS?',a:'Tidak. Profil perusahaan, portofolio, kontak, dan kebijakan dapat dibaca tanpa masuk. Akun digunakan untuk mengelola profil dan keamanan akun. Akses ke suatu produk mengikuti ketersediaan dan ketentuan produk tersebut.'},
    {q:'Apa perbedaan uji coba dan produk yang sudah tersedia?',a:'Uji coba digunakan untuk mengevaluasi alur dan kesiapan layanan; bukan pengumuman peluncuran umum. Baca status dan ketentuan pada halaman bisnis sebelum mencoba produk atau melakukan transaksi.'},
    {q:'Bagaimana mengusulkan kerja sama?',a:'Hubungi partnership@unifras.com dengan gambaran singkat tentang Anda, gagasan kerja sama, dan hal yang ingin dibangun bersama. Untuk bantuan produk atau transaksi, gunakan support@unifras.com.'},
  ],
};
module.exports = {company,SITE};
