# 🧠 AGENT MEMORY & PROJECT TRACKER — UNIFRAS DIGITAL ECOSYSTEM

> **File Memori Utama Agent AI** untuk melacak arsitektur, progres pengerjaan, dan tugas yang belum selesai pada proyek UNIFRAS.
> File ini WAJIB dibaca oleh Agent sebelum melanjutkan koding atau pengembangan proyek.

---

## 📌 METADATA PROYEK

- **Nama Proyek**: UNIFRAS (Digital Ecosystem Platform)
- **Konsep**: Super App Web (Portal Berita + PPOB Pulsa/Game + SaaS + Portofolio)
- **Tim**: Founder (Solo Fullstack / Tech Lead) & Co-founder
- **Lokasi Vault Obsidian**: `D:\Unifras\Unifras\`
- **Lokasi Project VS Code**: `D:\vscode\Unifras-Project\`

---

## 🏗️ ARSITEKTUR SYSTEM & PORT MATRIX

| Service / Project | Domain / Subdomain | Port / Target | Database | Tech Stack | Status |
|-------------------|-------------------|---------------|----------|------------|--------|
| **Central Brain** | *(Internal Only)* | `127.0.0.1:4000` | `db_users` | Node.js, Express, JWT, Redis, BullMQ | 🔲 Planned |
| **PPOB Service** | `ppob.domainanda.com` | `127.0.0.1:3000` | `db_ppob` | Node.js, Digiflazz API, Midtrans QRIS | 🔲 Planned |
| **News Service** | `news.domainanda.com` | `127.0.0.1:3002` | `db_news` | Node.js, Express, EJS, Sharp WebP | 🔲 Planned |
| **Landing Page** | `domainanda.com` | `127.0.0.1:3001` | *(Tanpa DB)* | HTML, CSS, JavaScript, Express | 🔲 Planned |
| **SaaS App1** | `app1.domainanda.com` | `127.0.0.1:4001` | `db_saas1` | Node.js, Express | 🔲 Planned |
| **About / Portfolio** | `about.domainanda.com` | `Vercel` | *(Tanpa DB)* | React / Next.js | 🔲 Planned |

---

## ✅ PROGRES YANG SUDAH SELESAI (COMPLETED ITEMS)

- [x] **Master Plan Final (20 Bab)**: Selesai dirancang & ditulis di `D:\Unifras\Unifras\MASTER PLAN FINAL.md`.
- [x] **Dokumen Laporan Bisnis & Model Finansial (Startup Analyst)**:
  - [x] `D:\vscode\Unifras-Project\BUSINESS_CASE_AND_FINANCIAL_MODEL.md` (Laporan Investor & Startup Analyst)
  - [x] `D:\Unifras\Unifras\Business Case & Financial Model.md` (Catatan Terhubung Obsidian Vault)
- [x] **Dokumen Task Tracker & Eksekusi Roadmap**:
  - [x] `D:\Unifras\Unifras\Weekly Task Checklist.md` (Checklist Interaktif Minggu 1 s/d Minggu 8 di Obsidian).
  - [x] **FASE 1 MINGGU 1 TERBENTUK & SELESAI (Infrastructure & DB Setup)**:
    - [x] `central-brain/docker-compose.yml` (MySQL 8.0 port 3306 + Redis 7.0 port 6379)
    - [x] `central-brain/database/migrations/001_create_db_users.sql` (Tabel `users` & `wallets`)
    - [x] `central-brain/database/migrations/002_create_db_ppob.sql` (Tabel `products`, `transactions`, `api_logs`)
    - [x] `central-brain/database/migrations/003_create_db_news.sql` (Tabel `categories`, `articles`, `tags`, `article_tags`)
    - [x] `.env.example` disiapkan di seluruh microservice (`central-brain`, `ppob-service`, `news-service`, `landing-page`).
    - [x] **Docker Running**: Container `unifras-mysql` & `unifras-redis` **BERJALAN SANGAT LANCAR!**
    - [x] **Database Executed**: `db_users`, `db_ppob`, dan `db_news` beserta 8 tabel inti **100% SUDAH TERBENTUK DI MYSQL!**
- [x] **FASE 1 MINGGU 2 (CENTRAL BRAIN AUTH API & PPOB SERVICE ENGINE 100% LIVE & TESTED)**:
    - [x] **Central Brain Auth API (Port 4000)**: Register, Login SSO, Verify, Logout, & Wallet Profile API.
    - [x] **PPOB Service Engine (Port 3000)**:
      - [x] Server Express berjalan di Port `3000` (`http://localhost:3000`).
      - [x] `src/services/DigiflazzService.js` — Integrasi Katalogue, MD5 Signature, & Top-Up API Digiflazz.
      - [x] `src/services/MidtransService.js` — Integrasi Snap Invoice QRIS & Verifikasi SHA512 Signature.
      - [x] `src/controllers/productController.js` — Katalogue API dengan **Formula Margin Emas UNIFRAS**.
      - [x] `src/controllers/checkoutController.js` — Create Invoice, Snap QRIS Token, & Audit Log.
      - [x] `src/controllers/webhookController.js` — Midtrans SHA512 callback verification, status update, Digiflazz trigger, & Wallet Auto-Refund.
      - [x] Pengujian Katalogue API (`GET /api/products`) **SUKSES & AKTIF!**
