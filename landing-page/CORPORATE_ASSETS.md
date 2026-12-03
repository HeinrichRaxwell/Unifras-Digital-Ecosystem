# Aset visual website UNIFRAS

## Identitas korporat

- `src/brand/unifras-official-emblem.jpg` dan `unifras-official-full.jpg`: gambar
  asli dari founder, diberikan pada 3 Desember 2026.
- `scripts/build-brand.py`: turunan dibuat dengan Pillow tanpa menggambar ulang
  geometri. Lockup horizontal menggabungkan piksel lambang dan wordmark asli.
- `public/assets/unifras-emblem.webp`: lambang transparan.
- `public/assets/unifras-lockup.webp`: lambang dan wordmark horizontal beralas
  putih untuk header/footer. `unifras-logo-full.webp` menyimpan versi lengkap.
- Favicon PNG/ICO/SVG, ikon Apple dan manifest memakai lambang beralas putih
  supaya terbaca di browser gelap. SVG kompatibilitas berisi bitmap resmi.

## Identitas bisnis

- `public/assets/unifable-logo.webp`: gambar founder dari
  `WhatsApp Image 2026-11-30 at 6.42.49 PM.jpeg`. Simbol, orbit, controller,
  dan wordmark asli dipertahankan.
- `public/assets/pediatrika-logo.webp`: logo penuh asli dari
  `D:/Mobile Project/Flutter/Pediatrika/assets/logo/pediatrika_logo_full.png`.
  Lambang, wordmark, dan tagline asli dipertahankan.
- Brand lain memakai lambang induk; bukan pengenalan logo bisnis baru.

## Tipografi dan permukaan

Source Sans 3 variable di-host sendiri, dengan lisensi SIL OFL dalam
`public/fonts/SourceSans3-OFL.txt`. Shell aktif hanya mengimpor
`public/css/company.css`, tanpa display italic. Palet mengikuti identitas:
navy, mineral biru-abu, putih untuk permukaan baca. Pola garis pada hero dibuat
di CSS, bukan foto bangunan atau kantor yang diklaim dimiliki perusahaan.

## Foto kantor dan kartu sosial

Foto arsitektur pihak ketiga dan kartu sosial lamanya dikeluarkan.
Gambar baru disediakan langsung oleh founder pada sesi lanjutan:
`codex-clipboard-0MV8ZL.jpeg` (1376 x 768). Setelah framing manual 603 x 470
terlihat buram, founder meminta agent memilih ulang crop dari foto awal.
Versi aktif `public/assets/unifras-architecture-corner.webp` diambil langsung
dari koordinat (540,0)-(1280,480): 740 x 480 tanpa resize/upscale saat ekspor,
WebP quality 96. Fokus pada lengkungan atas dan sudut kanan fasad.

Background cover memakai focal point 80%/70%, dengan posisi khusus untuk
desktop sempit. Rasio bingkai tablet 600-768 px disesuaikan agar crop tidak
dibesarkan. Pemeriksaan sembilan viewport 320-1920 px memastikan skala gambar
tidak melebihi ukuran sumber dalam CSS pixel. Ini menggantikan framing manual
603 x 470 dan crop lama 425 x 360. Area tulisan/logo fasad di bawah potongan
sepenuhnya dikeluarkan dari aset hero. Tidak ada label
ilustrasi pada gambar dan tidak ada klaim kantor operasional.

Hero memakai CSS background; logo tidak dapat di-drag dan klik kanan pada
area media diblokir. Ini penghambat unduh langsung, bukan DRM: screenshot,
DevTools dan pengambilan URL aset tetap mungkin di browser publik.

`public/assets/company-og-v3.png` adalah desain grafis identitas korporat,
1200 x 630, dibuat dari logo resmi dan teks melalui `scripts/build-social.cjs`.
Ini komposisi grafis kartu berbagi, bukan foto AI. Jalankan `npm run social`
saat preview aktif; set `COMPANY_URL` dan `CHROMIUM_EXECUTABLE` bila diperlukan.

## Sumber halaman dan verifikasi

- `src/site-layout.mjs`: header, footer, metadata, versi aset.
- `src/corporate-pages.mjs`: halaman korporat dan profil bisnis.
- `src/business-details.js`: tujuan, pengguna, fokus, FAQ per bisnis.
- `scripts/build-account.mjs`, `public/js/account.js`: halaman dan alur akun.
- `src/legal/*.html`: snapshot kebijakan publik; build mempertahankan isinya.
- `npm run legal:review-vault`: impor vault untuk peninjauan editorial terpisah.
- `npm run test:corporate` dan `npm run test:experience`: pengujian tampilan,
  navigasi, aset, keterbacaan, dan akun. Mutasi akun disimulasikan tanpa membuat
  akun, mengirim email, atau mengubah data produksi.
