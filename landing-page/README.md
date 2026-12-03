# UNIFRAS Corporate Website

## Panduan korporat - Desember 2026

Situs induk memperkenalkan perusahaan, enam inisiatif bisnis, kerja sama,
kebijakan, dan akun. Fakta perusahaan ada di `src/company.js`, status bisnis
di `src/portfolio.js`, dan penjelasan tiap bisnis di `src/business-details.js`.

### Sumber tampilan

- `src/site-layout.mjs`: header, footer, metadata, versi aset.
- `src/corporate-pages.mjs`: beranda, perusahaan, kontak, profil bisnis.
- `public/css/company.css`: seluruh halaman korporat, akun, kebijakan.
- `public/js/corporate.js`: navigasi, filter, menu bisnis/akun, sesi.
- `scripts/build-account.mjs`, `public/js/account.js`: halaman dan alur akun.
- `src/legal/*.html`: isi kebijakan publik yang dipertahankan saat build.

```powershell
npm run build
npm start
# Saat preview berjalan, perbarui kartu sosial dari logo resmi:
npm run social
```

Lihat `COMPANY_POSITIONING.md`, `CORPORATE_ASSETS.md`, dan
`UNIFABLE_SITE_PLAN.md` untuk arah perusahaan, aset, dan rencana situs studio.

### Verifikasi

```powershell
$env:COMPANY_URL='http://127.0.0.1:3311'
npm run test:corporate
npm run test:experience
npm run test:refinement
```

Chromium Playwright harus tersedia. `CHROMIUM_EXECUTABLE` dan `PLAYWRIGHT_MODULE`
dapat memilih instalasi lokal. Tes mencakup empat lebar layar, profil bisnis,
navigasi keyboard, filter, aset, kebijakan, dan alur akun. Mutasi akun memakai
simulasi tanpa mengirim email atau mengubah data produksi. `--live-smoke`
memeriksa domain setelah deploy pada desktop dan mobile.

---

## Dokumentasi integrasi sebelumnya

Bagian di bawah menyimpan referensi endpoint dan integrasi lama. Referensi visual
Stitch, palet navy, dan susunan beranda lama telah digantikan oleh panduan korporat.

Landing page `unifras.com` — **port 3001** (ADR D5), tanpa database.

Desain diambil dari Google Stitch project **"UNIFRAS Corporate Ecosystem Homepage"**
(ID `12920257826117514165`). Referensi mentah ada di `../.stitch/designs/`.

## Menjalankan

```bash
cp .env.example .env
npm install
npm run css          # build Tailwind -> public/css/app.css (WAJIB, gitignored)
npm start            # http://127.0.0.1:3001
```

Dev dengan watch CSS + auto-reload:

```bash
npm run dev
```

## Endpoint

| Route | Isi | Sumber |
|---|---|---|
| `GET /healthz` | status service | — |
| `GET /api/config` | URL subdomain per environment | `.env` |
| `GET /api/market` | IHSG + USD/IDR | Yahoo Finance (`^JKSE`, `USDIDR=X`) |
| `GET /api/pulsa` | katalog pulsa nominal populer | UnifrasCell `/api/products` |
| `GET /api/daily-pick` | stockpick harian (di-gate per tier) | `data/daily-pick.json` |
| `GET /api/signal-history` | riwayat signal + win rate | `data/signal-history.json` |
| `GET /api/worldmap` | ringkasan kesehatan sumber data | WorldMap `/api/sources/health` |
| `GET /api/services` | status tiap service | probe HTTP nyata |
| `GET /api/stats` | angka social proof | Central Brain |

Halaman: `/` · `/kebijakan-privasi` · `/syarat-ketentuan` · `/kebijakan-refund` ·
`/kontak`. `/masuk` dan `/daftar` redirect 302 ke UnifrasCell (SSO Central Brain) —
landing page tidak punya form login sendiri.

## Aturan zero-dummy (WAJIB dipertahankan)

Halaman ini tidak boleh menampilkan angka atau konten karangan.

| Data | Kalau sumbernya belum ada |
|---|---|
| Status modul di hero | titik abu + tooltip "Dalam pengembangan" |
| IHSG / USD/IDR | "Data belum tersedia" (`available:false`) |
| Katalog pulsa | widget non-aktif, badge "Dalam pengembangan" |
| Stockpick harian | blok disembunyikan |
| Status sumber WorldMap | badge "Dalam pengembangan", angka tidak diisi |
| Angka social proof | section tetap `hidden` |
| Harga SaaS | "harga diumumkan saat rilis" |

`/api/services` mem-probe port kanonikal ADR D5 dan melaporkan apa adanya:
`online` (2xx) · `development` (tidak menjawab / non-2xx) · `not_configured` (URL kosong).