- [x] **Dokumen Strategic Execution & Risk Playbook**:
  - [x] `D:\Unifras\Unifras\Strategic Execution & Risk Playbook.md` (Fallback API, SLA CS Telegram Bot, GTM 30 Hari, Founder Vesting, & Transition to Code).
- [x] **Fitur Financial & Economic Intelligence (Fintech Hub)**:
  - [x] `D:\Unifras\Unifras\Financial & Economic Intelligence (Fintech).md` (Integrasi Saham Analyst, Forex Analyst, & World Economy Map `D:\VsCode\world-economy-map`).
- [x] **Strategi Harga PPOB vs Kompetitor (Digiflazz Margin)**:
  - [x] Ditulis di `D:\Unifras\Unifras\PPOB Service.md` (Formula Margin Emas: Pulsa/Data +Rp 400-Rp 800, Diskon Admin PLN Rp 1.000 vs Tokopedia Rp 3.000).
- [x] **Obsidian Vault Setup & Graph View**: Selesai dibuatkan sub-catatan modular terhubung versi lengkap & detail (`Central Brain.md`, `PPOB Service.md`, `News Service.md`, `Single Sign-On (SSO).md`, `BullMQ & Redis.md`, `SaaS App1.md`).
- [x] **Dokumen Legalitas Terbit & Diproduksi (Versi Lengkap & Detail)**:
  - [x] `D:\Unifras\Unifras\Privacy Policy.md` (Kebijakan Privasi Kepatuhan UU PDP & Payment Gateway)
  - [x] `D:\Unifras\Unifras\Terms of Service.md` (Syarat & Ketentuan Layanan Lintas Subdomain)
  - [x] `D:\Unifras\Unifras\Refund and Cancellation Policy.md` (Kebijakan Refund & Transaksi Gagal)
  - [x] `D:\Unifras\Unifras\Contact Us.md` (Pusat Bantuan, Format Kendala, & Alamat Resmi)

---

## 🔲 DAFTAR TUGAS YANG BELUM DIBUAT (PENDING TODO LIST)

### 🚀 FASE 1: LOCALHOST DEVELOPMENT (Minggu 1 - 4)

