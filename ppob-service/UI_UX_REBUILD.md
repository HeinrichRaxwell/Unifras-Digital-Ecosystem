# UnifrasCell UI UX Rebuild

Status: redesign dipublikasikan dan diverifikasi pada 3 Desember 2026.

## Arah dan tujuan
Utility storefront: pembelian produk digital yang ringkas, mobile-first, navy UNIFRAS dengan aksen teal dan permukaan terang. Tujuan -> produk -> periksa pesanan -> pembayaran. Identitas utama: input tujuan yang menonjol, kartu nominal yang terbaca, dan ringkasan pesanan seperti struk. DFII: impact4 + fit4 + feasibility4 + performance4 - consistency3 =13 (strong).

## Batas pekerjaan
- Pertahankan kontrak API, perhitungan harga server, driver pembayaran, inquiry PLN, SSO, history dan status transaksi.
- Tidak melakukan pembelian, pembayaran, mutasi saldo, atau webhook produksi saat QA.
- Hapus klaim popularitas/diskon/sertifikasi/jaminan umum yang tidak ditopang data; jangan mengubah hak pengguna pada dokumen legal.
- PT tetap nama rencana badan usaha, bukan badan usaha yang dinyatakan sudah terdaftar.

## Checklist
- [x] Membaca handoff, sumber UI, skill frontend-design dan instruksi vault/ADR.
- [x] Mengambil baseline produksi desktop1440 dan HP390 secara read-only.
- [x] Menetapkan arah desain dan menelusuri kontrak DOM/API.
- [x] Rebuild HTML/CSS responsif, footer dan dialog pembayaran.
- [x] Perbaikan interaksi: pilihan dengan keyboard, pencarian produk, state loading/error/empty dan ringkasan seluler.
- [x] QA fixture terisolasi dengan JS asli: pulsa/prefix mismatch, game/Zone, PLN, metode, pesanan, receipt/status/history, guest/member dan kegagalan jaringan.
- [x] Periksa screenshot desktop/tablet/HP, overflow, fokus, kontras, reduced-motion dan muat aset.
- [x] Review diff, dry-run deploy, publikasikan setelah pemeriksaan lulus; verifikasi produksi hanya read-only.
- [x] Sinkron checkpoint akhir ke Obsidian dan handoff.

## Lokasi
HTML: public/index.html. CSS: public/css/cell.css dan payment-panel.css. JS: public/js/cell.js. Worker produksi: ../cloudflare/cell-worker. Baseline .audit/cell-before-{1440,390}.png di root proyek.

## Cara melanjutkan setelah compaction
Baca file ini, HANDOFF-COMPACT-2026-12-03.md dan catatan Obsidian UnifrasCell UI UX Rebuild. Periksa git diff/status dan proses preview sebelum melanjutkan. Jangan menganggap checklist pending selesai. Tidak ada subagent yang dijalankan.

## Checkpoint implementasi
HTML/CSS dan interaksi telah ditulis. Uji pertama 5/7 lulus; pencarian angka diperbaiki agar nominal10000 tidak mencocokkan100000, status diberi sentence case. Uji ulang belum dicatat lulus sampai hasil berikutnya. Tidak ada transaksi produksi dan belum deploy.


## Hasil QA sebelum publikasi
- Tujuh skenario integrasi inti lulus setelah perbaikan, ditambah uji race katalog dan kontras: 9 skenario tervalidasi.
- Lima viewport:320/390/768/1024/1440. Tidak ada overflow horizontal; sasaran input terlihat lebih awal. Screenshot .audit/cell-redesign-*.png, cell-payment-390.png dan cell-status-1440.png.
- Keyboard menggunakan tombol native/aria-pressed. Dialog fokus langsung, Tab terperangkap dan Escape mengembalikan fokus.
- Validasi Zone, inquiry PLN, saldo tidak cukup, metode kosong, kegagalan/retry, pencarian nominal tepat dan penjagaan klik ganda diuji.
- Kontras teks desktop/HP/dialog lulus. Pemisah langkah yang terlalu pucat sudah diperbaiki.
- Worker dry-run berhasil; DB binding dan backend tidak diubah. Deployment produksi masih pending pada checkpoint ini.
- Tes UI memakai server statis terisolasi dan API fixture. Tidak membuktikan penyelesaian pembayaran/provider produksi atau verifikasi inbox.
- Jalankan npm run test:ui dari ppob-service; dependency browser memakai instalasi Playwright landing-page yang sudah ada.


