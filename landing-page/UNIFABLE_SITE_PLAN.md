# Unifable - struktur situs studio

Status: rancangan berikutnya, belum merupakan subdomain aktif.

## Arsitektur

Unifable adalah studio yang menaungi berbagai game. Profil perusahaan tetap
berada di `unifras.com/produk/unifable`. Situs studio disarankan memakai
`unifable.unifras.com`, dengan identitas kreatif sendiri dan hubungan yang
jelas sebagai bagian dari UNIFRAS.

Gunakan halaman per judul di dalam situs studio. Domain terpisah baru
menjadi pertimbangan jika sebuah judul memerlukan layanan/kampanye tersendiri.

| Alamat rencana | Isi |
|---|---|
| `/` | Studio, karya yang boleh diumumkan, kontak |
| `/games` | Katalog judul dan status pengembangan |
| `/games/<slug>` | Deskripsi, media asli, platform, status, tautan resmi |
| `/about` | Arah studio, hubungan UNIFRAS, tim yang disetujui |
| `/news/<slug>` | Pembaruan pengembangan yang nyata |
| `/contact` | Kerja sama, media, dukungan |

Slogan founder dipertahankan persis:

> Innovating today, Creating a better tomorrow

## Sebelum diluncurkan

1. Siapkan materi studio yang boleh dibuka dan kontak yang dipantau.
2. Jangan mengarang judul, genre, platform, jumlah pemain, screenshot,
   penghargaan, jadwal rilis, testimoni, atau tautan unduhan.
3. Jika belum ada judul yang diumumkan, tampilkan status tersebut dengan jelas.
4. Katalog statis dapat memakai stack yang sudah ada; tidak perlu DB baru.
   Akun hanya ditambahkan bila dibutuhkan melalui kontrak Central Brain.
5. Konfigurasikan route Worker, DNS, HTTPS dan metadata setelah situs siap.
   Jangan memasang tautan publik menuju host yang masih kosong.

Layanan studio dan DNS belum dibuat dalam deploy landing korporat ini.
Profil Unifable saat ini sudah menjelaskan model studio multi-judul dan
status game yang belum diumumkan.
