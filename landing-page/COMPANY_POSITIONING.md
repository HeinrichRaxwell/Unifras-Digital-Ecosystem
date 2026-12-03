# UNIFRAS — konsep perusahaan dan arah website

Disusun 3 Desember 2026 berdasarkan arah founder: membangun perusahaan dengan
berbagai bisnis, termasuk teknologi, kesehatan keluarga, dan studio game.

## Keputusan utama

UNIFRAS diposisikan sebagai **perusahaan yang membangun dan mengembangkan
berbagai usaha secara bertahap**. Beranda memperkenalkan perusahaan dan
portofolionya. Setiap produk menjelaskan manfaatnya di halaman sendiri.

Gagasan perusahaan induk dipakai sebagai arah brand. Website tidak menyatakan
bahwa semua brand sudah menjadi anak perusahaan berbadan hukum terpisah,
atau bahwa UNIFRAS sudah memiliki skala sebuah konglomerasi.

Pesan utama: **Membangun bisnis lintas bidang.**

Penjelasan: UNIFRAS membangun produk dan bisnis di bidang teknologi, kesehatan
keluarga, serta hiburan. Pengembangannya bertahap, dengan pandangan jangka panjang.

## Arsitektur brand

| Lapisan | Fungsi | Contoh |
|---|---|---|
| UNIFRAS | Identitas perusahaan, arah, kualitas pengembangan, kemitraan | unifras.com |
| Brand/produk | Identitas dan pengguna yang spesifik | Pediatrika, Unifable, UnifrasCell |
| Produk atau karya di dalam brand | Ditampilkan setelah benar-benar dirancang | Game pertama Unifable belum diumumkan |

Pediatrika dan Unifable dapat memiliki bahasa visual dan pengalaman sendiri,
dengan keterangan “bagian dari UNIFRAS”. Produk transaksional, informasi pasar,
media, dan perangkat usaha tetap mempunyai tempat tanpa mendominasi perusahaan.

## Portofolio yang terkonfirmasi sebagai inisiatif

Sumber publik yang dapat diedit: `src/portfolio.js`.

| Inisiatif | Fokus | Presentasi saat ini |
|---|---|---|
| Pediatrika | Kesehatan dan tumbuh kembang anak | Dalam pengembangan |
| Unifable | Studio game | Dalam pengembangan |
| UnifrasCell | Transaksi dan produk digital | Uji coba; belum dipromosikan sebagai production |
| UNIFRAS Market | Informasi pasar dan ekonomi | Dalam pengembangan |
| UNIFRAS Bisnis | Perangkat lunak operasional usaha | Dalam pengembangan |
| UNIFRAS News | Media dan pengetahuan | Dalam perencanaan |

Status tersebut adalah keterangan editorial mengenai kesiapan produk. HTTP 200
atau adanya repositori tidak otomatis berarti sebuah layanan sudah diluncurkan.
Tinjau kembali bersama pemilik produk sebelum mengubah status publik.

## Delapan usulan lini tambahan

**Usulan internal untuk dipilih dan divalidasi. Nama berikut belum dipublikasikan
sebagai bisnis aktif, belum menyatakan kepemilikan domain atau merek, dan belum
menjadi komitmen peluncuran.** Beberapa ide mungkin lebih baik menjadi fitur
brand yang sudah ada daripada dibentuk menjadi brand baru.

| Nama kerja | Masalah yang akan dieksplorasi | Validasi awal yang dibutuhkan |
|---|---|---|
| UNIFRAS Learn | Pembelajaran praktis dan pengembangan keahlian | Wawancara peserta dan pengajar; satu modul uji |
| UNIFRAS Commerce | Kebutuhan toko, katalog, dan pemesanan UMKM | Tentukan satu jenis pedagang dan alur transaksi |
| UNIFRAS Cloud | Kebutuhan hosting dan perangkat pengembang untuk usaha kecil | Uji permintaan, biaya operasional, serta dukungan |
| UNIFRAS Talent | Kolaborasi antara tenaga kreatif dan bisnis | Validasi satu pasar jasa yang sempit |
| UNIFRAS Living | Layanan dan kebutuhan rumah tangga | Pilih kebutuhan dan wilayah layanan awal |
| UNIFRAS Mobility | Akses layanan mobilitas atau logistik | Riset mitra operasional dan satu alur layanan |
| UNIFRAS Agro | Akses informasi atau perdagangan kebutuhan pertanian | Wawancara satu komunitas dan rantai pasok |
| UNIFRAS Creative | Produksi desain, konten, dan pengalaman digital | Uji satu penawaran jasa dengan hasil yang jelas |

