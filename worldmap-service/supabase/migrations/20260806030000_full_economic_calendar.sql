-- Migration: Full Economic Calendar Schema Architecture
-- Date: 2026-08-06

-- 1. Main Economic Calendar Events Table
create table if not exists economic_calendar_events (
  id uuid default gen_random_uuid() primary key,
  country_iso3 varchar(10),
  entity_name varchar(255) not null,
  event_title varchar(255) not null,
  event_description text,
  event_category varchar(100) not null,
  event_subcategory varchar(100),
  indicator_code varchar(100),
  scheduled_at timestamptz not null,
  scheduled_date date not null,
  source_timezone varchar(50) default 'UTC',
  event_status varchar(30) not null default 'scheduled' check (event_status in ('scheduled', 'released', 'revised', 'delayed', 'canceled', 'unknown')),
  data_classification varchar(50) not null default 'official_data' check (data_classification in ('official_data', 'central_bank', 'forecast', 'news_analysis', 'curated', 'publication')),
  impact_level varchar(20) not null default 'medium' check (impact_level in ('high', 'medium', 'low', 'unspecified')),
  actual_value varchar(100),
  actual_numeric_value double precision,
  forecast_value varchar(100),
  forecast_numeric_value double precision,
  previous_value varchar(100),
  previous_numeric_value double precision,
  revised_previous_value varchar(100),
  unit varchar(50),
  period_label varchar(50),
  source_name varchar(255) not null,
  source_url text not null,
  source_type varchar(50) not null default 'official',
  is_official boolean not null default false,
  is_verified boolean not null default false,
  is_forecast boolean not null default false,
  revision_status varchar(50),
  notes text,
  raw_payload jsonb,
  fetched_at timestamptz not null default now(),
  published_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Deduplication index preventing duplicates during sync
create unique index if not exists idx_calendar_dedup 
  on economic_calendar_events(coalesce(country_iso3, 'GLOBAL'), coalesce(indicator_code, 'NONE'), event_title, scheduled_at, source_name);

-- Search and Filter Indexes
create index if not exists idx_calendar_scheduled_at on economic_calendar_events(scheduled_at);
create index if not exists idx_calendar_scheduled_date on economic_calendar_events(scheduled_date);
create index if not exists idx_calendar_country_iso3 on economic_calendar_events(country_iso3);
create index if not exists idx_calendar_event_category on economic_calendar_events(event_category);
create index if not exists idx_calendar_impact_level on economic_calendar_events(impact_level);
create index if not exists idx_calendar_event_status on economic_calendar_events(event_status);
create index if not exists idx_calendar_classification on economic_calendar_events(data_classification);
create index if not exists idx_calendar_source_type on economic_calendar_events(source_type);
create index if not exists idx_calendar_indicator_code on economic_calendar_events(indicator_code);

-- 2. Event Sources Registry Table
create table if not exists event_sources (
  id uuid default gen_random_uuid() primary key,
  source_name varchar(255) unique not null,
  source_type varchar(50) not null,
  source_url text not null,
  is_official boolean default true,
  is_enabled boolean default true,
  license_notes text,
  last_successful_sync_at timestamptz,
  last_sync_status varchar(50),
  last_error_message text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 3. Event Revisions Audit Log
create table if not exists event_revisions (
  id uuid default gen_random_uuid() primary key,
  event_id uuid references economic_calendar_events(id) on delete cascade,
  field_name varchar(100) not null,
  old_value text,
  new_value text,
  revision_reason text,
  source_url text,
  observed_at timestamptz default now(),
  created_at timestamptz default now()
);

-- 4. Event Watchlist Persistence Table
create table if not exists event_watchlist (
  id uuid default gen_random_uuid() primary key,
  user_id uuid,
  local_device_id varchar(255),
  event_id uuid references economic_calendar_events(id) on delete cascade,
  country_iso3 varchar(10),
  category varchar(100),
  created_at timestamptz default now()
);
