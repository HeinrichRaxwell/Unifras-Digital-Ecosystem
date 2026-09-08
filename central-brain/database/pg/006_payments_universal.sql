-- ============================================================================
-- UNIFRAS · MIGRASI POSTGRES 006 · lapisan pembayaran universal
--
-- Keputusan founder (Hamzah, 1/9/2026):
--   1. "Vault-nya ganti midtrans hapus, buat lebih universal, bisa multi
--      payment gateway"  -> tidak boleh ada satu PG yang dipaku ke skema.
--   2. "Nanti gua mau pake multi pg"                -> registri gateway, bukan ENUM.
--   3. "Klo untuk seller topup itu pke mutasi bank" -> jalur top-up TANPA PG.
--   4. "Pake kode unik. Contoh mereka top up 1,000,000 jadi 1,000,215"
--   5. "Klo pembayaran pulsa pake duit top up, integrasi nya cepet, cuma
--      callback agregator"                          -> metode bayar WALLET.
--
-- Perubahan struktural:
--   * ppob.api_provider ENUM DIBUANG. Nama provider jadi VARCHAR(32) supaya
--     menambah gateway baru = INSERT baris, bukan ALTER TYPE + deploy.
--   * ppob.transactions dapat kolom payment_gateway + payment_method.
--   * Tabel baru users.topup_requests: top-up mutasi bank dengan kode unik.
--   * Tabel baru ppob.payment_gateways: registri gateway aktif.
-- ============================================================================

SET search_path TO ppob, users, public;

-- ---------------------------------------------------------------------------
-- 1. Lepas ENUM api_provider -> VARCHAR
--    Alasan: ENUM Postgres butuh ALTER TYPE ... ADD VALUE yang tidak bisa
--    dijalankan di dalam transaksi bersama DDL lain, dan peran runtime
--    `unifras_app` sengaja tidak punya hak DDL. Kalau provider disimpan
--    sebagai teks, menambah gateway ke-6 tidak perlu migrasi sama sekali.
-- ---------------------------------------------------------------------------
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'ppob' AND table_name = 'api_logs'
      AND column_name = 'provider' AND udt_name = 'api_provider'
  ) THEN
    ALTER TABLE ppob.api_logs
      ALTER COLUMN provider TYPE VARCHAR(32) USING provider::text;
  END IF;
END $$;

DROP TYPE IF EXISTS ppob.api_provider;

