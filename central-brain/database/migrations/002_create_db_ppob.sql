-- ====================================================================
-- MIGRASI DATABASE 002: db_ppob (PPOB Engine, Transactions & Logs)
-- ====================================================================

CREATE DATABASE IF NOT EXISTS db_ppob;
USE db_ppob;

-- 1. TABEL PRODUCTS (Master Katalogue Produk Digiflazz)
CREATE TABLE IF NOT EXISTS products (
    product_code VARCHAR(50) PRIMARY KEY,        -- Contoh: 'xl10', 'pln20'
    product_name VARCHAR(100) NOT NULL,          -- Contoh: 'XL Pulsa 10.000'
    category VARCHAR(50) NOT NULL,               -- 'pulsa', 'data', 'pln', 'game'
    brand VARCHAR(50) NOT NULL,                  -- 'XL', 'TELKOMSEL', 'PLN'
    cost_price DECIMAL(10,2) NOT NULL,           -- Harga Modal Digiflazz (Contoh: 10150.00)
    selling_price DECIMAL(10,2) NOT NULL,        -- Harga Jual ke User (Contoh: 10700.00)
    status ENUM('active', 'inactive') DEFAULT 'active',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 2. TABEL TRANSACTIONS (Riwayat Utama Pembelian)
CREATE TABLE IF NOT EXISTS transactions (
    id VARCHAR(36) PRIMARY KEY,                  -- UUID v4
    reference_id VARCHAR(100) UNIQUE NOT NULL,   -- Order ID Invoice (Contoh: 'TRX-20260810-001')
    user_id VARCHAR(36) NOT NULL,                -- User ID dari db_users (Central Brain)
    target_number VARCHAR(50) NOT NULL,          -- Nomor HP / ID PLN / ID Game
    product_code VARCHAR(50) NOT NULL,           -- Relasi ke products(product_code)
    amount DECIMAL(10,2) NOT NULL,               -- Nominal Pembayaran Rp
    payment_status ENUM('PENDING','PAID','EXPIRED','FAILED') DEFAULT 'PENDING',
    ppob_status ENUM('PENDING','SUCCESS','FAILED') DEFAULT 'PENDING',
    sn_code VARCHAR(255) NULL,                   -- Kode Serial Number / SN Token Listrik
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (product_code) REFERENCES products(product_code)
);

-- 3. TABEL API_LOGS (Audit Trail Keamanan & Sengketa)
CREATE TABLE IF NOT EXISTS api_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    transaction_id VARCHAR(36) NULL,
    provider ENUM('MIDTRANS','XENDIT','DIGIFLAZZ') NOT NULL,
    endpoint VARCHAR(255) NOT NULL,
    request_payload JSON NULL,
    response_payload JSON NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (transaction_id) REFERENCES transactions(id) ON DELETE SET NULL
);

-- INDEXING PERFORMA
CREATE INDEX idx_trx_ref ON transactions(reference_id);
CREATE INDEX idx_trx_user ON transactions(user_id);
CREATE INDEX idx_trx_status ON transactions(payment_status, ppob_status);
