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


## Penyempurnaan sesuai feedback pengguna - 3 Desember 2026

- Pertahankan komposisi utility storefront; hapus slogan "Isi ulang. Lanjut lagi.", aside angka, seluruh label langkah01/02/03, tutorial "Tahu langkah berikutnya" dan hint "Bisa dipilih manual". Judul kini menyebut fungsi: Pulsa & produk digital, Nomor atau ID tujuan, Pilihan produk, Ringkasan pesanan. CSS yang hanya melayani elemen terhapus dibersihkan.
- Prefix+62 tampil otomatis pada telepon pulsa/e-wallet. Input08/8/62/+62, spasi dan tanda hubung diterima; API tetap menerima08. PLN, email dan ID game tidak dikonversi. Uji fixture membuktikan payload checkout dan penjagaan Zone.
- Favicon PNG/ICO/touch/manifest serta SVG bookmark lama menggunakan company-mark resmi landing terbaru; versi aset20261203u4.
- Skill frontend-design dan avoid-ai-writing diterapkan; tidak menjalankan seluruh library skill yang tidak terkait.
- Semua12skenario test:ui lulus. Discovery18halaman landing lulus setelah profil keenam portofolio dipertegas dan sumber kebijakan privasi lama diselaraskan. Tiga regresi visual diperiksa lagi setelah CSS mati dibuang.
- Perubahan tidak mengubah driver pembayaran, harga, Worker backend atau binding D1/DO. QA transaksi menggunakan fixture; tidak ada pembayaran produksi. Publikasi/verifikasi produksi dicatat setelah berhasil.


## Revisi copy, validasi nomor dan sumber profil publik - 3 Desember 2026

- Slogan, tutorial dan penomoran langkah Cell sudah dihapus; judul fungsional dipertahankan. Favicon PNG/ICO/touch/manifest menggunakan mark resmi landing terbaru.
- Label pilihan manual menjadi "Operator pilihan: [nama]"; hasil pencocokan memakai "Operator: [nama]" dan "Awalan nomor sesuai dengan [nama]." Tidak menyebut nomor terdaftar atau aktif. Badge otomatis yang sudah tidak cocok disembunyikan.
- Teks bantu: "Kode negara +62 sudah disertakan." Format08/8/62/+62 diterima dan dinormalisasi; payload transaksi tetap08. ID game/PLN tidak dikonversi.
- Awalan tidak dikenal, termasuk0808 dan0808080808080, memunculkan pesan merah saat mengetik dan memblokir pembayaran. Nomor parsial yang masih mungkin sesuai tetap diminta dilengkapi; operator yang berbeda mendapat koreksi. Jalur operator manual + nomor tidak dikenal tidak lagi berpotensi mengakses detected.name pada nilai null.
- Validasi adalah format dan pencocokan daftar awalan pada katalog, bukan verifikasi nomor aktif/terdaftar oleh operator.
- Landing: definisi HTML/FAQ/Organization/llms menjelaskan keenam portofolio. Kebijakan privasi lama yang menyebutapp1/about dan seluruh layanan seolah aktif diganti dengan status dan implementasi saat ini; PT tetap rencana nama badan usaha. Data Workers/DO SQLite/KV legacy/D1 dan deskripsi pembayaran diselaraskan. Hak penghapusan/retensi/refund tidak dihapus; audit operasional/hukum lengkap tetap pending.
- QA:13skenario UI fixture lulus;18halaman discovery lulus. Browser produksi320/390/1440: copy baru, prefix+62, penolakan0808, layout dan nol error aplikasi lulus. Screenshot .audit/cell-copy-live-invalid-*.png diperiksa pada390. SHA256JS/CSS/favicons/manifest dan llms cocok lokal. Produksi hanya GET/HEAD;9request telemetry/challenge Cloudflare diblokir, tidak ada mutasi API aplikasi atau pembelian nyata.
- Deploy Cell:838005ee-f3a7-436c-92b7-fdc6f8b9ceb1, aset20261203u5. Landing:dd7f38f6-8453-4109-8a79-3015f7045f0b. Binding D1 dan LandingAccounts Durable Object dipertahankan.
- Bukti: .audit/cell-copy-live-verification.json. Tidak menyatakan Google/ChromeAI sudah memperbarui indeks/ringkasan. Sumber ringkasan AI kiriman user tidak memiliki atribusi; sumber privasi lama terbukti serupa, bukan bukti penyebab tunggal.


## Helper telepon dihapus dan prioritas UX berikutnya - 3 Desember 2026

Teks "Kode negara +62 sudah disertakan." dihapus sesuai feedback; prefix+62 tetap tampil di input. Helper kosong disembunyikan, sedangkan instruksi PLN/game/e-wallet dipertahankan. Border input mengikuti aria-invalid sehingga pesan kesalahan memiliki penanda visual pada kolomnya.

Empat regresi terkait lulus: copy/operator/awalan, normalisasi nomor, komposisi lima ukuran layar dan kontras. Produksi320/390/1440 lulus untuk helper tersembunyi, border error, instruksi PLN tetap tersedia dan tanpa overflow/error aplikasi. SHA256JS/CSS cocok lokal; tidak ada mutasi API aplikasi. Bukti .audit/cell-helper-removal-verification.json dan screenshot390. Deploy36e2611f-0a57-494f-ab82-42cce8cc063e, aset20261203u6.

