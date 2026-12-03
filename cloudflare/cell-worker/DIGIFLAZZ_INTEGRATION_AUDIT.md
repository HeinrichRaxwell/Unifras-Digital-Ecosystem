# Audit Integrasi Digiflazz — UNIFRAS Cell

Ditinjau: 3 Desember 2026 (Asia/Jakarta).

## Lingkup dan bukti

Audit mencakup 14 halaman dokumentasi resmi yang relevan dengan API Buyer PPOB: overview, persiapan, saldo, katalog, deposit, prabayar, inquiry dan pembayaran pascabayar, cek status, inquiry PLN, test case, response code, webhook, dan alasan gagal. Materi Hotel, API Seller, serta protokol Jabber/IRS/FM/Otomax berada di luar layanan Cell yang diperiksa.

Dokumentasi diunduh pada 2 Desember 2026 dan diselesaikan pembacaannya pada 3 Desember 2026. Endpoint utama juga dicocokkan dengan dokumentasi resmi dan pengujian jaringan saat audit. Salinan sumber dan hasil pengujian tanpa kredensial tersedia di direktori audit lokal.

Implementasi yang ditelusuri: `src/digiflazz.js`, `src/digiflazz-webhook.js`, `src/pesanan.js`, `src/katalog.js`, `src/index.js`, dan `uji-alur.mjs`.

## Hasil pengujian langsung

### Webhook Digiflazz D8v7Rg

- Endpoint pemicu ping resmi Digiflazz menerima permintaan dengan HTTP 204 tanpa body. HTTP 204 di sisi pemicu tidak sama dengan hasil delivery ke Cell.
- Ping yang benar-benar dikirim Digiflazz datang ke `/api/webhook/digiflazz` memakai `Go-http-client/2.0`, tanpa `X-Digiflazz-Event` dan tanpa `X-Hub-Signature`.
- Sebelum koreksi, Worker menolak ping tersebut dengan HTTP 403 karena mengharuskan signature sebelum mengenali payload ping.
- Setelah koreksi dan deploy, ping resmi yang sama diterima Worker dengan HTTP 200 dan outcome `ok`.
- Payload callback transaksi tanpa signature tetap ditolak dengan HTTP 403.
- Callback bertanda tangan sah dengan referensi uji yang tidak ada di database dibalas HTTP 200 dengan `processed: false`; tidak ada transaksi pelanggan yang diubah.

Ping membuktikan keterjangkauan URL. Ping tanpa signature tidak membuktikan bahwa secret yang dimasukkan di dashboard Digiflazz sama dengan secret Worker. Pembuktian itu memerlukan event transaksi `create`/`update` bertanda tangan dari Digiflazz.

### Email notifikasi Midtrans yang ikut ditelusuri

Email dengan endpoint `/api/webhook/midtrans` menyangkut Midtrans, bukan Digiflazz. Payload order `UNFZ74XGMBYWT9Q` berisi status `expire` dengan expiry time 2 Desember 2026 pukul 16:32:49.

Payload kedaluwarsa tersebut diuji ulang dua kali dengan signature aslinya. Endpoint saat audit membalas HTTP 200 dan status `EXPIRED` pada kedua permintaan. Pembacaan ulang database melalui API menunjukkan pembayaran `EXPIRED`; pengisian tidak dijalankan. Penyebab kegagalan delivery di waktu sebelumnya belum dapat disimpulkan tanpa log historisnya.

## Ketidaksesuaian yang sudah diperbaiki

1. **Signature cek saldo.** Formula yang benar memakai sufiks `depo`, sedangkan kode sebelumnya memakai `cek-saldo`. Endpoint tetap `/v1/cek-saldo` dan command tetap `deposit`; yang diperbaiki adalah input MD5.
2. **Pengenalan ping asli.** Payload yang memiliki `sed`, `hook_id`, dan objek `hook`, serta tidak memiliki field transaksi `data`, kini dapat dikonfirmasi tanpa header signature. Jalur ini hanya membalas konfirmasi koneksi. Jalur callback transaksi tetap memeriksa HMAC atas raw body.

