# Aset visual website korporat

- `public/assets/company-architecture.jpg`: ilustrasi fotografi arsitektur,
  diunduh dari `https://images.unsplash.com/photo-1487958449943-2429e8be8625?auto=format&fit=crop&w=1600&q=85&fm=jpg`.
  Sumber: Unsplash, lisensi platform https://unsplash.com/license.
  Tidak digunakan sebagai foto kantor, aset properti, atau proyek UNIFRAS.
- `public/assets/unifable-logo.webp`: logo asli dari gambar yang diberikan
  founder (`WhatsApp Image 2026-11-30 at 6.42.49 PM.jpeg`). Ruang putih luar
  dipangkas; simbol UF, orbit, controller dan wordmark tidak digambar ulang.
- `public/assets/pediatrika-logo.webp`: salinan logo penuh asli dari aplikasi
  `D:/Mobile Project/Flutter/Pediatrika/assets/logo/pediatrika_logo_full.png`.
  Lambang jerapah dan anak serta tagline asli dipertahankan.
- `public/fonts/plex-sans-{400,500,600,700}.woff2`: IBM Plex Sans self-hosted,
  diambil dari distribusi Google Fonts. Lisensi: `public/fonts/IBMPlexSans-OFL.txt`.
  IBM Plex Sans dipakai untuk teks dan form, Switzer untuk display.
- Instrument Serif dan ilustrasi brand pengganti tidak digunakan pada shell
  korporat; berkas lama dipertahankan untuk kompatibilitas.
- `public/assets/company-og-v2.png`: kartu sosial dengan tipografi dan warna
  terbaru, ukuran 1200 × 630.
- `public/assets/favicon.svg`: logo yang sudah ada di workspace dipertahankan;
  tidak diganti dengan simbol atau logo hasil rancangan ulang.

Logo korporat: `company-symbol.svg` menyalin logo yang tersedia di workspace
tanpa perubahan bentuk. PNG 512/192/180 dirender dari SVG yang sama untuk
schema, manifest, dan ikon Apple. Logo header dan produk memakai transparansi.
Favicon dan footer memakai varian beralas putih, dengan bentuk logo yang sama.

## Halaman akun dan kebijakan

- `src/site-layout.mjs`: satu sumber header, footer, metadata dan versi aset.
- `scripts/build-account.mjs` dan `public/js/account.js`: halaman akun tanpa
  Panda, ikon OAuth yang tidak berfungsi, atau ilustrasi pengganti identitas.
- `src/legal/*.html`: snapshot isi kebijakan yang sudah dipublikasikan sebelum
  perubahan desain ini. Build hanya memperbarui penyajiannya.
- `npm run legal:review-vault`: mengimpor vault ke `.audit/legal-vault-review`
  untuk peninjauan editorial; tidak menimpa kebijakan publik secara otomatis.
- Uji UI: `npm run test:corporate` dan `npm run test:experience`.
  Mutasi akun pada pengujian disimulasikan, tanpa mengirim email atau membuat
  akun produksi. `COMPANY_URL` memilih origin; `PLAYWRIGHT_MODULE` dan
  `CHROMIUM_EXECUTABLE` dapat memilih instalasi browser yang sudah tersedia.

Arah visual terbaru: corporate architectural, navy dan abu mineral.
Switzer self-hosted digunakan untuk display, IBM Plex Sans untuk teks/form.
Tidak ada font italic dalam shell. `corporate-theme.css` memusatkan tema lintas
halaman. Header merapat lewat IntersectionObserver, tanpa handler scroll per-frame.
Unifable memakai alfa transparan; logo Pediatrika mempertahankan alfa sumber asli.

Pembaruan kontras: `company-symbol-backed.svg` menambahkan alas putih pada
logo yang sama, khusus footer, favicon, manifest dan ikon Apple. Header serta
logo Pediatrika/Unifable tetap menggunakan aset transparan.