Halaman Tentang merangkum arah eksplorasi dalam satu paragraf. Beranda berfokus
pada identitas perusahaan dan enam inisiatif yang sudah dijelaskan. Nama brand
baru ditampilkan setelah arah dan kepemilikannya dikonfirmasi.

## Cara tumbuh yang disarankan

1. **Fondasi perusahaan:** identitas, komunikasi, kontak, dan status produk jelas.
2. **Fokus eksekusi:** pilih satu produk utama dan satu eksperimen. Kebutuhan
   modal dan kesiapan tim menjadi dasar prioritas internal, bukan janji tanggal rilis.
3. **Bukti manfaat:** validasi masalah, uji alur, dan perbaiki produk bersama
   calon pengguna. Untuk Cell, selesaikan koneksi provider dan uji pengisian
   production sebelum mempromosikannya sebagai layanan siap pakai.
4. **Pengembangan portofolio:** tambah usaha ketika ada kebutuhan yang terbukti,
   orang yang bertanggung jawab, sumber daya, dan kemampuan merawatnya.

Website dapat menampung banyak bidang. Navigasi utamanya tidak perlu berisi
semua ide. Pengunjung tetap diarahkan ke portofolio yang dapat disaring.

## Brief komunikasi dan UI

- Tujuan: memperkenalkan UNIFRAS sebagai perusahaan dan membuka percakapan.
- Pembaca: calon pengguna, mitra bisnis, kolaborator, dan talenta.
- CTA utama: mengenal bisnis. CTA kedua: menghubungi perusahaan.
- Nada: jelas, tenang, ambisius, dan spesifik soal tahap pengembangan.
- Tidak memakai angka pengguna, pendapatan, logo mitra, jabatan tim,
  sertifikasi, izin, atau kesaksian yang tidak tersedia buktinya.
- Pediatrika tidak dipromosikan sebagai pengganti pemeriksaan tenaga kesehatan.
- Tidak menyatakan peluang investasi atau menjanjikan hasil investasi.

## Sistem desain

**Arah:** corporate editorial. Navy gelap dan abu mineral, logo brand asli,
serta informasi bisnis yang mudah dipindai. Tidak memakai display italic.

- Tipografi: Source Sans 3 variable, self-hosted, dengan hierarki bobot konsisten.
- Palet: navy `#15384d`, mineral `#dce6ec`, paper `#edf2f4`.
- Header merapat dengan IntersectionObserver, menu akun berbasis sesi API.
- Portofolio: direktori dengan logo, manfaat, bidang, status dan tautan detail.
- Logo produk tetap transparan. Favicon dan logo footer memakai alas putih
  untuk keterbacaan pada permukaan gelap.
- Native HTML/Express dipertahankan, tanpa framework tambahan.
- Isi kebijakan publik disimpan dalam snapshot; perubahan tampilan tidak
  otomatis mengganti isi kebijakan dengan dokumen vault yang belum ditinjau.

## Audit kelengkapan profil perusahaan

Yang sudah tersedia di website: nama perusahaan dan merek, penjelasan arah
usaha, enam profil inisiatif dengan status, email menurut tujuan, kebijakan,
serta akses akun. Ini belum membuktikan skala perusahaan atau status izin.

Data dan bukti yang perlu dikonfirmasi founder sebelum diterbitkan:

1. **Identitas dan kontak perusahaan:** konfirmasi nama badan usaha, alamat
   korespondensi yang boleh dipublikasikan, nomor bisnis, serta informasi
   legalitas yang relevan dan sudah terverifikasi. Jangan memasang dokumen
   identitas pribadi atau nomor pajak hanya sebagai dekorasi trust.
