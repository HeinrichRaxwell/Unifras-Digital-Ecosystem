-- Migration: Create economic_calendar_events table
-- Date: 2026-08-06

create table if not exists economic_calendar_events (
  id uuid default gen_random_uuid() primary key,
  country_iso3 varchar(10),
  entity_name varchar(255) not null,
  event_title varchar(255) not null,
  event_category varchar(100) not null,
  event_subcategory varchar(100),
  scheduled_date date not null,
  scheduled_time varchar(20) default '00:00',
  timezone varchar(50) default 'UTC',
  actual_value varchar(100),
  forecast_value varchar(100),
  previous_value varchar(100),
  impact_level varchar(20) not null check (impact_level in ('High', 'Medium', 'Low')),
  status varchar(30) not null default 'scheduled' check (status in ('scheduled', 'released', 'revised', 'delayed', 'canceled')),
  source_name varchar(255) not null,
  source_url text,
  source_type varchar(50) default 'official' check (source_type in ('official', 'central_bank', 'news', 'forecast', 'curated')),
  is_forecast boolean not null default false,
  is_official boolean not null default true,
  notes text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

create index if not exists idx_calendar_date on economic_calendar_events(scheduled_date);
create index if not exists idx_calendar_country on economic_calendar_events(country_iso3);
create index if not exists idx_calendar_impact on economic_calendar_events(impact_level);
create index if not exists idx_calendar_category on economic_calendar_events(event_category);