Regresi yang diuji mencakup ping unsigned, signature salah, transaksi yang mencoba menyamar sebagai ping, tidak adanya pengiriman order akibat ping, dan kontrak request cek saldo. Hasil: 94 pemeriksaan alur dan 13 self-check lulus.

## Kontrak yang sudah sesuai

| Area | Hasil pemeriksaan |
|---|---|
| Transport API | Request Buyer memakai POST dengan JSON. |
| Signature top-up | MD5 dari username, API key, dan ref_id. |
| Signature katalog | Memakai sufiks `pricelist`. |
| Inquiry PLN | Signature menggunakan customer_no dan membaca pembungkus `data`. |
| Katalog | Disimpan di database, disinkronkan tiap 30 menit; flag buyer/seller dan stok diperiksa. |
| Status prabayar | Cek ulang menggunakan ref_id yang sama, bukan membuat referensi baru. |
| Webhook transaksi | Memverifikasi `X-Hub-Signature` berbentuk HMAC-SHA1 atas raw body. |
| Respons pending | Tidak dianggap sukses; pemeriksaan berkala menangani transaksi yang belum final. |
| Refund saldo | Jalur pembayaran wallet memiliki pengembalian saldo dan perlindungan refund berulang. |

## Hal yang masih harus diselesaikan

### 1. Konfigurasi IP dan API key sesuai mode

RC 45 berarti IP request tidak dikenali dan harus dicocokkan dengan whitelist pada mode API yang dipakai. Dokumentasi membedakan pengaturan development dan production. RC 41 juga mengharuskan kecocokan API key dengan mode tersebut.

Dua transaksi yang diperiksa sebelumnya menunjukkan IP keluar Cloudflare yang berbeda dan keduanya ditolak RC 45. Kode saat audit masih mengakses API Digiflazz secara langsung; belum ada konfigurasi jalur egress khusus di klien Digiflazz.

Kecocokan development key, production key, dan whitelist pada akun Digiflazz belum diverifikasi dari dashboard. Kode masih memakai satu nama `DIGIFLAZZ_API_KEY`; nilainya tidak boleh diasumsikan sesuai untuk kedua mode.

IP Digiflazz `52.74.250.133` yang disebut pada halaman persiapan adalah IP Digiflazz untuk diizinkan pada sistem penerima. Itu tidak menggantikan IP keluar server Cell yang perlu didaftarkan pada akun Buyer.

### 2. Pengujian harus menggunakan test case resmi

Dokumentasi prabayar menetapkan SKU `xld10` beserta nomor test khusus untuk skenario sukses, gagal, pending-lalu-sukses, dan pending-lalu-gagal. Seluruh pengujian development harus menyertakan `testing: true` secara eksplisit.

Kode saat audit sudah memberi `testing: true` pada order yang berasal dari Midtrans sandbox, tetapi masih meneruskan SKU katalog dan nomor yang dipilih pengguna. Ini belum mengikuti fixture pengujian resmi Digiflazz. Jangan menganggap pemilihan sembarang produk Telkomsel pada sandbox membuktikan top-up produksinya bekerja, dan jangan diam-diam mengganti produk/nomor pelanggan dengan fixture XL.

Pengujian berikutnya perlu jalur sandbox yang jelas menggunakan fixture resmi serta development key dan whitelist yang sesuai. Setelah itu uji event signed `create`/`update` dari Digiflazz.

### 3. Batas waktu pemeriksaan ulang

Dokumentasi menyarankan jarak setidaknya satu menit untuk request transaksi/data yang sama. Jadwal otomatis saat ini menunggu beberapa menit, tetapi jalur pemanggilan manual belum memiliki pembatas menyeluruh terhadap request yang berdekatan.

Dokumentasi juga melarang cek ulang transaksi prabayar yang melewati 90 hari karena dapat membuat transaksi baru. Cron saat ini membatasi pencarian ke satu hari terakhir; pembatas umur yang sama belum diterapkan langsung pada semua pintu pemanggilan manual `prosesOrder`.

