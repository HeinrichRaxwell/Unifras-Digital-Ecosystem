/* Company facts and public positioning. Product status lives in portfolio.js.
 * Never publish an ambition, planned feature, or pending permit as a fact. */
const SITE = 'https://unifras.com';
const company = {
  legalName:'PT Unifras Digital Ekosistem', brand:'UNIFRAS', url:SITE, foundingDate:'2026', country:'ID',
  legalId:null, taxId:null, street:null, city:'Jakarta Selatan', region:'DKI Jakarta', postalCode:null, phone:null,
  logoPng:'/assets/company-mark-512.png',
  email:{support:'support@unifras.com',partnership:'partnership@unifras.com',press:'press@unifras.com',privacy:'privacy@unifras.com'},
  definition:'UNIFRAS adalah perusahaan Indonesia yang membangun dan mengembangkan berbagai produk dan bisnis secara bertahap. Portofolio pengembangannya mencakup teknologi, kesehatan keluarga melalui Pediatrika, studio game Unifable, serta inisiatif media dan perangkat usaha. Dioperasikan oleh PT Unifras Digital Ekosistem.',
  aliases:['Unifras','PT Unifras Digital Ekosistem','Unifras Digital Ecosystem'],
  services:[],
  faq:[
    {q:'Apa hubungan UNIFRAS dengan produk-produknya?',a:'UNIFRAS adalah perusahaan yang menaungi pengembangan berbagai produk dan bisnis. Masing-masing memiliki fokus, identitas, dan pengguna sendiri, termasuk Pediatrika, Unifable, dan UnifrasCell.'},
    {q:'Apakah semua produk sudah tersedia?',a:'Belum. UnifrasCell berada dalam tahap uji coba. Pediatrika, Unifable, UNIFRAS Market, dan UNIFRAS Bisnis sedang dikembangkan; UNIFRAS News masih dalam perencanaan. Status masing-masing ditampilkan di portofolio.'},
    {q:'Apakah UNIFRAS akan berkembang ke bidang lain?',a:'Kami terbuka untuk peluang di bidang lain. Pembelajaran, perdagangan, infrastruktur digital, dan kebutuhan hidup merupakan arah eksplorasi jangka panjang, belum menjadi layanan yang tersedia.'},
    {q:'Bagaimana mengusulkan kerja sama?',a:'Hubungi partnership@unifras.com dengan gambaran singkat tentang Anda, gagasan kerja sama, dan hal yang ingin dibangun bersama. Untuk bantuan produk atau transaksi, gunakan support@unifras.com.'},
  ],
};
module.exports = {company,SITE};
