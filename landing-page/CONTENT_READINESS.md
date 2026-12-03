# Kesiapan isi website UNIFRAS

Ditinjau: 3 Desember 2026. Dokumen internal; bukan halaman publik.

## Isi yang sudah diperbaiki

- Header: logo diperkecil menjadi 160px di desktop, 140px di seluler, dan 128px pada layar sangat kecil. Area klik tetap minimal 44px tinggi; logo footer tidak ikut diperkecil.

- Beranda: definisi perusahaan, manfaat tiap bidang, portofolio dengan status, pendekatan, kemitraan, dan FAQ. Eksplorasi jangka panjang dipindahkan ke Tentang agar fokus beranda tidak melebar.
- Tentang: identitas badan usaha dan brand, hubungan perusahaan/brand/produk, fokus bidang, arah jangka panjang, dan arti status pengembangan. Tidak menulis sejarah atau pendiri yang belum dikonfirmasi.
- Enam profil bisnis: persoalan pengguna, audiens, ruang lingkup, batas ketersediaan, FAQ, serta langkah percakapan yang relevan. Slogan Unifable dipertahankan persis.
- Kontak: tujuan setiap kanal, isi pesan yang diperlukan, privasi, dan subjek email sesuai topik. Tautan bantuan tetap menuju support, bukan kemitraan.
- Akun: fungsi profil dan keamanan dijelaskan tanpa menjanjikan akses otomatis ke semua layanan.
- Pusat kebijakan: panduan memilih dokumen. Isi hak dan ketentuan yang sudah terbit dipertahankan dalam pekerjaan ini.
- Penemuan situs: definisi eksplisit, judul/deskripsi spesifik, entitas konsisten di 13 halaman publik, serta berkas penemuan yang tersinkronisasi.

## Belum dapat dinyatakan lengkap

| Prioritas | Kekurangan | Tindakan yang diperlukan |
|---|---|---|
| Tinggi | Fakta teknis privasi telah diselaraskan pada 3 Desember 2026: Workers, Durable Objects SQLite, KV legacy dan D1. Inventaris penuh pemrosesan data, penyedia, retensi dan permintaan data belum diaudit. | Inventarisasi pemrosesan data per layanan, penyedia, tujuan, akses, retensi, dan prosedur permintaan data; sesuaikan pernyataan teknis dengan deployment sebenarnya. |
| Tinggi | Refund menjanjikan auto-refund kurang dari 10 detik, wallet/pencairan, SLA 1x24 jam, serta batas keluhan 3 hari dengan alasan penutupan log operator. | Cocokkan dengan implementasi dan kontrak penyedia. Tinjau hak pengguna, biaya dan pengecualian sebelum revisi diterbitkan. Jangan menganggap klaim ini telah diuji hanya karena halaman tersedia. |
| Tinggi | Syarat penggunaan menyebut perjanjian kontributor, bagi hasil 30%, serta jadwal payout, sementara program belum diumumkan. | Konfirmasi dokumen, cakupan dan program yang benar-benar berlaku; tinjau penerapan ketentuan tanpa menghapus hak yang sudah ada. |
| Tinggi | Penerimaan email nyata untuk support, partnership, press, privacy dan pengiriman email akun belum dibuktikan melalui inbox. | Uji kirim/terima nyata, alias/forwarding, verifikasi sender, serta penanggung jawab pesan. Pengujian transport simulasi bukan verifikasi inbox. |
| Tinggi | Status indeks Google, kepemilikan Search Console, dan pengaturan fitur AI belum diverifikasi dari akun pemilik. | Verifikasi properti domain; kirim sitemap dan inspeksi URL. Catat status yang benar-benar terlihat. |
| Berikutnya | Bukti produk belum disediakan. | Founder akan memberi screenshot, demo, prototipe atau karya yang boleh ditampilkan. Tidak dipasangi placeholder yang menyamar sebagai produk nyata. |
| Berikutnya | Nama publik pendiri/tim, cerita pendirian, dan tonggak belum tersedia sebagai fakta publik terkonfirmasi. | Minta fakta dan izin publikasi sebelum menambah profil, foto atau kutipan. |
| Berikutnya | Alamat korespondensi, nomor bisnis dan jam bantuan belum dikonfirmasi. | Tetapkan informasi yang boleh dipublikasikan dan sanggup dijalankan; jangan mengarang kantor atau SLA. |
| Berikutnya | Profil sosial resmi belum terverifikasi. | Isi sameAs hanya dengan profil yang benar-benar dimiliki. Tidak membuat akun atau tautan tebakan. |
| Sebelum peluncuran produk | Harga, perangkat/platform, jangkauan, ketentuan khusus, dan panduan bantuan masing-masing produk belum final. | Tambahkan sesuai fitur yang akan diluncurkan; Pediatrika membutuhkan penjelasan khusus data anak sebelum pembukaan publik. |

## Batas audit

Kelengkapan struktur dan lulus uji tampilan bukan bukti kepatuhan hukum, kesiapan transaksi produksi, persetujuan penerbitan aplikasi, atau keterindeksan Google. Bukti produk sengaja ditunda sesuai permintaan founder. Halaman karier, testimoni, logo mitra, metrik pengguna, dan berita perusahaan tidak perlu ditambah sebelum ada isi nyata.


## Pembaruan fakta founder ? 3 Desember 2026

PT belum terdaftar. Nama PT Unifras Digital Ekosistem tetap ditampilkan sebagai
rencana badan usaha sesuai permintaan founder; schema legalName dikosongkan.
Alamat tidak diketahui; tidak ada alamat tebakan yang diterbitkan. Tiga nama tim
sudah diberikan (Haidar Reyhan, Hamzah Arifianto, Muhammad Fahrizal), tetapi
jabatan, cerita, jam bantuan dan divisi kreatif masih dalam pembahasan. Lihat
TEAM_AND_CREATIVE_DIRECTION.md. Bukti produk dan audit kebijakan tetap pending.


## Revisi sumber discovery dan Cell - 3 Desember 2026

Profil publik menjelaskan keenam produk beserta fokus dan statusnya. Cakupan privasi lama yang menyatakan seluruh subdomain aktif diganti dengan keadaan sekarang; informasi penyimpanan, hash dan data pembayaran disesuaikan tanpa mengubah hak penghapusan/retensi/refund. PT tetap rencana nama badan usaha. Revisi ini bukan audit kepatuhan hukum lengkap. Cell: slogan, tutorial dan penomoran langkah dibuang; input telepon memakai prefix +62, API tetap 08. Favicon/manifest memakai mark resmi landing terbaru.
