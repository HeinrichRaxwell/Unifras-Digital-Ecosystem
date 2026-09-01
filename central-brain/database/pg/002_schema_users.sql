-- ============================================================================
-- UNIFRAS · MIGRASI POSTGRES 002 · schema users (eks db_users)
-- Sumber: 001_create_db_users.sql + 004_create_wallet_transactions.sql
--         + 005_create_email_deliveries.sql
--
-- Pemetaan tipe MySQL -> Postgres:
--   ENUM('a','b')                  -> CREATE TYPE ... AS ENUM (tipe sungguhan)
--   TINYINT(1)                     -> BOOLEAN
--   TIMESTAMP ON UPDATE CURRENT_TS -> TIMESTAMPTZ + trigger set_updated_at()
--   TIMESTAMP DEFAULT CURRENT_TS   -> TIMESTAMPTZ DEFAULT NOW()
--   VARCHAR(36) untuk UUID         -> tetap VARCHAR(36); uuid_v4 dibuat di
--                                     aplikasi (uuid npm), jadi TIDAK diubah ke
--                                     tipe UUID agar kode lama tidak pecah.
-- ============================================================================

SET search_path TO users, public;

-- ---------------------------------------------------------------- tipe ENUM
DO $$ BEGIN
  CREATE TYPE users.user_role AS ENUM ('user', 'reseller', 'admin');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE users.wallet_trx_type AS ENUM ('TOPUP', 'PAYMENT', 'REFUND');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE users.email_delivery_status AS ENUM ('PENDING', 'PROCESSING', 'SENT', 'FAILED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ------------------------------------------------------------- tabel users
CREATE TABLE IF NOT EXISTS users.users (
  id            VARCHAR(36) PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(100) UNIQUE NOT NULL,
  phone_number  VARCHAR(20)  UNIQUE NOT NULL,
  password      VARCHAR(255) NOT NULL,
  role          users.user_role NOT NULL DEFAULT 'user',
  is_verified   BOOLEAN      NOT NULL DEFAULT FALSE,
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users.users (email);
CREATE INDEX IF NOT EXISTS idx_users_phone ON users.users (phone_number);

DROP TRIGGER IF EXISTS trg_users_updated_at ON users.users;
CREATE TRIGGER trg_users_updated_at BEFORE UPDATE ON users.users
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------- tabel wallets
CREATE TABLE IF NOT EXISTS users.wallets (
  id          VARCHAR(36) PRIMARY KEY,
  user_id     VARCHAR(36) NOT NULL REFERENCES users.users (id) ON DELETE CASCADE,
  balance     NUMERIC(12,2) NOT NULL DEFAULT 0.00,
  updated_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_wallets_updated_at ON users.wallets;
CREATE TRIGGER trg_wallets_updated_at BEFORE UPDATE ON users.wallets
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------- tabel wallet_transactions
-- reference_id UNIQUE = idempotency guard; dipakai auth-api untuk menangkap
-- duplikat refund (dulu lewat kode galat MySQL ER_DUP_ENTRY, kini 23505).
CREATE TABLE IF NOT EXISTS users.wallet_transactions (
  id            VARCHAR(36) PRIMARY KEY,
  user_id       VARCHAR(36) NOT NULL REFERENCES users.users (id) ON DELETE CASCADE,
  reference_id  VARCHAR(100) UNIQUE NOT NULL,
  amount        NUMERIC(12,2) NOT NULL,
  type          users.wallet_trx_type NOT NULL,
  description   VARCHAR(255),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_wtrx_user ON users.wallet_transactions (user_id);
CREATE INDEX IF NOT EXISTS idx_wtrx_ref  ON users.wallet_transactions (reference_id);

-- ------------------------------------------------- tabel email_deliveries
CREATE TABLE IF NOT EXISTS users.email_deliveries (
  id                   VARCHAR(36) PRIMARY KEY,
  reference_id         VARCHAR(100) NOT NULL UNIQUE,
  recipient_email      VARCHAR(255) NOT NULL,
  status               users.email_delivery_status NOT NULL DEFAULT 'PENDING',
  provider_message_id  VARCHAR(255),
  attempt_count        INTEGER NOT NULL DEFAULT 0,
  last_error           TEXT,
  locked_at            TIMESTAMPTZ,
  sent_at              TIMESTAMPTZ,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_email_deliveries_ref    ON users.email_deliveries (reference_id);
CREATE INDEX IF NOT EXISTS idx_email_deliveries_status ON users.email_deliveries (status);

DROP TRIGGER IF EXISTS trg_email_deliveries_updated_at ON users.email_deliveries;
CREATE TRIGGER trg_email_deliveries_updated_at BEFORE UPDATE ON users.email_deliveries
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
