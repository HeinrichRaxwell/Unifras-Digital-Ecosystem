-- Migration: Calendar Source Integrity and Synthetic Flag Schema
-- Date: 2026-08-06

-- 1. Extend economic_calendar_events with audit and synthetic flags
alter table if exists economic_calendar_events
  add column if not exists is_synthetic boolean not null default false,
  add column if not exists is_static boolean not null default false,
  add column if not exists source_status varchar(50) not null default 'live_verified',
  add column if not exists source_record_id varchar(255),
  add column if not exists source_version varchar(50),
  add column if not exists verified_at timestamptz default now(),
  add column if not exists verification_method varchar(100) default 'official_api',
  add column if not exists last_seen_at timestamptz default now();

-- Index for filtering out synthetic and unverified rows in production views
create index if not exists idx_calendar_synthetic_verified 
  on economic_calendar_events(is_synthetic, is_verified, source_status);

-- 2. Create Calendar Sync Runs Table for Audit Logging
create table if not exists calendar_sync_runs (
  id uuid default gen_random_uuid() primary key,
  source_name varchar(255) not null,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  status varchar(50) not null default 'running' check (status in ('running', 'success', 'partial', 'failed')),
  http_status integer,
  records_fetched integer default 0,
  records_inserted integer default 0,
  records_updated integer default 0,
  records_rejected integer default 0,
  error_message text,
  created_at timestamptz default now()
);

create index if not exists idx_sync_runs_source_name on calendar_sync_runs(source_name);
create index if not exists idx_sync_runs_started_at on calendar_sync_runs(started_at);
