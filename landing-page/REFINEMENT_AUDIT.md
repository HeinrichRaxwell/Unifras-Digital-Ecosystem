# Corporate refinement - 3 Desember 2026

## Ruang lingkup yang diselesaikan

Pekerjaan melanjutkan perubahan lokal setelah commit a5bddde. Permintaan logo
merupakan bagian dari pembaruan seluruh pengalaman korporat.

- Beranda, perusahaan, kontak, dan enam profil bisnis memakai isi dan shell
  bersama. Setiap bisnis menjelaskan tujuan, pengguna, fokus, status, dan FAQ.
- Hero dikembalikan ke komposisi foto kanan sesuai koreksi terakhir founder.
  Gambar baru berasal langsung dari founder; koreksi terakhir meminta
  close-up sudut fasad. Area nama/logo sepenuhnya berada di luar crop.
- Label ilustrasi dihapus sesuai koreksi founder. Gambar tidak diklaim
  sebagai kantor operasional. Foto pihak ketiga lama dan kartu sosialnya dihapus.
- Logo korporat berasal dari dua gambar asli founder. Favicon/footer tetap
  punya alas putih. Logo produk asli dipertahankan.
- Menu bisnis desktop dan daftar seluler mencakup seluruh portofolio. Header
  merapat saat scroll; menu akun/sesi dan akses profil tetap dipertahankan.
- Klik kanan dan drag pada area logo/hero dibatasi. Hero memakai background
  CSS, logo memakai pointer-events dan user-drag yang sesuai. Ini bukan DRM;
  DevTools, pengambilan URL aset, dan screenshot tetap mungkin.
- Login, register, reset, profil, kebijakan, dan 404 memakai desain yang sama.
  Snapshot isi kebijakan tidak diubah.
- Metadata sosial memakai kartu orisinal 1200 x 630; ikon manifest/Apple
  memiliki versi cache baru untuk identitas yang diperbarui.

## Arah visual

Corporate editorial: navy, mineral biru-abu, Source Sans 3 variable,
identitas asli, ruang baca, dan hierarki informasi. Hero foto dipertahankan
sesuai pilihan founder. Tidak ada display italic atau angka pencapaian fiktif.
DFII internal: impact 4, fit 5, feasibility 5, performance 5, risk 4 = 15.

## Pemeriksaan

- Build produksi: lulus.
- Wrangler deploy dry run: lulus.
- check-corporate.cjs: lulus pada 1440, 768, 390, 320 px; filter, navigasi,
  tautan produk, kontak, mode tanpa JavaScript, dan menu akun.
- check-site-experience.cjs: lulus; shell/halaman, keterbacaan, aset, kebijakan,
  login, daftar, reset, profil, avatar, kode keamanan dan logout.
- check-refinement.cjs: metadata, kontras teks, referensi aset, menu bisnis,
  navigasi responsif, halaman 404, hero/media dan error state profil.
- Screenshot desktop dan seluler diperiksa langsung. Artefak lokal berada
  di .audit dan tidak dimasukkan ke Git.
- Seluruh mutasi akun selama tes menggunakan API simulasi, tanpa membuat
  akun, mengirim email, mengubah data produksi atau menjalankan pembayaran.
- Tidak ada blanket ignore desain. Exception sempit hasil triage dijelaskan
  di bawah dan dipersist melalui CLI Impeccable.

## Lanjutan setelah compact: hero, print dan backend akun

- Hero memakai framing terakhir founder 603 x 470, bukan crop lama 425 x 360.
  Screenshot desktop 1440 dan seluler 390 diperiksa kembali. Nama pada fasad
  tidak tampak dan tidak ada label ilustrasi.
- Perbaikan nyata triage: CTA hero serta caption kini terbaca pada media cetak.
  Pemeriksaan kontras layar dan print lulus.
- Logical padding/gutters yang benar dirender keliru oleh detektor statis.
  Exception `cramped-padding` dibatasi per berkas pada sembilan halaman
  korporat/produk. Tiga label kontak dalam klausul legal berbeda dipertahankan;
  exception `repeated-container-text` hanya pada syarat-ketentuan.html.
