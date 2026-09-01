# Pemindaian pick harian

Satu pick untuk semua user, dipindai **sekali setiap pagi** lalu ditulis ke
`landing-page/data/daily-pick.json`. Server landing page hanya membaca file itu —
tidak ada pemindaian ulang saat user membuka halaman.

## Format file

```json
{
  "symbol": "PADA",
  "entry": 196,
  "stop_loss": 207.38,
  "take_profit": 250,
  "last_price": 206,
  "status": "trail",
  "note": "Trailing stop aktif",
  "scanned_at": "2026-08-27T01:00:00+07:00"
}
```

Aturan yang diberlakukan `src/dailyPick.js`:

- `symbol`, `entry`, `take_profit`, `scanned_at` wajib ada
- lebih dari **30 jam** sejak `scanned_at` → dianggap kedaluwarsa, API balas `available:false`
- `stop_loss` boleh `null` (posisi trailing); UI menampilkan trailing stop bila ada

## Jadwal

Jalankan **06:30 WIB** setiap hari kerja (sebelum pra-pembukaan 08:45).
Satu pemanggilan per hari — jangan dijadwalkan per jam.

Yang dilakukan scanner:

1. Ambil daftar pick harian dari sumber analisis internal
2. Pilih **satu** kandidat terbaru berstatus aktif (`trail`), abaikan `expired` / `miss`
3. Tulis file di atas secara atomik (tulis `.tmp` → rename)

## Verifikasi

```bash
cat data/daily-pick.json
curl -s localhost:3001/api/daily-pick
```

Kalau file dihapus, API harus balas:

```json
{"available":false,"reason":"Pick harian belum tersedia — pemindaian pagi belum dijalankan."}
```
