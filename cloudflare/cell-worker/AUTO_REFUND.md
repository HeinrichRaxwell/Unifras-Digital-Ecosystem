# Autorefund UNIFRAS Cell

Implementasi: 3 Desember 2026. Toggle Worker: `MIDTRANS_AUTO_REFUND=true`.

## Alur

1. Pembayaran diverifikasi melalui Core API Midtrans, termasuk nominal dan
   ikatan transaksi ke invoice. Pembayaran harus sudah settlement.
2. Pengisian harus FAILED dengan jawaban final eksplisit Gagal/Failed dari
   provider. Pending, timeout (kode 01/70), kode 03/99, atau hasil ambigu tidak direfund.
3. Worker mengambil lease atomik pada `transactions.refund_status`. Pekerjaan
   dan refund_key disimpan di app_meta sebelum menghubungi Refund API.
4. Permintaan menggunakan transaction_id terverifikasi dan refund_key tetap
   `UNF-REFUND-<reference_id>`. Timeout tidak menghasilkan kunci baru.
5. Respons approved hanya berarti permintaan diterima: status refund PENDING.
   Dana baru ditandai kembali setelah Get Status menunjukkan refund penuh
   dengan bank_confirmed_at yang mencakup seluruh nominal.
6. Kegagalan final diproses langsung di background. Cron 5 menit memulihkan
   pekerjaan tertunda, timeout, dan lease yang kedaluwarsa.

Tidak ada kredit wallet otomatis untuk pembayaran melalui gateway. Refund
wallet tetap berlaku untuk transaksi yang awalnya dibayar memakai saldo.
Refund wallet admin diblokir ketika refund gateway sedang diproses.

## Batasan yang disengaja

- Dukungan metode mengikuti Refund API Midtrans: DANA, GoPay, ShopeePay, OVO,
  QRIS, kartu, Kredivo, dan Akulaku. API tetap harus aktif pada akun merchant.
- Metode yang tidak didukung, refund parsial/konflik, atau penolakan permanen
  masuk MANUAL_REVIEW. Sistem tidak berpura-pura dana sudah dikembalikan.
- Inisiasi otomatis dibatasi transaksi 7 hari terakhir; refund_key tidak
  digunakan ulang setelah 7 hari dari percobaan pertama.
- Maksimal 6 percobaan POST per pekerjaan; polling Get Status tidak membuat
  refund baru. Lease aktif dan jeda polling mencegah request bersamaan.
- Sandbox memakai API sandbox. Verifikasi sandbox tidak membuktikan bahwa
  kemampuan refund akun production sudah diaktifkan atau saldo merchant cukup.

## Pemeriksaan URL webhook

GET/HEAD mengembalikan HTTP 200 JSON untuk health check. POST kosong, payload
tes tidak valid, atau referensi tidak dikenal di-acknowledge tanpa perubahan
transaksi. Notifikasi transaksi tetap harus lolos signature dan verifikasi
nominal. Refund juga diverifikasi ulang lewat Core API.

HTTP 200 untuk health check tidak membuktikan pengiriman dari jaringan
Midtrans sudah pulih; periksa Test notification URL dan Retry setelah deploy.

## Verifikasi live

- 149 uji alur Worker, 13 self-check, dan 11 skenario browser lulus.
- Setelah deploy, GET/HEAD/POST kosong ke webhook mendapat HTTP 200 JSON.
- Transaksi sandbox `UNFS437YT4QR44B` teramati berpindah dari PAID + FAILED +
  QUEUED ke REFUNDED + FAILED + SUCCESS, dengan refund_destination original.
  Pengujian ini memakai pesanan gagal yang sudah ada, tanpa pembelian baru.
- Pengiriman dari dashboard Midtrans tetap harus diperiksa dengan Test
  notification URL / Retry; probe dari koneksi lokal bukan pengganti bukti itu.

## Sumber

- https://docs.midtrans.com/reference/refund-transaction
- https://docs.midtrans.com/reference/get-transaction-status
- https://docs.midtrans.com/docs/https-notification-webhooks
