export type ObservationStatus = 'actual' | 'estimate' | 'forecast';

export interface CountryRecord {
  iso2: string;
  iso3: string;
  name: string;
  region: string | null;
  income_level: string | null;
  latitude: number | null;
  longitude: number | null;
  geometry?: Record<string, unknown> | null;
  entity_type?: 'individual_country' | 'aggregate' | 'unknown';
  is_aggregate?: boolean;
  aggregate_type?: string | null;
  source_region_code?: string | null;
  source_income_level_code?: string | null;
  source_lending_type_code?: string | null;
}

export interface IndicatorRecord {
  code: string;
  name: string;
  unit: string;
  source: 'World Bank' | 'IMF';
  description: string;
  frequency?: string;
}

export interface EconomicObservationRecord {
  country_iso3: string;
  indicator_code: string;
  period: number;
  value: number | null;
  unit: string;
  source: 'World Bank' | 'IMF';
  source_url: string;
  status: ObservationStatus;
  fetched_at: string;
  published_at?: string | null;
  raw_payload?: Record<string, unknown> | null;
  validation_status: 'valid' | 'warning' | 'invalid';
}

export interface SyncRunLog {
  id?: number;
  source: string;
  started_at: string;
  finished_at?: string | null;
  status: 'running' | 'success' | 'failed' | 'partial';
  records_upserted: number;
  records_failed: number;
  error_message?: string | null;
}

export interface LatestObservationSummary {
  country_iso3: string;
  country_name: string;
  indicator_code: string;
  period: number;
  value: number | null;
  unit: string;
  source: string;
  status: ObservationStatus;
  fetched_at: string;
  is_stale: boolean;
  entity_type?: string;
  is_aggregate?: boolean;
  aggregate_type?: string | null;
}