- Exception dicatat melalui `impeccable hooks ignore-value`, bukan menonaktifkan
  rule atau mengabaikan seluruh berkas. Tidak ada exception low-contrast.
  Scan akhir dengan config pada sepuluh halaman tersebut: 0 temuan tersisa.
- Handler backend akun kini dibagi antara Express dan Worker. Tes handler asli,
  HTTP, browser tanpa mock API, dan workerd/SQLite terisolasi dibedakan dari
  suite tampilan yang tetap memakai API fixture. Lihat ACCOUNT_BACKEND.md.

### Hero: crop ulang dari foto awal

Framing manual founder 603 x 470 diganti atas permintaannya karena terlihat
buram. Hero kini memakai crop 740 x 480 langsung dari foto awal 1376 x 768,
koordinat (540,0)-(1280,480), tanpa membesarkan aset saat ekspor. Fokus tetap
detail lengkungan dan sudut kanan; nama pada fasad tidak masuk crop.

Focal point dan rasio bingkai tablet disesuaikan khusus pada area foto.
Pemeriksaan geometri di sembilan viewport 320-1920 px memastikan gambar tidak
dibesarkan melampaui sumber dalam CSS pixel. Screenshot desktop, HP dan tablet
diperiksa; regresi ukuran sumber ditambahkan ke check-refinement.cjs.

### Triage hook lanjutan: app.css

Tiga laporan `gray-on-color` pada CSS hasil build lama memasangkan utility
`text-slate-300/400/500` dengan `bg-emerald-500` yang didefinisikan terpisah.
Tidak satu pun dari 18 HTML aktif mereferensikan app.css. Pemeriksaan browser
produksi pada beranda, login, register, profil, Unifable dan syarat penggunaan
menunjukkan hanya company.css yang dimuat, tanpa elemen bg-emerald-500.

Exception `gray-on-color` dibatasi ke `landing-page/public/css/app.css` melalui
CLI `impeccable hooks ignore-value`, bukan global rule/file ignore. CSS dan
tampilan produksi tidak diubah. Tiga temuan warna tidak muncul lagi pada scan
configured. Advisory bounce-easing lama pada stylesheet yang sama tetap
berdiri dan tidak termasuk triage tiga temuan warna ini.

## Batas dan pekerjaan berikutnya

- Profil pendiri/tim, alamat lengkap, nomor bisnis, legalitas tambahan, dan
  bukti produk tetap menunggu informasi asli yang disetujui founder.
- Rancangan unifable.unifras.com disiapkan di UNIFABLE_SITE_PLAN.md; host
  studio, DNS, katalog judul, atau rilis game belum dibuat/diumumkan.
- Pembaruan ini hanya untuk landing korporat. Relay IP Digiflazz dan integrasi
  wallet Central Brain tetap merupakan pekerjaan backend terpisah.


## Corporate content and discovery ? 3 December 2026

- Reworked home/About and all six business profiles around the company definition, user needs, availability and relevant contact actions. Moved long-term exploration off the homepage. Added privacy contact guidance and product-specific subjects for every contact channel.
- Scoped header logo to 160px desktop, 140px mobile and 128px small mobile; brand click target remains at least 44px high. Footer mark and source hero crop retained.
- Clarified account copy around profile/security without promising universal service access. Published legal prose was not rewritten; factual/operational conflicts are recorded in CONTENT_READINESS.md and must not be called legally final.
- Added consistent Organization/legalName, WebSite, page and Brand entities to 13 public pages; exact visible FAQ parity; retained noindex on private/account/error pages. Removed inferred physical office/founding facts from machine-readable descriptions.
- Sitemap modification dates now follow content hashes rather than refreshing on every build. llms files remain optional reference material, not a Google ranking mechanism. Owner Search Console work is documented in SEO_DISCOVERY.md.
- Passed corporate responsive/menu/asset checks at 1440/768/390/320, contrast/print and source-image scaling checks, 18-page discovery/content/link/policy-snapshot checks, unchanged-build stability, UI fixture flows, and an actual isolated browser account flow (registration/profile/avatar/logout/login). Real inbox delivery and Google indexing are not established by these tests.
- Inspected screenshots of updated desktop/mobile pages, including smaller header, login, registration, About and footer. Worker dry-run preserves all account coordinator bindings and succeeds.
