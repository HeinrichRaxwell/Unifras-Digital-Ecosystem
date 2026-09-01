-- ============================================================================
-- UNIFRAS · MIGRASI POSTGRES 001 · Skema & Peran
-- ----------------------------------------------------------------------------
-- Keputusan arsitektur (mengganti ADR D6 "MySQL 8.x satu-satunya"):
--
--   MySQL punya 4 DATABASE terpisah (db_users, db_ppob, db_news, db_saas_app1)
--   dan kode kita melakukan query LINTAS database, contoh:
--       SELECT email FROM db_users.users WHERE id = ?     <- dipanggil dari pool db_ppob
--   Di MySQL itu sah karena satu server. Di Postgres, query lintas DATABASE
--   TIDAK MUNGKIN tanpa dblink/FDW.
--
--   Maka: SATU database `unifras`, EMPAT SCHEMA.
--       db_users      -> schema users
--       db_ppob       -> schema ppob
--       db_news       -> schema news
--       db_saas_app1  -> schema saas_app1
--
--   `db_users.users` cukup jadi `users.users` — sintaksnya identik, jadi
--   perubahan di kode minimal dan JOIN lintas-domain tetap jalan.
-- ============================================================================

CREATE SCHEMA IF NOT EXISTS users;
CREATE SCHEMA IF NOT EXISTS ppob;
CREATE SCHEMA IF NOT EXISTS news;
CREATE SCHEMA IF NOT EXISTS saas_app1;

-- ----------------------------------------------------------------------------
-- Pemicu updated_at
-- MySQL: `TIMESTAMP ... ON UPDATE CURRENT_TIMESTAMP` (bawaan kolom).
-- Postgres tidak punya itu — wajib TRIGGER. Satu fungsi dipakai semua tabel.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ----------------------------------------------------------------------------
-- Peran aplikasi (least privilege — JANGAN pakai superuser di aplikasi)
-- Kata sandi diambil dari psql variable :app_password saat migrasi dijalankan.
-- ----------------------------------------------------------------------------
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'unifras_app') THEN
    EXECUTE format('CREATE ROLE unifras_app LOGIN PASSWORD %L', :'app_password');
  ELSE
    EXECUTE format('ALTER ROLE unifras_app PASSWORD %L', :'app_password');
  END IF;
END $$;

GRANT USAGE ON SCHEMA users, ppob, news, saas_app1 TO unifras_app;
