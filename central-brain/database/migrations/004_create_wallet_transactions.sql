-- ====================================================================
-- MIGRASI DATABASE 004: db_users (Tabel wallet_transactions & Idempotency Guard)
-- ====================================================================

USE db_users;

CREATE TABLE IF NOT EXISTS wallet_transactions (
    id VARCHAR(36) PRIMARY KEY,                   -- UUID v4
    user_id VARCHAR(36) NOT NULL,                 -- Relasi ke users(id)
    reference_id VARCHAR(100) UNIQUE NOT NULL,   -- Order ID / Ref ID Unik (IDEMPOTENCY GUARD)
    amount DECIMAL(12,2) NOT NULL,               -- Nominal Rp
    type ENUM('TOPUP', 'PAYMENT', 'REFUND') NOT NULL, -- Tipe Transaksi Saldo
    description VARCHAR(255) NULL,               -- Keterangan Transaksi
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_wtrx_user ON wallet_transactions(user_id);
CREATE INDEX idx_wtrx_ref ON wallet_transactions(reference_id);