## Publikasi dan verifikasi akhir - 3 Desember 2026

- Implementasi: commit2c73e53. Perbaikan fokus/reduced-motion:54eeed9. Keduanya sudah push master.
- Worker unifras-cell: version fe148785-1919-494f-92ce-8d68b54751d3, cache20261203u2, domain cell.unifras.com.
- Sepuluh skenario tersedia/tervalidasi melalui pengujian inti dan pengujian tambahan: alur utama7, race katalog, kontras, serta fokus pembukaan dialog pada reduce/no-preference. Perbaikan setelah pemeriksaan produksi menonaktifkan transisi secara penuh pada reduced-motion agar turunan visibility tidak menunda fokus.
- Produksi1440/390/768: katalog asli24produk pada operator yang diuji, pemilihan produk, review pesanan/dock, dialog dan fokus/Escape lulus. Pemeriksaan memblokir seluruh metode API selain GET/HEAD; tidak ada mutasi yang dicoba.
- SHA256 CSS, payment-panel.css, JS dan font produksi identik dengan lokal. Bukti .audit/cell-live-verification.json, cell-live-*.png dan cell-live-review-*.png.
- Vault D:/unifras/unifras disinkronkan: UnifrasCell UI UX Rebuild, PPOB Service, Weekly Task Checklist; indeks Master Plan dan Skill Mapping menautkan catatan rebuild.
- Batas: UI/UX selesai untuk putaran ini. Tidak menyatakan pembayaran/pengisian nyata sudah diuji ulang, seluruh revocation SSO terpadu, atau kebijakan operasional telah final. Tidak mengubah backend, D1 binding, driver atau harga server.
- Untuk pekerjaan berikutnya, baca checkpoint terbaru ini dan handoff; jangan mengulang tahap yang lulus kecuali ada perubahan atau kegagalan baru.


## Triage hook keterbacaan - 3 Desember 2026

- Hook melaporkan17temuan pada CSS dan HTML: teks terlalu kecil dan2aksen border satu sisi. Ukuran7-11px pada breakpoint memang nyata, bukan exception.
- Naikkan semua deklarasi teks di bawah14px pada CSS utama/payment dan template JS menjadi14px, termasuk metadata, kategori, petunjuk dan isi dialog. Dua label dekoratif redundan dihilangkan agar ruang tetap lega. Border sisi validasi dihapus; pesan checkout memakai border1px penuh.
- Tambahan tes rendered-text-floor membawa suite menjadi11skenario. Empat regresi terkait lulus: responsif5viewport, fokus2mode gerak, kontras, dan fontfloor melalui breakpoint serta dialog. Tidak menjalankan ulang backend atau transaksi nyata.
- Impeccable context dijalankan untuk target, craft-floor/hooks/audit dibaca. Detector manual pada dua file yang dilaporkan mengembalikan[]. Tidak ada ignore baru atau aturan yang dimatikan; config lama tidak diubah.
- Commit a1f5fdc sudah push dan deploy. Worker version64dbc3da-5fde-44e9-a39b-b1e284318d97, cache20261203u3.
- Produksi320/390/1440: tidak ada teks terlihat di bawah14px, tidak ada overflow, fokus dialog benar,0request mutasi. Bukti .audit/cell-type-hook-review.json dan cell-type-live-*.png. Screenshot lokal320/1440 diperiksa.
