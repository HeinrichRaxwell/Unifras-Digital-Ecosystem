-- ====================================================================
-- MIGRASI DATABASE 001: db_users (Central Brain Master SSO & Wallet)
-- ====================================================================

CREATE DATABASE IF NOT EXISTS db_users;
USE db_users;

-- TABEL USERS (Master Account SSO)
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(36) PRIMARY KEY,                   -- UUID v4
    name VARCHAR(100) NOT NULL,                   -- Nama Lengkap Pengguna
    email VARCHAR(100) UNIQUE NOT NULL,           -- Email Utama
    phone_number VARCHAR(20) UNIQUE NOT NULL,     -- Nomor WhatsApp/HP
    password VARCHAR(255) NOT NULL,              -- Hashed (Bcrypt Salt 10 / Argon2)
    role ENUM('user', 'reseller', 'admin') DEFAULT 'user',
    is_verified TINYINT(1) DEFAULT 0,            -- Status Verifikasi Email
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- TABEL WALLETS (Saldo Terpusat Ekosistem)
CREATE TABLE IF NOT EXISTS wallets (
    id VARCHAR(36) PRIMARY KEY,                   -- UUID v4
    user_id VARCHAR(36) NOT NULL,                 -- Relasi ke users(id)
    balance DECIMAL(12,2) DEFAULT 0.00,           -- Saldo Rupiah (Contoh: 150000.00)
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- INDEXING UNTUK PERFORMA QUERY CEPAT (< 1ms)
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_phone ON users(phone_number);
