-- ============================================================================
-- UNIFRAS · MIGRASI POSTGRES 004 · schema news (eks db_news)
-- Sumber: 003_create_db_news.sql
--
-- LONGTEXT -> TEXT (Postgres TEXT tak berbatas, tak perlu varian).
-- INT view_count -> INTEGER.
-- ============================================================================

SET search_path TO news, public;

DO $$ BEGIN
  CREATE TYPE news.article_status AS ENUM ('draft', 'published');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- -------------------------------------------------------- tabel categories
CREATE TABLE IF NOT EXISTS news.categories (
  id           VARCHAR(36)  PRIMARY KEY,
  name         VARCHAR(100) NOT NULL,
  slug         VARCHAR(100) UNIQUE NOT NULL,
  description  VARCHAR(255),
  created_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_categories_slug ON news.categories (slug);

-- ---------------------------------------------------------- tabel articles
CREATE TABLE IF NOT EXISTS news.articles (
  id                VARCHAR(36)  PRIMARY KEY,
  title             VARCHAR(255) NOT NULL,
  slug              VARCHAR(255) UNIQUE NOT NULL,
  content           TEXT         NOT NULL,
  excerpt           VARCHAR(500),
  featured_image    VARCHAR(255),
  category_id       VARCHAR(36) REFERENCES news.categories (id) ON DELETE SET NULL,
  author_id         VARCHAR(36)  NOT NULL,
  status            news.article_status NOT NULL DEFAULT 'draft',
  meta_title        VARCHAR(255),
  meta_description  VARCHAR(300),
  view_count        INTEGER      NOT NULL DEFAULT 0,
  published_at      TIMESTAMPTZ,
  created_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_articles_slug      ON news.articles (slug);
CREATE INDEX IF NOT EXISTS idx_articles_status    ON news.articles (status);
CREATE INDEX IF NOT EXISTS idx_articles_published ON news.articles (published_at);

DROP TRIGGER IF EXISTS trg_articles_updated_at ON news.articles;
CREATE TRIGGER trg_articles_updated_at BEFORE UPDATE ON news.articles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -------------------------------------------------------------- tabel tags
CREATE TABLE IF NOT EXISTS news.tags (
  id    VARCHAR(36) PRIMARY KEY,
  name  VARCHAR(50) NOT NULL,
  slug  VARCHAR(50) UNIQUE NOT NULL
);

-- ------------------------------------------------------ tabel article_tags
CREATE TABLE IF NOT EXISTS news.article_tags (
  article_id  VARCHAR(36) NOT NULL REFERENCES news.articles (id) ON DELETE CASCADE,
  tag_id      VARCHAR(36) NOT NULL REFERENCES news.tags (id)     ON DELETE CASCADE,
  PRIMARY KEY (article_id, tag_id)
);
