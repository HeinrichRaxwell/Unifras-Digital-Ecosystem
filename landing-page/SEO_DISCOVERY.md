# Penemuan UNIFRAS oleh mesin pencari dan sistem AI

Ditinjau: 3 Desember 2026.

## Implementasi

- src/company.js menjadi sumber definisi, nama merek, nama badan usaha, dan kontak.
- Beranda dan Tentang menampilkan definisi UNIFRAS dalam HTML yang bisa dibaca tanpa JavaScript atau login.
- Setiap halaman publik mempunyai judul, deskripsi, canonical, dan identitas berbagi sosial yang sesuai.
- scripts/build-seo.mjs menerbitkan Organization (name UNIFRAS; legalName tidak diterbitkan karena PT belum terdaftar), WebSite, serta WebPage/AboutPage/ContactPage/CollectionPage. Brand ditautkan ke perusahaan tanpa disebut anak perusahaan berbadan hukum terpisah.
- Profil bisnis memakai Brand, bukan penawaran produk siap jual. Tidak ada Offer, rating, angka pengguna, izin, atau tanggal peluncuran rekaan.
- FAQ terstruktur harus sama dengan jawaban yang terlihat. Tidak menjanjikan FAQ rich result untuk situs korporat ini.
- Alamat kantor, tahun pendirian dan cakupan bahasa layanan tidak diinferensikan dari rencana internal. sameAs disediakan untuk profil sosial yang sudah diverifikasi, saat ini kosong.
- sitemap.xml hanya memuat 13 halaman publik. login/register/profile/reset-sandi/404 memakai noindex dan tidak dimasukkan.
- Lastmod mengikuti perubahan judul, deskripsi dan isi utama melalui src/seo-content-state.json. Build tanpa perubahan tidak memperbarui tanggal semua URL.
- robots.txt mengizinkan halaman publik dan menyebut sitemap. Ini bukan kontrol akses data privat.
- llms.txt dan llms-full.txt dipertahankan sebagai referensi opsional, tersinkronisasi dengan fakta/status publik. Google menyatakan file semacam ini tidak membantu atau merugikan visibilitas/peringkat Search, termasuk fitur AI. Jangan menjualnya sebagai cara instan muncul di Chrome, Gemini, AI Overviews, atau semua sistem AI.

## Langkah pemilik situs setelah publikasi

1. Buka Search Console dan pastikan kepemilikan properti domain unifras.com. Jangan menambahkan token verifikasi tebakan atau token milik akun lain.
2. Kirim https://unifras.com/sitemap.xml pada properti yang benar.
3. Gunakan URL Inspection pada beranda, /about, dan profil bisnis utama. Periksa akses crawler, canonical yang dipilih Google, status indeks serta permintaan pengindeksan bila diperlukan.
4. Periksa pengaturan kelayakan fitur AI yang tersedia pada properti Search Console sesuai dokumentasi Google saat ini. Dalam pekerjaan ini tidak ada akses akun pemilik atau perubahan pengaturan Search Console.
5. Validasi halaman dengan Rich Results Test/Schema Markup Validator. Tidak semua schema mempunyai tampilan khusus di hasil pencarian.
6. Setelah data nyata tersedia, lengkapi profil perusahaan dan profil sosial resmi dengan nama/domain yang konsisten. Pantau query brand dan halaman yang benar-benar mendapatkan impresi.

Indexing, posisi pertama, knowledge panel, dan pemilihan sumber oleh sistem AI tidak dijamin oleh deployment atau schema. Robots situs juga bukan satu-satunya faktor: aturan Cloudflare/WAF dapat memengaruhi crawler dan perlu diperiksa dari akun pemilik bila ada masalah.

## Sumber resmi

- Google Search Central, AI features and your website: https://developers.google.com/search/docs/appearance/ai-features
- Organization structured data: https://developers.google.com/search/docs/appearance/structured-data/organization
- Request recrawling: https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl
- Sitemap dates: https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap

Dokumentasi AI Google diperiksa langsung pada 3 Desember 2026. Verifikasi lokal tidak membuktikan status indeks Google atau bahwa Google sudah membaca versi terbaru.

## Perintah

Dari landing-page jalankan npm run corporate, npm run account, npm run legal, npm run head, npm run seo. Build penuh tetap mengikuti npm run build.

Uji npm run test:discovery dengan COMPANY_URL menunjuk preview dan CHROMIUM_EXECUTABLE menunjuk Chromium yang terpasang. Uji ini memeriksa 18 halaman, paritas FAQ, definisi terlihat, canonical, noindex, tautan/anchor, isi legal terhadap snapshot, berkas penemuan, dan subjek kontak per produk.


## Status badan usaha dikoreksi

Founder mengonfirmasi PT belum terdaftar. Organization tetap menggambarkan tim/
inisiatif dan tidak menyatakan legalName. Rencana nama PT ada pada teks About dan
footer dengan label yang jelas, serta referensi llms; bukan status hukum aktif.
Metadata, ikon, copyright dan gambar berbagi memakai merek UNIFRAS. Gambar berbagi
baru company-og-v4.png menggantikan versi lama yang memuat nama PT tanpa konteks.


## Penyelarasan profil dan sumber lama - 3 Desember 2026

Definisi publik diperluas agar menyebut keenam nama portofolio dan bidangnya, dengan status yang dibedakan. HTML, FAQ, Organization dan llms dibangun dari sumber yang sama. Kebijakan privasi lama terbukti masih menyebut app1/about dan seluruh portal seolah beroperasi; bagian cakupan serta fakta penyimpanan/pembayaran kini diselaraskan dengan implementasi. Ini tidak membuktikan bahwa Chrome/Gemini sudah mengambil versi baru atau bahwa indeks Google sudah diperbarui. Ringkasan AI yang dikirim pengguna tidak memiliki atribusi sumber sehingga penyebab spesifiknya tidak dipastikan.
