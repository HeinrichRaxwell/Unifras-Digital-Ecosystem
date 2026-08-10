-- ====================================================================
-- MIGRASI DATABASE 003: db_news (Custom CMS News & SEO Articles)
-- ====================================================================

CREATE DATABASE IF NOT EXISTS db_news;
USE db_news;

-- 1. TABEL CATEGORIES (Kategori Berita)
CREATE TABLE IF NOT EXISTS categories (
    id VARCHAR(36) PRIMARY KEY,                  -- UUID v4
    name VARCHAR(100) NOT NULL,                  -- Contoh: 'Teknologi', 'Tips PLN'
    slug VARCHAR(100) UNIQUE NOT NULL,          -- Contoh: 'teknologi', 'tips-pln'
    description VARCHAR(255) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. TABEL ARTICLES (Artikel Utama)
CREATE TABLE IF NOT EXISTS articles (
    id VARCHAR(36) PRIMARY KEY,                  -- UUID v4
    title VARCHAR(255) NOT NULL,                 -- Judul Artikel
    slug VARCHAR(255) UNIQUE NOT NULL,          -- Slug URL (Contoh: 'cara-cek-token-pln')
    content LONGTEXT NOT NULL,                   -- Isi Berita HTML / Markdown
    excerpt VARCHAR(500) NULL,                   -- Ringkasan Pendek
    featured_image VARCHAR(255) NULL,            -- Path Gambar WebP (/uploads/news-1.webp)
    category_id VARCHAR(36) NULL,                -- Relasi ke categories(id)
    author_id VARCHAR(36) NOT NULL,              -- User ID dari db_users (Central Brain)
    status ENUM('draft', 'published') DEFAULT 'draft',
    meta_title VARCHAR(255) NULL,                -- Judul Khusus Mesin Pencari
    meta_description VARCHAR(300) NULL,          -- Deskripsi Google Search
    view_count INT DEFAULT 0,                    -- Jumlah Pembaca
    published_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- 3. TABEL TAGS
CREATE TABLE IF NOT EXISTS tags (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    slug VARCHAR(50) UNIQUE NOT NULL
);

-- 4. TABEL ARTICLE_TAGS (Many-to-Many Article - Tag)
CREATE TABLE IF NOT EXISTS article_tags (
    article_id VARCHAR(36) NOT NULL,
    tag_id VARCHAR(36) NOT NULL,
    PRIMARY KEY (article_id, tag_id),
    FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE,
    FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
);

-- INDEXING OPTIMALISASI SEO & PEMBACAAN
CREATE INDEX idx_articles_slug ON articles(slug);
CREATE INDEX idx_articles_status ON articles(status);
CREATE INDEX idx_articles_published ON articles(published_at);
CREATE INDEX idx_categories_slug ON categories(slug);