2. **Pendiri dan tim:** nama publik, peran, bio singkat, foto yang disetujui,
   dan tautan profesional yang benar. Tidak menambah jabatan tim fiktif.
3. **Cerita dan tonggak nyata:** alasan pendirian, urutan pengembangan dan
   capaian yang dapat dibuktikan. Tahun di metadata bukan bukti tanggal akta.
4. **Bukti produk:** screenshot aplikasi aktual Pediatrika, karya/prototipe
   Unifable yang boleh dibuka, serta status kesiapan operasional Cell yang
   sudah diuji. Slogan Unifable dikonfirmasi founder pada 3 Desember 2026:
   "Innovating today, Creating a better tomorrow".
5. **Layanan komunikasi:** siapa penerima tiap email, jam dukungan dan target
   respons yang benar-benar sanggup dijalankan. Form kontak memerlukan alur
   penerimaan pesan, antispam dan persetujuan penggunaan data yang jelas.
6. **Pembaruan perusahaan:** berita kemajuan yang nyata; halaman karier hanya
   saat ada kebutuhan; company profile PDF setelah identitas dan fakta final.

Prioritas berikut: data dasar dan bukti produk, lalu cerita/tim dan komunikasi.
Logo mitra, testimoni, metrik atau label investor hanya setelah ada bukti dan
izin penggunaan. Jangan mengukur kredibilitas dari banyaknya section.

## Sumber implementasi

- `src/company.js`: positioning dan fakta perusahaan.
- `src/portfolio.js`: nama, bidang, status, dan arah produk.
- `src/corporate-pages.mjs`: template halaman korporat dan profil bisnis.
- `src/business-details.js`: tujuan, pengguna, fokus, FAQ per bisnis.
- `scripts/build-corporate.mjs`: menjalankan generator korporat.
- `public/css/company.css`: sistem desain korporat aktif.
- `public/js/corporate.js`: navigasi, filter, salin email, status akun.
- `scripts/build-seo.mjs`: sitemap, manifest, JSON-LD, llms.txt.

Jalankan `npm run corporate` lalu `npm run seo` dari `landing-page/` setelah
mengubah isi. Alur `npm run build` juga menggunakan generator korporat ini.

## Situs studio Unifable

Rancangan subdomain dan katalog multi-judul ada di `UNIFABLE_SITE_PLAN.md`.
Profil korporat tetap di `/produk/unifable`; situs studio belum dipublikasikan.

## Penyempurnaan isi dan penemuan situs ? 3 Desember 2026

Beranda menjawab Apa itu UNIFRAS secara eksplisit menggunakan definisi yang sama
dengan halaman Tentang dan metadata entitas. Pengulangan status dikurangi; status
aktual tetap tampil pada portofolio dan profil bisnis. Keenam profil memiliki
langkah berikutnya yang sesuai, tanpa fitur, harga, tanggal, atau bukti fiktif.
Akun dijelaskan sebagai pengelolaan profil/keamanan, bukan janji SSO menyeluruh.

Lihat CONTENT_READINESS.md untuk kekurangan yang masih membutuhkan fakta dan
SEO_DISCOVERY.md untuk implementasi penemuan situs serta langkah Search Console.


## Koreksi fakta dari founder ? 3 Desember 2026

PT belum didaftarkan. Founder meminta nama PT Unifras Digital Ekosistem tetap
ada di website sebagai nama yang akan didaftarkan. Nama tersebut ditampilkan
sebagai **rencana badan usaha** di About dan footer, dengan status belum
terdaftar. Jangan memasukkannya sebagai legalName aktif pada schema sebelum
pendaftaran benar-benar selesai. Alamat dan tanggal pendirian tidak diketahui.

Tim sementara: Haidar Reyhan, Hamzah Arifianto, Muhammad Fahrizal. Jabatan,
pembagian tugas, saham dan hubungan hukum belum ditetapkan. Rancangan keputusan
terdapat di TEAM_AND_CREATIVE_DIRECTION.md; belum menjadi klaim publik.