### 4. Batas harga pembelian

API top-up menyediakan `max_price`. Payload saat audit belum memakainya. Sebelum produksi, simpan snapshot batas biaya yang disetujui pada saat checkout lalu gunakan batas itu saat mengirim order, supaya perubahan harga katalog tidak menaikkan biaya pembelian melewati batas yang telah ditetapkan.

### 5. Pascabayar merupakan alur tersendiri

Dokumentasi mensyaratkan `inq-pasca`, dilanjutkan `pay-pasca` dengan ref_id yang sama, serta `status-pasca` untuk pengecekan status. Pembayaran harus dilakukan pada tanggal yang sama dengan inquiry.

PBB, E-Money, dan SAMSAT memiliki field/format tambahan. Sinkronisasi saat ini hanya mengambil katalog prepaid, dan klien Worker belum menyediakan command pascabayar tersebut. Kehadiran kategori tagihan di UI tidak boleh dianggap sebagai bukti dukungan pembayaran pascabayar yang lengkap.

### 6. Batas katalog dan atribut produk

Full price list dibatasi satu kali per lima menit; query per satu kode dibatasi satu kali per detik. Sinkronisasi otomatis 30 menit berada di atas interval tersebut. Permintaan sinkronisasi admin yang berulang tetap perlu pembatas tersendiri.

Atribut `multi`, cut-off, dan deskripsi produk tersedia di katalog resmi, tetapi belum dipertahankan seluruhnya pada tabel produk Worker. Atribut tersebut perlu dipertimbangkan sebelum menampilkan ketersediaan produk secara lebih presisi.

### 7. Status refund bukan status pengisian

Pembayaran Midtrans yang `PAID` dengan pengisian `FAILED` tidak otomatis berarti refund ke DANA sudah berlangsung. Refund wallet dan refund pembayaran eksternal adalah proses berbeda. UI sudah menampilkan status refund sebenarnya, sehingga nilai `NONE` ditampilkan sebagai belum diproses.

## Urutan tindak lanjut

1. Cocokkan mode development, API key, dan whitelist IP pada akun Buyer.
2. Tetapkan jalur keluar server yang sesuai dengan whitelist tersebut.
3. Jalankan empat test case prabayar resmi tanpa pembayaran produksi.
4. Verifikasi callback transaksi bertanda tangan, bukan hanya ping.
5. Tambahkan pembatas request/umur ref_id dan batas harga sebelum membuka produksi.
6. Implementasikan pascabayar sebagai fase terpisah dengan inquiry dan pembayaran yang terikat.

## Daftar dokumentasi yang dibaca

1. [Overview API](https://developer.digiflazz.com/api/)
2. [Persiapan Buyer](https://developer.digiflazz.com/api/buyer/persiapan/)
3. [Cek saldo](https://developer.digiflazz.com/api/buyer/cek-saldo/)
4. [Daftar harga](https://developer.digiflazz.com/api/buyer/daftar-harga/)
5. [Deposit](https://developer.digiflazz.com/api/buyer/deposit/)
6. [Top-up prabayar](https://developer.digiflazz.com/api/buyer/topup/)
7. [Cek tagihan](https://developer.digiflazz.com/api/buyer/cek-tagihan/)
8. [Bayar tagihan](https://developer.digiflazz.com/api/buyer/bayar-tagihan/)
9. [Cek status](https://developer.digiflazz.com/api/buyer/cek-status/)
10. [Inquiry PLN](https://developer.digiflazz.com/api/buyer/inquiry-pln/)
11. [Test case](https://developer.digiflazz.com/api/buyer/test-case/)
12. [Response code](https://developer.digiflazz.com/api/buyer/response-code/)
13. [Webhook](https://developer.digiflazz.com/api/buyer/webhook/)
14. [Alasan gagal](https://developer.digiflazz.com/alasan-gagal/)
