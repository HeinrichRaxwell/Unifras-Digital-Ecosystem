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

Pesan utama: **Beragam usaha. Satu visi ke depan.**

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

Beranda merangkum peluang ini menjadi empat arah eksplorasi: pembelajaran,
perdagangan, infrastruktur digital, dan kebutuhan hidup. Nama brand baru baru
ditampilkan setelah arah dan kepemilikannya dikonfirmasi.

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

**Arah:** corporate editorial. Anchor visual: tipografi besar, perbedaan serif
dan sans yang terkontrol, fotografi arsitektur sebagai ilustrasi, serta portofolio
brand yang memiliki karakter masing-masing.

DFII internal: impact 4, context fit 5, feasibility 5, performance 4,
consistency risk 3; skor 15 (arah kuat, implementasi native dan terukur).

- Teks utama: Switzer self-hosted; display editorial: Instrument Serif.
- Palet utama: paper `#f7f8f5`, ink `#1b2b32`, accent `#1e5262`.
- Ritme ruang: 20/40 piksel mobile, 56/112 piksel desktop, max-width 1280.
- Motion: entrance ringan dan hover; menghormati reduced motion.
- Produk: filter native, status tertulis, halaman detail, dan CTA yang benar.
- Semua informasi tetap dapat dibaca tanpa JavaScript.

Tidak ada framework baru. Login, profil, SSO, API, dan isi kebijakan dipertahankan.

## Sumber implementasi

- `src/company.js`: positioning dan fakta perusahaan.
- `src/portfolio.js`: nama, bidang, status, dan arah produk.
- `scripts/build-corporate.mjs`: beranda, perusahaan, kontak, enam halaman produk.
- `public/css/corporate.css`: sistem desain korporat.
- `public/js/corporate.js`: navigasi, filter, salin email, status akun.
- `scripts/build-seo.mjs`: sitemap, manifest, JSON-LD, llms.txt.

Jalankan `npm run corporate` lalu `npm run seo` dari `landing-page/` setelah
mengubah isi. Alur `npm run build` juga menggunakan generator korporat ini.
