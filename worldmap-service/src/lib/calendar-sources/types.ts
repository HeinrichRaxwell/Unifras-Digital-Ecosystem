import { z } from 'zod';

export const EventCategorySchema = z.enum([
  'GDP',
  'Inflation',
  'Employment',
  'Interest Rate',
  'Central Bank',
  'Trade',
  'Fiscal',
  'Housing',
  'Manufacturing',
  'Services',
  'Consumer',
  'Business',
  'Commodities',
  'IMF/World Bank',
  'Other',
]);
export type EventCategory = z.infer<typeof EventCategorySchema>;

export const ImpactLevelSchema = z.enum(['high', 'medium', 'low', 'unspecified']);
export type ImpactLevel = z.infer<typeof ImpactLevelSchema>;

export const EventStatusSchema = z.enum([
  'scheduled',
  'awaiting_release',
  'released',
  'revised',
  'delayed',
  'canceled',
  'unknown',
]);
export type EventStatus = z.infer<typeof EventStatusSchema>;

export const DataClassificationSchema = z.enum([
  'official_data',
  'central_bank',
  'forecast',
  'news_analysis',
  'curated',
  'publication',
]);
export type DataClassification = z.infer<typeof DataClassificationSchema>;

export const SourceStatusSchema = z.enum([
  'live_verified',
  'live_unavailable',
  'configured_but_not_verified',
  'licensed_provider_required',
  'disabled',
  'failed',
]);
export type SourceStatus = z.infer<typeof SourceStatusSchema>;

export const VerificationStatusSchema = z.enum(['verified', 'unverified', 'pending_verification']);
export type VerificationStatus = z.infer<typeof VerificationStatusSchema>;

export const CalendarEventSchema = z.object({
  id: z.string().optional(),
  country_iso3: z.string().nullable(),
  entity_name: z.string().min(1),
  event_title: z.string().min(1),
  event_description: z.string().nullable().optional(),
  event_category: EventCategorySchema,
  event_subcategory: z.string().nullable().optional(),
  indicator_code: z.string().nullable().optional(),
  scheduled_at: z.string(), // Canonical ISO string in UTC
  scheduled_date: z.string(), // YYYY-MM-DD
  source_timezone: z.string().optional(),
  event_status: EventStatusSchema,
  data_classification: DataClassificationSchema,
  impact_level: ImpactLevelSchema,
  actual_value: z.string().nullable().optional(),
  actual_numeric_value: z.number().nullable().optional(),
  forecast_value: z.string().nullable().optional(),
  forecast_numeric_value: z.number().nullable().optional(),
  previous_value: z.string().nullable().optional(),
  previous_numeric_value: z.number().nullable().optional(),
  revised_previous_value: z.string().nullable().optional(),
  unit: z.string().nullable().optional(),
  period_label: z.string().nullable().optional(),
  source_name: z.string().min(1),
  source_url: z.string().url(),
  schedule_source_url: z.string().url().optional(),
  actual_source_url: z.string().url().nullable().optional(),
  forecast_source_url: z.string().url().nullable().optional(),
  previous_source_url: z.string().url().nullable().optional(),
  actual_published_at: z.string().nullable().optional(),
  actual_fetched_at: z.string().nullable().optional(),
  forecast_fetched_at: z.string().nullable().optional(),
  previous_fetched_at: z.string().nullable().optional(),
  verification_status: VerificationStatusSchema.optional(),
  source_type: z.string(),
  is_official: z.boolean(),
  is_verified: z.boolean(),
  is_forecast: z.boolean(),
  is_synthetic: z.boolean().optional(),
  is_static: z.boolean().optional(),
  source_status: SourceStatusSchema.optional(),
  source_record_id: z.string().nullable().optional(),
  source_version: z.string().nullable().optional(),
  verified_at: z.string().nullable().optional(),
  verification_method: z.string().nullable().optional(),
  last_seen_at: z.string().nullable().optional(),
  revision_status: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
  raw_payload: z.record(z.string(), z.unknown()).nullable().optional(),
  fetched_at: z.string().optional(),
  published_at: z.string().nullable().optional(),
});

export type CalendarEventItem = z.infer<typeof CalendarEventSchema>;

export interface SourceConfig {
  source_name: string;
  source_type: string;
  source_url: string;
  is_official: boolean;
  supports_actual: boolean;
  supports_forecast: boolean;
  supports_previous: boolean;
  supports_revision: boolean;
  update_frequency: string;
  license_notes: string;
  enabled: boolean;
  status?: SourceStatus;
}
