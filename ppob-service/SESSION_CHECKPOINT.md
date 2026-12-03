# UnifrasCell - checkpoint sesi aktif

Terakhir diperbarui: 3 Desember 2026. Status: EMPAT IMPROVEMENT SELESAI, dipublikasikan dan diverifikasi. File ini adalah titik masuk sesi berikutnya; catatan kronologis ada di UI_UX_REBUILD.md dan Obsidian.

## Permintaan dan keputusan pengguna
- Kerjakan seluruh4backlog UX, pertahankan desain yang sudah disetujui.
- Selalu catat perubahan, hasil, batas dan pekerjaan pending di proyek dan Obsidian D:/unifras/unifras agar bisa pindah sesi.
- Tanpa slogan/tutorial/nomor langkah dan tanpa helper redundan kode negara. Prefix+62 tetap otomatis. Copy operator tidak mengklaim nomor aktif/terdaftar.

## Hasil pekerjaan
- [x] Draf/isian terpisah menurut kategori dan provider. Pulsa menggunakan satu konteks agar koreksi operator tetap mempertahankan nomor; game/e-wallet/tagihan/PLN memakai konteks providernya. ID dan Zone tidak terbawa antarjenis layanan.
- [x] Validasi berdasarkan inputType: telepon, meter11/12digit, ID game, Zone, email, Riot ID, username dan nomor pelanggan. Leadingzero ID tetap utuh. Genshin hanya UID karena backend tujuan.js tidak memakai server tambahan. Validasi bukan pemeriksaan akun aktif.
- [x] Produk/draf dipulihkan setelah katalog yang relevan selesai dimuat, tanpa timer500/600ms. Input baru membatalkan pendingrestore; hasil katalog lama tidak menimpa kategori baru. Retry memulihkan pilihan; produk yang sudah tidak ada tidak dipilih otomatis.
- [x] Riwayat tujuanversion2 menyimpan kategori/provider/nomor/Zone. IDgame tidak muncul di daftar nomor telepon. Keylama unifras_saved_targets tidak diimpor karena jenis datanya ambigu; riwayat transaksi tetap utuh.
- [x] Drafversion2 berumur24jam; validasi schema, korupsi/expiry dan provider takdikenal. Draflegacy hanya dipulihkan otomatis untuk pulsa yang konteksnya tidak ambigu.
- [x] QA, publikasi, verifikasi live dan sinkron checkpoint.

## Versi yang berlaku
- Branch master; lihat git log -1 -- ppob-service untuk commit pekerjaan ini.
- Worker unifras-cell:1ce9d16c-ebc4-4a63-8d45-b1a67d04b5ad.
- Aset20261203u7, domain cell.unifras.com.
- Backend/driver/harga/binding D1 tidak diubah. LandingAccounts DO dan landing tidak disentuh pada pekerjaan4backlog ini.

## Berkas dan perintah
- public/js/cell-form.js: helper kontrak form, schema draf, dan riwayat typed; dapat di-require pada tes Node.
- public/js/cell.js: perpindahan konteks, pendingrestore, UI validation dan riwayat; index.html memuat cell-form.js sebelum cell.js.
- scripts/form-state.test.cjs dan scripts/ui-redesign.test.cjs.
- Jalankan npm run test:ui --prefix ppob-service untuk4tes kontrak/storage dan20tesbrowser.
- cloudflare/cell-worker/src/tujuan.js adalah kontrak backend yang diperiksa; jangan mengarang aturan provider di luar kontrak atau menjanjikan akun valid hanya dari format.

## Bukti dan batas QA
- Semua24skenario tervalidasi:23lulus pada putaran awal; satu assertion tes memakai atribut salah, dikoreksi menjadi data-product-code dan skenario katalog lambat/reload lulus saat diulang. Implementasi tidak diubah untuk meloloskan assertion itu.
- Tambahan visual Zoneerror390diperiksa. Semua13regresi lama tetap lulus, termasuk5viewport, kontras, fokus dialog dan14pxfontfloor.
- Produksi320/390/1440: tujuan terisolasi, kembali kategori/reload memulihkan SKU, helper moduletermuat, validasi utama dan tanpa overflow/error aplikasi.
- SHA256cell.js/cell-form.js/cell.css cocoklokal. Produksi hanyaGET/HEAD;12requesttelemetry/challengeCloudflare diblokir,0mutasi APIaplikasi.
- Bukti lokal .audit/cell-form-updates-live.json, cell-context-live-*.png, cell-game-zone-validation-390.png. Jangan ikutstage.audit atau log sesi untracked.
- Tes checkout memakai APIfixture dan frontend asli. Tidak menjalankan pembelian, pembayaran, mutasi saldo, webhook atau fulfillmentprovider produksi.

## Resume setelah sesi terputus
1. Baca fileini dan bagian terbaru UI_UX_REBUILD.md; periksa git status dan git log.
2. Baca Obsidian UnifrasCell UI UX Rebuild, PPOB Service dan Weekly Task Checklist. Panduan vault/ADR tetap berlaku.
3. Tidak ada pekerjaan empatbacklog yang masih pending. Tunggu feedback baru; jangan ulang deploy/tes yang sudah lulus tanpa perubahan atau kegagalan baru.
4. Setiap pekerjaan lanjutan: simpan checkpoint saatmulai, setelahfasebesar, setelaherror/partialwrite, serta setelahdeploy/verifikasi. Bedakan sudahditulis, sudahdites dan sudahlive.
5. Jangan memasukkan rahasia, OTP, catatan akun nyata atau payload pribadi ke Markdown/Git. Jangan menyatakan seluruh kebijakan/SSO/nomoraktif telah diverifikasi oleh pekerjaanUI ini.
