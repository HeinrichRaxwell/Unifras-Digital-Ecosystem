import { z } from 'zod';

export const NewsCategorySchema = z.enum([
  'Economy',
  'Markets',
  'Central Banks',
  'Geopolitics',
  'Conflict',
  'Defense',
  'Energy',
  'Commodities',
  'Infrastructure',
  'Climate',
  'Natural Disasters',
  'Aviation',
  'Maritime',
  'Technology',
  'Public Health',
  'Other',
]);
export type NewsCategory = z.infer<typeof NewsCategorySchema>;

export const VerificationStatusSchema = z.enum(['verified', 'unverified', 'pending_verification']);
export type VerificationStatus = z.infer<typeof VerificationStatusSchema>;

export const NewsArticleSchema = z.object({
  id: z.string(),
  title: z.string().min(1),
  original_url: z.string().url(),
  source_name: z.string().min(1),
  source_url: z.string().url(),
  published_at: z.string(), // ISO String
  fetched_at: z.string(), // ISO String
  language: z.string().default('en'),
  summary: z.string().nullable().optional(),
  category: NewsCategorySchema,
  country_entities: z.array(z.string()).default([]),
  region_entities: z.array(z.string()).default([]),
  topic_entities: z.array(z.string()).default([]),
  sentiment: z.enum(['positive', 'negative', 'neutral']).nullable().optional(),
  importance: z.enum(['high', 'medium', 'low']).default('medium'),
  verification_status: VerificationStatusSchema.default('verified'),
  content_hash: z.string().min(1),
  canonical_url: z.string().url(),
  is_synthetic: z.boolean().default(false),
  raw_payload: z.record(z.string(), z.unknown()).nullable().optional(),
});

export type NewsArticleItem = z.infer<typeof NewsArticleSchema>;

export interface RSSFeedConfig {
  id: string;
  name: string;
  feed_url: string;
  source_url: string;
  category: NewsCategory;
  default_country_iso3?: string;
  is_official: boolean;
  enabled: boolean;
  poll_interval_sec: number;
}

export interface SourceHealthRecord {
  source_id: string;
  source_name: string;
  source_url: string;
  feed_url: string;
  last_status: number; // e.g. 200, 500
  last_fetch_at: string; // ISO timestamp
  last_success_at: string | null;
  latency_ms: number;
  records_fetched: number;
  records_rejected: number;
  error_message: string | null;
  is_healthy: boolean;
}

export interface MapLayerConfig {
  id: string;
  name: string;
  category: 'economic' | 'news' | 'markets' | 'risk' | 'infrastructure' | 'conflicts';
  description: string;
  source: string;
  sourceUrl: string;
  freshness: string;
  dataType: 'geojson' | 'scatterplot' | 'heatmap' | 'arc';
  requiresCredentials: boolean;
  isEnabled: boolean;
  supportedZoom: string;
}
