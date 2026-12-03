# Diagnosis notifikasi Midtrans - 3 Desember 2026

## Penyebab HTTP 403 yang terkonfirmasi

Security Events Cloudflare untuk host `cell.unifras.com`, path
`/api/webhook/midtrans`, pada 3 Desember 2026 menunjukkan:

- Action: `managed_challenge`
- Source: `botFight`
- Rule ID: `bot_fight_mode`
- Contoh waktu: 08:34:51, 08:35:51, 08:36:55, dan 09:00:37 WIB.

Waktu tersebut cocok dengan delivery Midtrans yang gagal. Challenge terjadi
di lapisan Cloudflare sebelum request mencapai Worker. Ini berbeda dari
whitelist IP outbound Digiflazz.

Replay notifikasi refund yang sama dari koneksi pengujian mendapatkan HTTP 200
dan lolos verifikasi signature. Keberhasilan replay dari satu sumber tidak
membuktikan bahwa request dari jaringan Midtrans sudah bebas challenge.

Kredensial lokal dapat membaca Security Events lewat GraphQL, tetapi API
pengaturan keamanan dan ruleset menolak akses (HTTP 403). Pengaturan keamanan
zone tidak diubah oleh perbaikan ini.

## Tindakan dashboard yang masih diperlukan

Untuk Bot Fight Mode biasa, Cloudflare mendokumentasikan bahwa custom WAF
Skip Rule tidak dapat mengecualikannya. Pengaturan tersedia melalui
Security > Settings > Bot traffic > Bot Fight Mode.

Nonaktifkan Bot Fight Mode agar webhook otomatis tidak terkena challenge,
kemudian gunakan Retry di delivery Midtrans. Jika perlindungan bot harus tetap
aktif, gunakan produk/jalur yang mendukung pengecualian webhook terarah;
Super Bot Fight Mode mendukung Skip Rule. Tidak ada perubahan paket atau
pengaturan keamanan menyeluruh yang dilakukan otomatis.

## Perbaikan aplikasi

- Refund penuh dari Midtrans diverifikasi lewat Get Transaction Status
  menggunakan Server Key, ikatan invoice, nominal, mata uang, dan nilai
  refund kumulatif. Nilai refund/status dari notifikasi saja tidak dipercaya.
- Refund penuh terkonfirmasi mencatat `payment_status=REFUNDED` dan
  `refund_status=SUCCESS`. Tidak ada kredit wallet atau top-up baru.
- Refund berulang dan settlement terlambat tidak mengulang transaksi.
- Refund parsial tidak dianggap refund penuh.
- Endpoint status memulihkan refund untuk transaksi PAID dengan pengisian
  FAILED. Cron juga mengenali refund yang tiba saat pembayaran masih PENDING.
- API dan UI membedakan tujuan refund wallet dari metode pembayaran asal.

## Verifikasi setelah deploy

- 115 uji alur Worker dan 13 self-check lulus.
- 9 skenario browser status/riwayat lulus, termasuk refund metode asal dan
  refund saldo. Refund tetap ditampilkan walaupun produk memiliki status sukses.
- Replay refund `UNFPEJSE6Q5J3JJ`: HTTP 200, `REFUNDED`, `processed:true`.
- Replay kedua: HTTP 200, `processed:false`.
- Readback API: pembayaran `REFUNDED`, pengisian `FAILED`, refund `SUCCESS`,
  tujuan `original`. Tidak ada permintaan refund baru atau top-up yang dibuat.
- `UNFS437YT4QR44B` masih `PAID` + `FAILED` + refund `NONE` saat pemeriksaan;
  tidak diasumsikan telah direfund.
- Bukti pengiriman langsung dari Midtrans setelah pengaturan Bot Fight Mode
  diubah masih harus diperiksa melalui Retry dan delivery history.

## Sumber resmi

- https://developers.cloudflare.com/bots/get-started/free/
- https://developers.cloudflare.com/waf/custom-rules/skip/
- https://developers.cloudflare.com/bots/get-started/super-bot-fight-mode/
- https://docs.midtrans.com/reference/get-transaction-status

Tidak ada Server Key, signature pembayaran, token Snap, atau data pelanggan
yang disimpan di laporan ini.