-- ---------------------------------------------------------------------------
-- 2. Registri gateway pembayaran
--    Satu baris = satu driver di ppob-service/src/payments/drivers/<kode>.js.
--    `prioritas` menentukan urutan pilihan saat klien tidak menyebut gateway;
--    `aktif=false` mematikan gateway tanpa deploy ulang.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS ppob.payment_gateways (
  kode          VARCHAR(32)  PRIMARY KEY,
  nama          VARCHAR(100) NOT NULL,
  jenis         VARCHAR(24)  NOT NULL,
  aktif         BOOLEAN      NOT NULL DEFAULT TRUE,
  prioritas     INTEGER      NOT NULL DEFAULT 100,
  min_amount    NUMERIC(12,2),
  max_amount    NUMERIC(12,2),
  keterangan    TEXT,
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

COMMENT ON COLUMN ppob.payment_gateways.jenis IS
  'redirect | qris | va | manual_bank | wallet — menentukan bentuk instruksi bayar';

DROP TRIGGER IF EXISTS trg_payment_gateways_updated_at ON ppob.payment_gateways;
CREATE TRIGGER trg_payment_gateways_updated_at BEFORE UPDATE ON ppob.payment_gateways
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Dua jalur yang pasti ada sejak hari pertama. Gateway pihak ketiga
-- (apa pun pilihan founder nanti) ditambahkan lewat INSERT, bukan migrasi.
INSERT INTO ppob.payment_gateways (kode, nama, jenis, aktif, prioritas, keterangan)
VALUES
  ('wallet',      'Saldo Top-Up UNIFRAS',   'wallet',      TRUE,  10,
   'Bayar dari saldo. Tanpa gateway; hanya callback agregator produk.'),
  ('manual_bank', 'Transfer Bank + Kode Unik', 'manual_bank', TRUE, 20,
   'Top-up seller: transfer langsung ke rekening perusahaan, dicocokkan lewat kode unik pada nominal.')
ON CONFLICT (kode) DO NOTHING;

-- ---------------------------------------------------------------------------
-- 3. Transaksi: catat gateway & metode yang dipakai
--    payment_gateway NULL berarti transaksi lama (pra-multi-PG).
-- ---------------------------------------------------------------------------
ALTER TABLE ppob.transactions
  ADD COLUMN IF NOT EXISTS payment_gateway VARCHAR(32)
    REFERENCES ppob.payment_gateways (kode),
  ADD COLUMN IF NOT EXISTS payment_method  VARCHAR(32),
  ADD COLUMN IF NOT EXISTS payment_ref     VARCHAR(128);

CREATE INDEX IF NOT EXISTS idx_trx_gateway ON ppob.transactions (payment_gateway);
CREATE INDEX IF NOT EXISTS idx_trx_payref  ON ppob.transactions (payment_ref);

-- ---------------------------------------------------------------------------
-- 4. Top-up mutasi bank dengan kode unik
--
--    amount_requested = 1000000  (yang diminta seller)
--    unique_code      = 215
--    amount_expected  = 1000215  (yang WAJIB ditransfer, dipakai untuk cocok)
--
--    amount_expected UNIQUE terhadap permintaan yang masih menunggu:
--    dua seller tidak boleh menunggu nominal identik, karena mutasi bank tidak
--    membawa identitas pengirim yang bisa dipercaya. Dijamin oleh indeks unik
--    parsial di bawah, bukan oleh logika aplikasi.
-- ---------------------------------------------------------------------------
DO $$ BEGIN
  CREATE TYPE users.topup_status AS ENUM
    ('WAITING', 'MATCHED', 'CONFIRMED', 'EXPIRED', 'REJECTED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS users.topup_requests (
  id                VARCHAR(36)  PRIMARY KEY,
  user_id           VARCHAR(36)  NOT NULL REFERENCES users.users (id) ON DELETE CASCADE,
  reference_id       VARCHAR(100) UNIQUE NOT NULL,
  amount_requested  NUMERIC(12,2) NOT NULL CHECK (amount_requested > 0),
  unique_code       INTEGER      NOT NULL CHECK (unique_code BETWEEN 1 AND 999),
  amount_expected   NUMERIC(12,2) NOT NULL CHECK (amount_expected > 0),
  bank_code         VARCHAR(16)  NOT NULL,
  bank_account_no   VARCHAR(32)  NOT NULL,
  bank_account_name VARCHAR(100) NOT NULL,
  status            users.topup_status NOT NULL DEFAULT 'WAITING',
  matched_amount    NUMERIC(12,2),
  matched_at        TIMESTAMPTZ,
  mutation_ref      VARCHAR(128),
  credited_trx_id   VARCHAR(36),
  expires_at        TIMESTAMPTZ  NOT NULL,
  catatan           TEXT,
  created_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Satu nominal hanya boleh ditunggu oleh satu permintaan pada satu waktu.
CREATE UNIQUE INDEX IF NOT EXISTS uq_topup_menunggu_nominal
  ON users.topup_requests (amount_expected)
  WHERE status = 'WAITING';

-- Idempotency pencocokan mutasi: satu baris mutasi bank tidak boleh dipakai
-- dua kali. NULL diizinkan berulang (permintaan yang belum cocok).
CREATE UNIQUE INDEX IF NOT EXISTS uq_topup_mutation_ref
  ON users.topup_requests (mutation_ref)
  WHERE mutation_ref IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_topup_user   ON users.topup_requests (user_id);
CREATE INDEX IF NOT EXISTS idx_topup_status ON users.topup_requests (status, expires_at);

DROP TRIGGER IF EXISTS trg_topup_requests_updated_at ON users.topup_requests;
CREATE TRIGGER trg_topup_requests_updated_at BEFORE UPDATE ON users.topup_requests
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 5. Mutasi bank mentah (jurnal masuk sebelum dicocokkan)
--    Diisi oleh pencocok mutasi (unggah CSV rekening koran, atau API bank
--    kalau nanti ada). Disimpan mentah supaya pencocokan bisa diaudit dan
--    diulang tanpa kehilangan bukti.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users.bank_mutations (
  id            VARCHAR(36)  PRIMARY KEY,
  bank_code     VARCHAR(16)  NOT NULL,
  account_no    VARCHAR(32)  NOT NULL,
  mutation_ref  VARCHAR(128) NOT NULL,
  amount        NUMERIC(12,2) NOT NULL,
  direction     VARCHAR(8)   NOT NULL CHECK (direction IN ('CREDIT', 'DEBIT')),
  description   TEXT,
  value_date    DATE         NOT NULL,
  matched       BOOLEAN      NOT NULL DEFAULT FALSE,
  raw           JSONB,
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_bank_mutations_ref
  ON users.bank_mutations (bank_code, account_no, mutation_ref);

CREATE INDEX IF NOT EXISTS idx_bank_mutations_cocok
  ON users.bank_mutations (matched, amount, value_date);

-- ---------------------------------------------------------------------------
-- 6. Hak akses peran runtime (tanpa DDL)
-- ---------------------------------------------------------------------------
GRANT SELECT, INSERT, UPDATE ON ppob.payment_gateways   TO unifras_app;
GRANT SELECT, INSERT, UPDATE ON users.topup_requests    TO unifras_app;
GRANT SELECT, INSERT, UPDATE ON users.bank_mutations    TO unifras_app;
