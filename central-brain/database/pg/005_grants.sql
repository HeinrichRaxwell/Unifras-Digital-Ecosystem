-- ============================================================================
-- UNIFRAS · MIGRASI POSTGRES 005 · Hak akses peran aplikasi
-- Dijalankan PALING AKHIR supaya semua tabel & sequence sudah ada.
--
-- Prinsip: unifras_app hanya boleh DML (SELECT/INSERT/UPDATE/DELETE).
-- TIDAK boleh DROP/CREATE/ALTER — migrasi dijalankan pakai peran pemilik.
-- Kalau aplikasi bocor, penyerang tak bisa menghapus tabel.
-- ============================================================================

GRANT SELECT, INSERT, UPDATE, DELETE
  ON ALL TABLES IN SCHEMA users, ppob, news, saas_app1
  TO unifras_app;

GRANT USAGE, SELECT
  ON ALL SEQUENCES IN SCHEMA users, ppob, news, saas_app1
  TO unifras_app;

-- Berlaku juga untuk tabel yang dibuat migrasi BERIKUTNYA.
ALTER DEFAULT PRIVILEGES IN SCHEMA users, ppob, news, saas_app1
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO unifras_app;

ALTER DEFAULT PRIVILEGES IN SCHEMA users, ppob, news, saas_app1
  GRANT USAGE, SELECT ON SEQUENCES TO unifras_app;

-- search_path bawaan peran: kode boleh menulis `users.users` (eksplisit,
-- disarankan) maupun nama tabel telanjang.
ALTER ROLE unifras_app SET search_path TO users, ppob, news, saas_app1, public;
