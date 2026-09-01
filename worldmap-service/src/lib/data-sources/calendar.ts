import { supabaseClient } from '../supabase/client';
import { VERIFIED_INSTITUTIONAL_EVENTS } from '../calendar-sources/official-source-adapter';
import { calculateDateRange, QuickRangeOption } from '../calendar-sources/date-range-utils';

export interface CalendarEventRecord {
  id: string;
  country_iso3: string | null;
  entity_name: string;
  event_title: string;
  event_description?: string | null;
  event_category: string;
  event_subcategory?: string | null;
  indicator_code?: string | null;
  scheduled_at: string;
  scheduled_date: string;
  scheduled_time?: string;
  source_timezone?: string;
  timezone?: string;
  actual_value: string | null;
  actual_numeric_value?: number | null;
  forecast_value: string | null;
  forecast_numeric_value?: number | null;
  previous_value: string | null;
  previous_numeric_value?: number | null;
  revised_previous_value?: string | null;
  unit?: string | null;
  period_label?: string | null;
  impact_level: string;
  event_status?: string;
  status?: string;
  data_classification?: string;
  source_name: string;
  source_url: string;
  source_type: string;
  is_official: boolean;
  is_verified: boolean;
  is_forecast: boolean;
  is_synthetic?: boolean;
  is_static?: boolean;
  source_status?: string;
  notes?: string | null;
  fetched_at?: string;
}

export interface FetchCalendarOptions {
  range?: QuickRangeOption;
  date?: string | null;
  from?: string | null;
  to?: string | null;
  countryIso3?: string | null;
  category?: string | null;
  impact?: string | null;
  status?: string | null;
  classification?: string | null;
  source?: string | null;
  officialOnly?: boolean;
  verifiedOnly?: boolean;
  includeUnverified?: boolean;
  search?: string | null;
  timezone?: string;
  limit?: number;
  sort?: 'asc' | 'desc';
}

export async function fetchCalendarEvents(options?: FetchCalendarOptions): Promise<CalendarEventRecord[]> {
  const range = options?.range || (options?.from || options?.to ? 'custom' : options?.date ? 'custom' : 'today');
  const timezone = options?.timezone || 'Asia/Jakarta';

  const bounds = calculateDateRange(
    range,
    options?.from || options?.date || null,
    options?.to || options?.date || null,
    timezone
  );

  try {
    let query = supabaseClient
      .from('economic_calendar_events')
      .select('*')
      .gte('scheduled_date', bounds.from)
      .lte('scheduled_date', bounds.to);

    if (!options?.includeUnverified) {
      query = query.eq('is_synthetic', false).eq('is_verified', true);
    }

    if (options?.countryIso3) {
      query = query.eq('country_iso3', options.countryIso3);
    }
    if (options?.category && options.category !== 'all') {
      query = query.eq('event_category', options.category);
    }
    if (options?.impact && options.impact !== 'all') {
      query = query.eq('impact_level', options.impact.toLowerCase());
    }
    if (options?.status && options.status !== 'all') {
      query = query.eq('event_status', options.status);
    }
    if (options?.classification && options.classification !== 'all') {
      query = query.eq('data_classification', options.classification);
    }
    if (options?.source && options.source !== 'all') {
      query = query.ilike('source_name', `%${options.source}%`);
    }
    if (options?.officialOnly) {
      query = query.eq('is_official', true);
    }

    const sortOrder = options?.sort === 'desc' ? false : true;
    query = query.order('scheduled_at', { ascending: sortOrder });

    if (options?.limit) {
      query = query.limit(options.limit);
    }

    // Short timeout race to prevent hanging when DB is offline or in unit tests
    const timeoutPromise = new Promise<{ data: null; error: Error }>((resolve) =>
      setTimeout(() => resolve({ data: null, error: new Error('DB connection timeout') }), 600)
    );

    const { data, error } = await Promise.race([query, timeoutPromise]);
    if (!error && data && data.length > 0) {
      return data as CalendarEventRecord[];
    }
  } catch (err) {
    console.warn('Calendar events database query fallback:', err);
  }

  // Pure in-memory filtering over verified institutional events if DB is empty/unseeded
  const fallbackList: CalendarEventRecord[] = VERIFIED_INSTITUTIONAL_EVENTS.map((item) => ({
    ...item,
    id: `${item.country_iso3 || 'GLOBAL'}-${item.scheduled_date}-${item.indicator_code || 'EVENT'}`,
    actual_value: item.actual_value ?? null,
    forecast_value: item.forecast_value ?? null,
    previous_value: item.previous_value ?? null,
    status: item.event_status,
  }));

  return fallbackList.filter((e) => {
    if (!options?.includeUnverified && (e.is_synthetic || !e.is_verified)) return false;
    if (e.scheduled_date < bounds.from || e.scheduled_date > bounds.to) return false;
    if (options?.countryIso3 && e.country_iso3 !== options.countryIso3 && e.country_iso3 !== null) return false;
    if (options?.category && options.category !== 'all' && e.event_category !== options.category) return false;
    if (options?.impact && options.impact !== 'all' && e.impact_level.toLowerCase() !== options.impact.toLowerCase()) return false;
    if (options?.officialOnly && !e.is_official) return false;
    if (options?.search && options.search.trim()) {
      const term = options.search.toLowerCase().trim();
      const titleMatch = e.event_title.toLowerCase().includes(term);
      const entityMatch = e.entity_name.toLowerCase().includes(term);
      if (!titleMatch && !entityMatch) return false;
    }
    return true;
  });
}
