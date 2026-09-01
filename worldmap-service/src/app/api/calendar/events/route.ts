import { NextRequest, NextResponse } from 'next/server';
import { supabaseClient } from '@/lib/supabase/client';
import { VERIFIED_INSTITUTIONAL_EVENTS } from '@/lib/calendar-sources/official-source-adapter';
import { formatEventTimezone, SupportedTimezone } from '@/lib/calendar-sources/timezone-utils';
import { CalendarEventItem } from '@/lib/calendar-sources/types';
import { calculateDateRange, QuickRangeOption } from '@/lib/calendar-sources/date-range-utils';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);

    const rangeParam = (searchParams.get('range') as QuickRangeOption) || 'today';
    const customFrom = searchParams.get('from') || searchParams.get('date');
    const customTo = searchParams.get('to') || searchParams.get('date');
    const timezone = (searchParams.get('timezone') as SupportedTimezone) || 'Asia/Jakarta';

    const bounds = calculateDateRange(rangeParam, customFrom, customTo, timezone);

    const country = searchParams.get('country');
    const category = searchParams.get('category');
    const impact = searchParams.get('impact');
    const status = searchParams.get('status');
    const classification = searchParams.get('classification');
    const source = searchParams.get('source');
    const search = searchParams.get('search');
    const officialOnly = searchParams.get('officialOnly') === 'true';
    const verifiedOnly = searchParams.get('verifiedOnly') === 'true';
    const includeUnverified = searchParams.get('includeUnverified') === 'true';
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = Math.min(parseInt(searchParams.get('limit') || '50', 10), 100);
    const sort = searchParams.get('sort') === 'desc' ? 'desc' : 'asc';

    let rawEvents: CalendarEventItem[] = [];

    // Query Supabase
    try {
      let query = supabaseClient.from('economic_calendar_events').select('*', { count: 'exact' });

      query = query.gte('scheduled_date', bounds.from).lte('scheduled_date', bounds.to);

      if (!includeUnverified) {
        query = query.eq('is_synthetic', false).eq('is_verified', true);
      }

      if (country) query = query.eq('country_iso3', country.toUpperCase());
      if (category && category !== 'all') query = query.eq('event_category', category);
      if (impact && impact !== 'all') query = query.eq('impact_level', impact.toLowerCase());
      if (status && status !== 'all') query = query.eq('event_status', status);
      if (classification && classification !== 'all') query = query.eq('data_classification', classification);
      if (source && source !== 'all') query = query.ilike('source_name', `%${source}%`);
      if (officialOnly) query = query.eq('is_official', true);
      if (verifiedOnly) query = query.eq('is_verified', true);

      query = query.order('scheduled_at', { ascending: sort === 'asc' });

      const offset = (page - 1) * limit;
      query = query.range(offset, offset + limit - 1);

      const { data, error } = await query;
      if (!error && data && data.length > 0) {
        rawEvents = data as unknown as CalendarEventItem[];
      }
    } catch {
      // Fallback
    }

    // Fallback if DB empty
    if (rawEvents.length === 0) {
      let filtered = [...VERIFIED_INSTITUTIONAL_EVENTS];

      filtered = filtered.filter((e) => e.scheduled_date >= bounds.from && e.scheduled_date <= bounds.to);
      if (!includeUnverified) {
        filtered = filtered.filter((e) => !e.is_synthetic && e.is_verified);
      }
      if (country) filtered = filtered.filter((e) => e.country_iso3 === country.toUpperCase() || e.country_iso3 === null);
      if (category && category !== 'all') filtered = filtered.filter((e) => e.event_category === category);
      if (impact && impact !== 'all') filtered = filtered.filter((e) => e.impact_level.toLowerCase() === impact.toLowerCase());
      if (officialOnly) filtered = filtered.filter((e) => e.is_official);
      if (search) {
        const s = search.toLowerCase();
        filtered = filtered.filter((e) => e.event_title.toLowerCase().includes(s) || e.entity_name.toLowerCase().includes(s));
      }

      rawEvents = filtered;
    }

    const currentYear = new Date().getFullYear();
    const formattedData = rawEvents.map((evt) => {
      const tzFormat = formatEventTimezone(evt.scheduled_at, timezone);
      const isStale = evt.published_at ? currentYear - new Date(evt.published_at).getFullYear() > 2 : false;

      return {
        eventId: evt.id || `evt-${evt.scheduled_date}-${evt.country_iso3}`,
        title: evt.event_title,
        country: evt.entity_name,
        countryIso3: evt.country_iso3,
        scheduledAtUtc: evt.scheduled_at,
        scheduledAtLocal: `${tzFormat.formattedDate} ${tzFormat.formattedTime}`,
        timezone: tzFormat.timezoneAbbr,
        status: evt.event_status,
        actual: {
          value: evt.actual_value || null,
          numeric: evt.actual_numeric_value ?? null,
          sourceUrl: evt.actual_source_url || evt.source_url,
          publishedAt: evt.actual_published_at || evt.published_at || null,
          fetchedAt: evt.actual_fetched_at || evt.fetched_at || null,
        },
        forecast: {
          value: evt.forecast_value || null,
          numeric: evt.forecast_numeric_value ?? null,
          sourceUrl: evt.forecast_source_url || evt.source_url,
          fetchedAt: evt.forecast_fetched_at || evt.fetched_at || null,
        },
        previous: {
          value: evt.previous_value || null,
          numeric: evt.previous_numeric_value ?? null,
          revisedValue: evt.revised_previous_value || null,
          sourceUrl: evt.previous_source_url || evt.source_url,
          fetchedAt: evt.previous_fetched_at || evt.fetched_at || null,
          isRevised: Boolean(evt.revised_previous_value),
        },
        verificationStatus: evt.verification_status || 'verified',
        sourceName: evt.source_name,
        sourceUrl: evt.source_url,
        isOfficial: evt.is_official ?? false,
        isSynthetic: evt.is_synthetic ?? false,
        isVerified: evt.is_verified ?? true,
        impact: evt.impact_level,
        category: evt.event_category,
        unit: evt.unit || null,
        periodLabel: evt.period_label || null,
        isStale,
      };
    });

    return NextResponse.json({
      data: formattedData,
      pagination: {
        page,
        limit,
        total: formattedData.length,
        totalPages: Math.ceil(formattedData.length / limit) || 1,
      },
      metadata: {
        range: rangeParam,
        from: bounds.from,
        to: bounds.to,
        timezone,
        totalVerified: formattedData.filter((d) => d.isVerified).length,
        totalOfficial: formattedData.filter((d) => d.isOfficial).length,
        lastUpdated: new Date().toISOString(),
        sources: Array.from(new Set(formattedData.map((d) => d.sourceName))),
      },
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