WorldMap ada di `D:\VsCode\world-economy-map` (Next.js, default port 3000 —
bentrok dengan UnifrasCell, jadi jalankan `npx next dev -p 4002` sesuai ADR D5).
Probe menuju `/` (~250ms), bukan `/api/sources/health` yang butuh ~16s karena
mengaudit seluruh sumber data. Timeout probe 8s supaya cold start Next.js
(kompilasi pertama bisa ~30s) tidak salah dilaporkan mati.

## Gating signal (ADR D16)

Stockpick harian di-scan **sekali tiap pagi**, satu hasil untuk semua user
(lihat `scripts/scan-daily-pick.md`). Tidak ada pemindaian per sesi.

| Tier | Arah & % | Entry / SL / TP |
|---|---|---|
| Tamu | ✅ | 🔒 ditahan |
| Free | ✅ | ✅ kuota 1× |
| Free (kuota habis) | ✅ | 🔒 ditahan |
| Pro | ✅ | ✅ harian |

Penting: angka level **tidak dikirim** ke klien yang belum berhak — ditahan di
`src/dailyPick.js`, bukan sekadar di-blur di CSS. Blur di UI hanya lapisan
visual di atas placeholder `••••`.

Tier ditentukan dari cookie `auth_token` (ADR D8) yang diverifikasi ke Central
Brain `/api/auth/verify`. Tanpa `CENTRAL_BRAIN_URL`, semua dianggap tamu.

Verifikasi cepat:

```bash
curl -s localhost:3001/api/daily-pick | grep -c entry     # 0 = benar ditahan
curl -s "localhost:3001/api/signal-history?limit=5"
```

## Token desain

Jangan hardcode warna baru. Semua token ada di `tailwind.config.js`, di-generate
dari `designTheme.namedColors` Stitch.

| Peran | Nilai |
|---|---|
| Base / background | `#0A1128` (`brand-navy`) |
| Surface level 1 / 2 | `#15203B` / `#1E293B` |
| Primer | `#1E90FF` (`brand-blue`) |
| High-impact CTA | `#FFBF00` (`brand-amber`) |
| Body text | `#CBD5E1` (`brand-slate`) |
| Font | Inter 400/500/600/700/900 |

## Motion & efek

Semua transform/opacity saja, dan mati total saat `prefers-reduced-motion`:

- headline reveal per-kata (blur → clear, stagger 55ms)
- gradient sweep sekali jalan pada frasa "Transaksi Harian, Informasi"
- wordmark gradasi biru, bergeser saat hover
- parallax hero 2 layer, smooth scroll + scroll-spy nav
- tilt panel hero ≤6°, tick naik/turun saat harga berubah
- penanda posisi scroll: garis berkelok di tepi kiri & kanan viewport, bagian
  terangnya memanjang mengikuti rasio scroll dengan titik kepala yang meluncur
  di sepanjang jalur (`.scroll-rail`, disembunyikan di bawah 1280px)
- transisi antar-section memakai gradasi lembut, bukan garis pemisah

Ikon memakai Material Symbols. Selama webfont belum termuat, `.material-symbols-outlined`
disembunyikan (`visibility:hidden`) dan baru tampil setelah JS menambahkan
`.fonts-ready` — supaya nama ikon ("smartphone", "insights") tidak pernah terbaca.

## Halaman legal

HTML-nya **di-generate dari vault**, bukan ditulis ulang:

```bash
npm run legal     # baca D:\Unifras\Unifras\*.md -> public/*.html
```

| Sumber di vault | Halaman |
|---|---|
| `Privacy Policy.md` | `/kebijakan-privasi` |
| `Terms of Service.md` | `/syarat-ketentuan` |
| `Refund and Cancellation Policy.md` | `/kebijakan-refund` |
| `Contact Us.md` | `/kontak` |

Kalau isi dokumen di vault berubah, jalankan `npm run legal` lagi. Jangan edit
`public/*.html` langsung — perubahannya bakal ketimpa.

## Temuan AI & SEO

Semua digenerate dari `src/company.js` — satu sumber fakta:

```bash
npm run seo    # sitemap.xml, llms.txt, llms-full.txt, robots.txt, JSON-LD
```

| Berkas | Isi |
|---|---|
| `/sitemap.xml` | 5 URL + `lastmod` |
| `/robots.txt` | perayapan terbuka, sitemap ditautkan |
| `/llms.txt` | ringkasan + daftar layanan |
| `/llms-full.txt` | rujukan lengkap + 7 tanya-jawab |
| JSON-LD di `/` | `Organization`, `WebSite`, `DefinedTermSet`, `FAQPage`, 3× `Service` |

