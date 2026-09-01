-- ============================================================================
-- UNIFRAS · MIGRASI POSTGRES 003 · schema ppob (eks db_ppob)
-- Sumber: 002_create_db_ppob.sql + 006_add_provider_columns_to_ppob.sql
--
-- Catatan penting:
--   * ENUM MySQL -> tipe ENUM Postgres sungguhan. Kode aplikasi mengirim
--     string ('PAID', 'SUCCESS', ...) dan itu tetap jalan karena Postgres
--     melakukan cast implisit dari literal string ke tipe enum.
--   * JSON -> JSONB (lebih cepat, bisa diindeks). Aplikasi mengirim hasil
--     JSON.stringify(), Postgres menerimanya sebagai teks lalu cast ke jsonb.
--   * BIGINT AUTO_INCREMENT -> BIGINT GENERATED ALWAYS AS IDENTITY.
--   * Kolom 006 sudah digabung langsung ke DDL (klausa AFTER tidak ada di
--     Postgres dan urutan kolom fisik tidak penting).
-- ============================================================================

SET search_path TO ppob, public;

-- ---------------------------------------------------------------- tipe ENUM
DO $$ BEGIN
  CREATE TYPE ppob.product_status AS ENUM ('active', 'inactive');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE ppob.payment_status AS ENUM ('PENDING', 'PAID', 'EXPIRED', 'FAILED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE ppob.ppob_status AS ENUM ('PENDING', 'SUCCESS', 'FAILED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE ppob.refund_status AS ENUM ('NONE', 'PENDING', 'SUCCESS', 'FAILED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE ppob.api_provider AS ENUM ('MIDTRANS', 'XENDIT', 'DIGIFLAZZ');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ---------------------------------------------------------- tabel products
CREATE TABLE IF NOT EXISTS ppob.products (
  product_code   VARCHAR(50)  PRIMARY KEY,
  product_name   VARCHAR(100) NOT NULL,
  category       VARCHAR(50)  NOT NULL,
  brand          VARCHAR(50)  NOT NULL,
  cost_price     NUMERIC(10,2) NOT NULL,
  selling_price  NUMERIC(10,2) NOT NULL,
  status         ppob.product_status NOT NULL DEFAULT 'active',
  updated_at     TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_products_updated_at ON ppob.products;
CREATE TRIGGER trg_products_updated_at BEFORE UPDATE ON ppob.products
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ------------------------------------------------------ tabel transactions
CREATE TABLE IF NOT EXISTS ppob.transactions (
  id                VARCHAR(36)  PRIMARY KEY,
  reference_id      VARCHAR(100) UNIQUE NOT NULL,
  user_id           VARCHAR(36)  NOT NULL,
  target_number     VARCHAR(50)  NOT NULL,
  product_code      VARCHAR(50)  NOT NULL REFERENCES ppob.products (product_code),
  amount            NUMERIC(10,2) NOT NULL,
  payment_status    ppob.payment_status NOT NULL DEFAULT 'PENDING',
  ppob_status       ppob.ppob_status    NOT NULL DEFAULT 'PENDING',
  sn_code           VARCHAR(255),
  provider_status   VARCHAR(50),
  provider_rc       VARCHAR(50),
  provider_message  TEXT,
  refund_status     ppob.refund_status NOT NULL DEFAULT 'NONE',
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_trx_ref    ON ppob.transactions (reference_id);
CREATE INDEX IF NOT EXISTS idx_trx_user   ON ppob.transactions (user_id);
CREATE INDEX IF NOT EXISTS idx_trx_status ON ppob.transactions (payment_status, ppob_status);

DROP TRIGGER IF EXISTS trg_transactions_updated_at ON ppob.transactions;
CREATE TRIGGER trg_transactions_updated_at BEFORE UPDATE ON ppob.transactions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------- tabel api_logs
CREATE TABLE IF NOT EXISTS ppob.api_logs (
  id                BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  transaction_id    VARCHAR(36) REFERENCES ppob.transactions (id) ON DELETE SET NULL,
  provider          ppob.api_provider NOT NULL,
  endpoint          VARCHAR(255) NOT NULL,
  request_payload   JSONB,
  response_payload  JSONB,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_api_logs_trx ON ppob.api_logs (transaction_id);
