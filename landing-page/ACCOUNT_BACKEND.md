# Backend akun landing — 3 Desember 2026

## Runtime dan batas arsitektur

`src/account-api.mjs` menangani register/login/logout, me, SSO ticket, profil,
foto, kode verifikasi, ganti sandi serta lupa/reset sandi. Express dan Worker
memakai handler yang sama. Ini memperbaiki runtime landing yang diwarisi;
belum merupakan migrasi identitas ke Central Brain.

Express memakai `src/account-local.cjs`: file akun/profil lama dipertahankan,
penulisan melalui temporary file lalu rename, seluruh operasi akun diserialkan
dalam satu proses. Tidak membuat akun default. `AUTH_DATA_DIR` mengisolasi data
tes; jangan menjalankan beberapa proses penulis pada folder yang sama.

Worker memakai Durable Object SQLite `LandingAccounts`, binding `ACCOUNTS`,
dengan ID nama stabil `landing-accounts-v1`. Versi sesi, pencabutan token,
register bersamaan, OTP dan reset diputuskan oleh penyimpanan konsisten ini.
KV lama hanya menjadi sumber impor pertama `user:`/`profile:` per key; bukan
otoritas akun setelah key diimpor. State publik lain tetap memakai KV.
Avatar dipecah ke beberapa potongan agar tidak melampaui batas nilai storage.
Satu coordinator cukup untuk tahap saat ini; sharding/load test belum dilakukan.

**Rollback:** jangan mengaktifkan kembali handler akun lama yang hanya membaca
KV setelah pengguna mengubah data pada versi ini. KV lama tidak diperbarui.
Rollback kode harus tetap memakai binding/class/ID coordinator yang sama,
atau lakukan migrasi data terencana lebih dahulu. Jangan hapus namespace DO.

## Sesi, sandi dan profil

- JWT HS256 purpose session, expiry wajib, identitas dan auth_version diperiksa
  kembali di penyimpanan pada tiap pemeriksaan sesi. Token reset bukan sesi.
- Logout POST mengembalikan semua header Set-Cookie, menghapus host/domain
  cookie dengan Max-Age=0/Expires serta mencabut token aktif. GET logout lama
  tetap tersedia untuk tautan navigasi; cross-site fetch ditolak. Logout via
  navigasi GET tanpa metadata browser masih dapat dipicu dari luar.
- Perubahan/reset sandi benar-benar mengganti hash dan menaikkan auth_version.
  Sesi lama landing ditolak; perubahan lewat profil memperbarui sesi saat ini.
- Hash baru PBKDF2-SHA256 100k sesuai runtime Worker yang diwarisi. Scrypt lokal
  dan plaintext lama yang sebelumnya didukung hanya dibaca untuk verifikasi
  migrasi, lalu di-upgrade setelah login berhasil. Tidak membuat plaintext baru.
- Reset memakai token acak opak, digest pada storage, expiry 60 menit, dan
  konsumsi terkoordinasi. OTP enam digit, expiry 10 menit, jeda kirim 60 detik,
  maksimal lima kode salah. Salah kode menghasilkan 400 dan tetap inline.
- Validasi nama, email, phone, consent, tipe JSON serta batas body 400 KB.
  Avatar hanya data URL PNG/JPEG/WebP dengan magic signature dan maksimum
  256 KB setelah resize; file browser maksimum 2 MB. SVG/URL arbitrary ditolak.
- Profil publik tidak memuat hash/token; gambar tidak dimasukkan ke cookie.
  Empty phone dan picture:null tidak menghidupkan kembali nilai lama.
- Redirect dibatasi origin sendiri/daftar host HTTPS ekosistem, tanpa userinfo
  atau port asing. Token hanya diteruskan ke Cell yang dituju.
- Respons akun private/no-store; storage/provider error tidak disamarkan
  sebagai perubahan profil/sandi yang berhasil. Tidak ada OTP/dev_code di API.

Pencabutan sesi ini berlaku pada validator landing. Cell masih memverifikasi
JWT secara mandiri; pencabutan lintas semua service memerlukan penyatuan
validator Central Brain. Tidak ada perubahan pembayaran/Cell dalam patch ini.

## Pengiriman email

Handler hanya mengantrekan email. UI menyatakan pengiriman dijadwalkan,
bukan membuktikan email sudah tiba di inbox.

- Lokal: BullMQ + Redis, queue `landing-account-email` terpisah dari struk PPOB.
  Isi `ACCOUNT_EMAIL_REDIS_URL`, `RESEND_API_KEY`, `EMAIL_FROM`, lalu jalankan
  `npm run worker:account-email --prefix landing-page` dari root proyek.
  API dan worker harus memakai konfigurasi Redis yang sama. Lima percobaan,
  exponential backoff, job selesai dihapus. Job kedaluwarsa tidak dikirim.
- Edge Cloudflare: tidak memakai proses Redis/BullMQ. Durable outbox + alarm
  menyimpan pekerjaan di coordinator dan mengirim lewat Resend dengan retry,
  expiry dan idempotency key. Panggilan provider tidak memegang lock handler
  akun. Ini adaptasi runtime edge, bukan klaim migrasi BullMQ global selesai.
- `RESEND_API_KEY` dan `EMAIL_FROM` wajib; tidak fallback ke sender onboarding.
  Kesalahan provider dilaporkan generik tanpa body rahasia. Retry habis dicatat
  sebagai error operasional generik; dashboard status per email belum dibuat.
- Nama konfigurasi EMAIL_FROM/JWT_SECRET/RESEND_API_KEY terverifikasi tersedia
  pada Worker. Nilainya tidak dibaca/ditampilkan. Verifikasi domain sender,
  inbox delivery nyata dan spam placement belum dibuktikan oleh pengujian ini.

## Menjalankan lokal dan tes

JWT_SECRET wajib di production. Development tanpa secret memakai random key
per proses; sesi akan hilang setelah restart. Untuk SSO lokal, set secret sama
secara eksplisit di service terkait; tidak ada hardcoded fallback bersama.
Google OAuth lokal mempertahankan akun sah dan memakai state + PKCE, email
terverifikasi, serta sesi baru yang bisa dicabut. Login Google tidak ditambahkan
ke Worker; tidak ada tombol Google pada halaman akun publik saat ini.

```powershell
npm install
npm install --prefix landing-page
npm run test:account-api --prefix landing-page
$env:CHROMIUM_EXECUTABLE='C:/path/to/chrome.exe'
npm run test:account-browser --prefix landing-page
```

- Handler dan HTTP: password hash benar-benar berubah, cookie/replay,
  OTP/expiry/attempts, reset/reuse, profile/avatar, kegagalan dependencies,
  migrasi hash dan penulisan file. Mail transport fixture; bukan akun nyata.
- Workerd/SQLite/KV: provider HTTP diintersep, mail consumer benar-benar
  dipanggil, avatar melampaui satu nilai storage, restart persistence,
  register/reset paralel, sesi lama serta SSO bounce setelah logout.
- Browser: register dengan consent, login, save nama/avatar, reload/relogin,
  logout dan pesan layanan email belum tersedia, memakai HTTP API asli serta
  folder sementara. Tidak mengintersep respons API akun pada tes ini.
- Tes tampilan `check-site-experience.cjs` tetap memakai API fixture dan tidak
  membuktikan backend. `--flows-only` menjalankan alur tanpa audit layout ulang.

File akun/profil/daftar email lokal di-ignore dan dikeluarkan dari tracking Git;
file di disk tetap ada. Penghapusan tracking tidak membersihkan riwayat Git.
Tidak ada akun, email, password atau transaksi produksi dimutasi untuk tes.