#### Minggu 1: Infrastructure & Database Setup
- [ ] Buat file `docker-compose.yml` di `central-brain\` (MySQL 8.0 + Redis).
- [ ] Jalankan container MySQL (`localhost:3306`) dan Redis (`localhost:6379`).
- [ ] Eksekusi SQL Migration Scripts di DBeaver:
  - [ ] Database `db_users` (Tabel `users`, `wallets`)
  - [ ] Database `db_ppob` (Tabel `products`, `transactions`, `api_logs`)
  - [ ] Database `db_news` (Tabel `categories`, `articles`, `tags`, `article_tags`)

#### Minggu 2: Backend Central Brain & PPOB Core
- [ ] Development Auth API Service (`central-brain/auth-api`):
  - [ ] Endpoint POST `/api/auth/register` (Password hashing + rate limit)
  - [ ] Endpoint POST `/api/auth/login` (JWT Global Cookie `.domainanda.com`)
  - [ ] Endpoint POST `/api/auth/verify` (Middleware SSO verifikasi token)
- [ ] Development PPOB Service (`ppob-service`):
  - [ ] Integrasi `DigiflazzService` (Fetch pricelist & Topup pulsa/token)
  - [ ] Integrasi `MidtransService` (Generate QRIS Invoice)
  - [ ] Middleware `authMiddleware.js` (Tembak ke Auth API Brain)

#### Minggu 3: Webhook, BullMQ & Operational Alerts
- [ ] Setup BullMQ Workers:
  - [ ] `email-worker` (Notifikasi struk via Resend)
  - [ ] `ppob-worker` (Proses transaksi Digiflazz saat Midtrans PAID)
- [ ] Integrasi **Telegram Bot Notification** (Alert otomatis jika saldo Digiflazz < Rp100.000 atau transaksi PPOB FAILED).
- [ ] Script **Automated Daily MySQL Backup** (`mysqldump` -> Compress -> Auto upload Google Drive/R2).
- [ ] Setup Ngrok untuk testing webhook Midtrans/Digiflazz di localhost.

#### Minggu 4: Frontend & Custom CMS News
- [ ] Frontend PPOB Service (Tampilan pilih produk, input nomor, bayar QRIS).
- [ ] Frontend Landing Page Utama (`domainanda.com` - 10 Section).
- [ ] News Service Custom CMS Admin Panel (Quill.js editor, upload WebP Sharp).

---

### 🧪 FASE 2: TESTING & DEPLOYMENT (Minggu 5 - 8)

- [ ] End-to-End Sandbox Transaction Test (Pilih → Bayar QRIS → Webhook → Topup → Email Struk).
- [ ] Setup VPS Ubuntu 22.04 LTS (Hetzner / OVH).
- [ ] Konfigurasi Nginx Reverse Proxy & Subdomain routing.
- [ ] SSL HTTPS otomatis via Certbot (Let's Encrypt).
- [ ] Setup Keamanan Server (UFW Firewall, Fail2Ban, Nginx Rate Limiting).

---

## ⚖️ 5 HUKUM KODING UNIFRAS

1. **KISS (Keep It Simple, Stupid)**: Pakai Node.js + Express + EJS. Jangan menambah framework yang tidak perlu.
2. **Database Isolation**: Setiap service HANYA boleh mengakses databasenya sendiri. Halaman/Service lain WAJIB bertanya lewat HTTP API ke [[Central Brain]].
3. **Environment Variables is Sacred**: Semua API Key (Midtrans, Digiflazz, JWT_SECRET, Resend) disimpan di `.env` dan WAJIB ada di `.gitignore`.
4. **Queue Everything**: Semua panggilan API luar yang lambat (Email, PPOB Topup) WAJIB dilempar ke BullMQ + Redis.
5. **No Direct Production DB Edit**: Uji coba perubahan schema di database localhost/staging terlebih dahulu sebelum ke production.


## Melanjutkan sesi UnifrasCell

Sebelum melanjutkan pekerjaan Cell, baca `ppob-service/SESSION_CHECKPOINT.md` sebagai status operasional terbaru, lalu bagian terbaru `ppob-service/UI_UX_REBUILD.md`. Periksa `git status` dan `git log` agar tidak mengulang pekerjaan yang sudah selesai.

Permintaan pengguna: SELALU catat progres agar pekerjaan bisa diteruskan setelah kehilangan sesi. Perbarui checkpoint proyek dan catatan Obsidian `D:/unifras/unifras/UnifrasCell UI UX Rebuild.md`, `PPOB Service.md`, serta `Weekly Task Checklist.md` pada awal pekerjaan, setelah fase besar, setelah kegagalan/perubahan pendekatan, dan setelah publikasi/verifikasi. Tulis yang dilakukan, hasil tes, versi deploy, batas verifikasi, pending dan langkah resume. Jangan menyamakan sudah ditulis dengan sudah dites atau sudah live. Ikuti AGENTS/skill mapping/ADR vault; gunakan catatan yang sudah terhubung dan jangan menyimpan rahasia/data akun.
