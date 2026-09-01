-- Migration: Add Entity Classification Columns to Countries Table
-- Date: 2026-08-06

alter table if exists countries 
  add column if not exists entity_type varchar(50) not null default 'individual_country',
  add column if not exists is_aggregate boolean not null default false,
  add column if not exists aggregate_type varchar(50),
  add column if not exists aggregate_source varchar(50),
  add column if not exists source_region_code varchar(20),
  add column if not exists source_income_level_code varchar(20),
  add column if not exists source_lending_type_code varchar(20);

create index if not exists idx_countries_is_aggregate on countries(is_aggregate);
create index if not exists idx_countries_entity_type on countries(entity_type);
create index if not exists idx_countries_aggregate_type on countries(aggregate_type);
create index if not exists idx_countries_iso3 on countries(iso3);