Prioritas berikutnya dari pembacaan kode; BELUM diimplementasikan:
1. Simpan isian tujuan per kategori/provider. selectCategory saat ini mempertahankan input yang sama; hindari nomor HP terbawa menjadi ID game/PLN.
2. Validasi khusus setiap inputType. Validasi penuh awalan masih khusus pulsa; target lain memakai batas minimal4karakter ditambah pemeriksaan PLN/Zone yang sudah ada. Perkuat aturan tanpa mengubah kontrak provider.
3. Pulihkan draft setelah katalog selesai dimuat. restoreFormDraft masih menggunakan setTimeout600ms untuk produk sehingga koneksi lambat dapat melewatkan pilihan.
4. Pisahkan riwayat tujuan telepon dari ID pelanggan/game. saveNumber saat checkout saat ini menyimpan seluruh target dengan panjang>=10tanpa kategori; jangan menawarkan ID game sebagai nomor telepon terakhir.

Ini usulan perbaikan interaksi berdasarkan sumber yang diperiksa, bukan pengumuman fitur selesai. Tidak mengubah backend, harga atau pembayaran.


## Pengerjaan lanjutan dimulai - 3 Desember 2026

User mengizinkan SEMUA4backlog UX dikerjakan dan meminta checkpoint berkelanjutan agar bisa pindah sesi. Status: penelusuran selesai, implementasi belum dimulai. Baseline commit29c3080, Cell36e2611f-0a57-494f-ab82-42cce8cc063e, aset20261203u6.

Urutan aktif: (1)pisahkan isian/draft dan riwayat tujuan per kategori/provider; (2)validasi berdasarkan kontrak input provider; (3)pemulihan produk/draft berbasis selesainya katalog dan penjagaan interaksi pengguna; (4)tes fixture, publikasi, verifikasi produksi GET/HEAD. Pertahankan harga, driver, backend, cookie/DO/D1 dan UI yang sudah diterima. Jangan menyatakan selesai sebelum QA dan deploy terkonfirmasi.

Baca ppob-service/SESSION_CHECKPOINT.md sebagai titik resume terbaru, lalu UI_UX_REBUILD.md. .audit dan handoff sesi tetap lokal, jangan ikut commit.


### Checkpoint implementasi - belum dinyatakan lolos QA

cell-form.js ditambahkan sebagai helper kontrak input/draft/history yang bisa diuji tanpa browser. cell.js sudah diintegrasikan: konteks pulsa bersama peroperator (agar koreksi operator tetap mempertahankan nomor), kategori lain perprovider; produk dipulihkan setelah response katalog yang relevan; user edit membatalkan pemulihan pending; riwayatversion2 berisi kategori/provider/nomor/Zone. Drafversion1 hanya dipulihkan otomatis untuk pulsa karena provider lain tidak tercatat. Genshin hanya UID mengikuti tujuan.js; Zone tetap khususgame_id_zone. HTML memuathelperbaru, aset20261203u7. Belum deploy.

Saat checkpoint ini suite UI baseline13sedang dijalankan; hasil BELUM diketahui. Berikutnya: baca hasil proses yang aktif, tambahtes isolasi konteks, validasi tipe, katalog lambat/retry/race, draft rusak/expired dan riwayat campuran. Periksa pula penskalaan teks, aksesibilitas error Zone dan payload yang tidak berubah. Jangan jalankan transaksi produksi.


### Checkpoint QA - implementasi tervalidasi, publikasi belum dilakukan

Suite kini24skenario (20browser +4kontrak/storage). Putaran pertama23lulus; satu assertion tes salah membaca data-code padahal atribut asli data-product-code. Assertion dikoreksi, uji katalog lambat/reload dijalankan ulang dan lulus. Tidak mengubah implementasi untuk meloloskan assertion. Semua24skenario tervalidasi secara agregat.

Mencakup: kategori/provider/Zone terisolasi, email/Riot/username/nomor/PLN/game, kontrak payloadbackend, katalog1.4detik dan reload, edit baru mengalahkan pendingrestore, retry/missingSKU, riwayat typed dan oldkey yang tidak diimpor, plus13regresi UIlama. Belum melakukan checkout/pembelian produksi.

Tahap berikutnya: review diff dan screenshot, dry-run deploy, publikasikan Worker, verifikasi GET/HEAD dan SHA256JS/helper/CSS, simpan versi final dan commit. Jangan mengulang23tes yang sudahlulus kecuali implementasi berubah.


## Empat improvement selesai dan live - 3 Desember 2026

Keempat backlog kini SELESAI: isian/draf per konteks kategori/provider; validasiinputType; pemulihan setelah katalog siap dengan cancellation/retry; riwayat tujuan typed yang memisahkan nomor, ID dan Zone. Genshin hanyaUID sesuaibackend. Draf24jam; legacy nonpulsa/untypedhistory tidak diimpor otomatis. Tidak mengubah driver, harga atau backend.

Semua24skenario tervalidasi (4kontrak/storage +20browser; satu assertionatribut tes dikoreksi dan dites ulang). ScreenshotZoneerror390diperiksa. Produksi320/390/1440 lulus, termasuk SKU pulihsetelahpindahkategori/reload. SHA256JS/helper/CSS cocoklokal. Bukti.audit/cell-form-updates-live.json. ProduksihanyaGET/HEAD,0mutasiAPIaplikasi; telemetry/challengeCloudflare diblokir. Checkoutfixture bukan pembelianproduksi atau validasi nomoraktif.

Deploy Worker1ce9d16c-ebc4-4a63-8d45-b1a67d04b5ad, aset20261203u7. Titikresume terbaru: D:/VsCode/Unifras-Project/ppob-service/SESSION_CHECKPOINT.md. AGENTS.md proyek menautkan checkpoint dan mewajibkan pencatatanfasekerja. Tidak ada pending pada empatbacklog ini; tunggu feedbackbaru.
