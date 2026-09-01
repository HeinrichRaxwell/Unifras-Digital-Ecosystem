-- Init Database Schema for World Economy Map

create table if not exists countries (
  id bigint generated always as identity primary key,
  iso2 varchar(2) not null,
  iso3 varchar(3) unique not null,
  name varchar(150) not null,
  region varchar(150),
  income_level varchar(150),
  latitude numeric,
  longitude numeric,
  geometry jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists indicators (
  id bigint generated always as identity primary key,
  code varchar(100) unique not null,
  name varchar(150) not null,
  unit varchar(100),
  source varchar(50) not null,
  description text,
  frequency varchar(30) default 'annual',
  created_at timestamptz default now()
);

create table if not exists economic_observations (
  id bigint generated always as identity primary key,
  country_iso3 varchar(3) not null references countries(iso3) on delete cascade,
  indicator_code varchar(100) not null references indicators(code) on delete cascade,
  period integer not null,
  value numeric,
  unit varchar(100),
  source varchar(50) not null,
  source_url text,
  status varchar(30) not null default 'actual',
  fetched_at timestamptz not null default now(),
  published_at timestamptz,
  raw_payload jsonb,
  validation_status varchar(50) default 'valid',
  created_at timestamptz default now(),
  constraint unique_observation_per_source unique(country_iso3, indicator_code, period, source)
);

create table if not exists sync_runs (
  id bigint generated always as identity primary key,
  source varchar(50) not null,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  status varchar(30) not null,
  records_upserted integer default 0,
  records_failed integer default 0,
  error_message text
);

-- Performance Indexes
create index if not exists idx_observations_country on economic_observations(country_iso3);
create index if not exists idx_observations_indicator on economic_observations(indicator_code);
create index if not exists idx_observations_period on economic_observations(period);
create index if not exists idx_observations_source on economic_observations(source);
create index if not exists idx_observations_fetched_at on economic_observations(fetched_at);
create index if not exists idx_observations_lookup on economic_observations(indicator_code, country_iso3, period);