Field yang belum pasti (`logoPng`, `legalId`, `phone`, `street`, `postalCode`)
dibiarkan `null` dan otomatis tidak ikut ke schema — bukan diisi tebakan.
`logo` schema tidak menerima SVG, jadi butuh PNG 512×512 dulu.

FAQ di halaman digenerate dari sumber yang sama dengan `FAQPage` schema, jadi
tidak mungkin berbeda. Jangan pasang schema FAQ tanpa FAQ yang terlihat.

Strategi lengkapnya di vault: `GEO_AI_DISCOVERABILITY_PLAYBOOK.md`.

## Nama mitra tidak boleh bocor

`npm run legal` punya penjaga: kalau nama mitra (penyedia produk digital, gerbang
pembayaran, penyedia data pasar) lolos ke HTML, build keluar dengan **exit code 1**.
Vault tetap menyimpan nama aslinya untuk audit; yang publik dapat frasa umum.

## Wordmark

Huruf "UNIFRAS" **digambar sebagai path SVG**, bukan teks berfont. Sumbernya
`src/wordmark.html`, disalin ke `public/index.html` (navbar + footer) dan
`scripts/build-legal.mjs`. Kalau diubah, salin ke ketiganya.

Tiga modifikasi yang membedakannya dari grotesque siap pakai:

1. Terminal atas U/N/I/F dipotong miring, bukan datar
2. Huruf A tanpa palang horizontal — bentuk Λ terbuka
3. I jadi balok bersudut miring, bukan batang tipis

Aksen biru di **N, F, A** (huruf ke-2, 4, 6). Jangan pakai N-R-A: R dan A
bersebelahan sehingga terbaca menggumpal jadi satu blok, bukan aksen.

Warna diatur CSS (`.wm-base` putih, `.wm-hl` biru, `.wm-dot` amber), jadi
wordmark bisa diwarnai ulang tanpa mengedit SVG.

## Pitfall yang sudah kena

**Jangan pakai `sticky` di kolom kiri hero.** Kolom kiri lebih pendek dari baris
grid, jadi kotak sticky-nya ikut tumbuh saat panel kanan memanjang (buka riwayat
signal) dan menggeser judul 16px. Solusinya `items-start` di grid induk, tanpa
sticky. Terverifikasi: judul tetap di 212px sebelum dan sesudah panel dibuka.

**Panel mengembang harus melayang, bukan inline.** Riwayat signal dulu `<div>`
biasa yang muncul di alur dokumen, jadi setiap kali dibuka semua section di
bawahnya (FAQ, kontak, footer) ikut turun. Solusinya `.history-pop` dengan
`position: absolute` di dalam wrapper `.relative` — panel melayang di atas
konten, tidak menempati ruang. Terverifikasi: FAQ/kontak/footer tetap di posisi
yang sama persis sebelum dan sesudah dibuka, di desktop maupun mobile.

**Jangan sembunyikan data rahasia hanya dengan CSS.** Nama saham stockpick dulu
dikirim ke semua pembaca lalu di-blur pakai `blur-[6px]`. Itu bisa dibaca lewat
DevTools dalam dua klik. Sekarang server tidak mengirim `symbol` sama sekali
untuk pembaca yang belum berhak — hanya `symbol_length` supaya placeholder `█`
bisa dibuat sepadan. Blur di UI cuma lapisan visual di atas placeholder.

**Transisi antar-section: gradasi, bukan border.** `border-y` +
`bg-surface-container-lowest/50` menghasilkan garis tegas dan patahan warna.
Diganti `.section-soft` yang memasang gradasi vertikal **sebagai background
section itu sendiri**, bukan overlay pseudo-element — overlay akan meredupkan
teks di atasnya.

**Komentar HTML: jelaskan "kenapa", bukan "apa".** Banner `<!-- ===== 1. NAVBAR
===== -->` sudah dihapus semua — section sudah punya `id` dan `<h2>`, jadi
komentar penanda cuma bikin markup terlihat hasil generate. Sisa 7 komentar,
semuanya menerangkan keputusan teknis yang tidak terbaca dari markup.

## Belum dikerjakan

- [ ] OG image 1200×630 (`/assets/og-image.png` masih dirujuk di meta)
- [ ] Favicon PNG 192/512
- [ ] Halaman login & daftar — **belum dibuat**. `/masuk` dan `/daftar` baru redirect 302 ke UnifrasCell; halaman aslinya belum ada di service mana pun
- [ ] Scheduler pemindaian pagi (saat ini file diisi manual)
- [ ] `GET /api/public/stats` di Central Brain
- [ ] Audit Lighthouse resmi
