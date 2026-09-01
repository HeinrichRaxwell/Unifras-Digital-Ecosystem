-- Global Economic & Intelligence Monitor Database Schema Expansion

-- 1. News Articles Table
CREATE TABLE IF NOT EXISTS public.news_articles (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  original_url TEXT NOT NULL,
  source_name TEXT NOT NULL,
  source_url TEXT NOT NULL,
  published_at TIMESTAMPTZ NOT NULL,
  fetched_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  language TEXT DEFAULT 'en',
  summary TEXT,
  category TEXT NOT NULL,
  country_entities TEXT[] DEFAULT '{}',
  region_entities TEXT[] DEFAULT '{}',
  topic_entities TEXT[] DEFAULT '{}',
  sentiment TEXT,
  importance TEXT DEFAULT 'medium',
  verification_status TEXT NOT NULL DEFAULT 'verified',
  raw_payload JSONB,
  content_hash TEXT UNIQUE NOT NULL,
  canonical_url TEXT NOT NULL,
  is_synthetic BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_news_articles_published ON public.news_articles (published_at DESC);
CREATE INDEX IF NOT EXISTS idx_news_articles_category ON public.news_articles (category);
CREATE INDEX IF NOT EXISTS idx_news_articles_hash ON public.news_articles (content_hash);

-- 2. Intelligence Signals Table (Map Overlay Items)
CREATE TABLE IF NOT EXISTS public.intelligence_signals (
  id TEXT PRIMARY KEY,
  signal_type TEXT NOT NULL,
  title TEXT NOT NULL,
  country_iso3 TEXT,
  latitude NUMERIC,
  longitude NUMERIC,
  severity TEXT DEFAULT 'medium',
  source_name TEXT NOT NULL,
  source_url TEXT NOT NULL,
  timestamp TIMESTAMPTZ NOT NULL,
  verification_status TEXT DEFAULT 'verified',
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_signals_timestamp ON public.intelligence_signals (timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_signals_country ON public.intelligence_signals (country_iso3);

-- 3. Country Risk Scores Table
CREATE TABLE IF NOT EXISTS public.country_risk_scores (
  id TEXT PRIMARY KEY,
  country_iso3 TEXT NOT NULL UNIQUE,
  entity_name TEXT NOT NULL,
  score NUMERIC NOT NULL,
  inputs JSONB NOT NULL,
  weights JSONB NOT NULL,
  period TEXT NOT NULL,
  confidence NUMERIC NOT NULL,
  missing_input_count INT NOT NULL DEFAULT 0,
  methodology_url TEXT NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Market Snapshots Table
CREATE TABLE IF NOT EXISTS public.market_snapshots (
  id TEXT PRIMARY KEY,
  symbol TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  asset_class TEXT NOT NULL,
  price NUMERIC,
  change_pct NUMERIC,
  currency TEXT DEFAULT 'USD',
  source_name TEXT NOT NULL,
  source_url TEXT NOT NULL,
  delay_status TEXT DEFAULT '15min_delayed',
  market_session TEXT DEFAULT 'closed',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Map Layer Registry Table
CREATE TABLE IF NOT EXISTS public.map_layer_registry (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  source TEXT NOT NULL,
  source_url TEXT NOT NULL,
  freshness TEXT NOT NULL,
  data_type TEXT NOT NULL,
  requires_credentials BOOLEAN DEFAULT FALSE,
  is_enabled BOOLEAN DEFAULT TRUE,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. User Watchlists & Alerts
CREATE TABLE IF NOT EXISTS public.user_watchlists (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  entity_type TEXT NOT NULL,
  entity_code TEXT NOT NULL,
  label TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.user_alerts (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  title TEXT NOT NULL,
  rule_type TEXT NOT NULL,
  target_iso3 TEXT,
  threshold_value NUMERIC,
  webhook_url TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. AI Briefing Runs
CREATE TABLE IF NOT EXISTS public.briefing_runs (
  id TEXT PRIMARY KEY,
  briefing_type TEXT NOT NULL,
  target_entity TEXT,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  sources_cited JSONB NOT NULL,
  confidence NUMERIC NOT NULL,
  limitations TEXT,
  generated_at TIMESTAMPTZ DEFAULT NOW()
);
