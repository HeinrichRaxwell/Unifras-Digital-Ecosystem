import { NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseClient } from '@/lib/supabase/client';
import { getIndicatorByCode } from '@/lib/indicators/catalog';
import { KNOWN_AGGREGATE_ISO3_CODES } from '@/lib/data-sources/world-bank-classifier';

const QuerySchema = z.object({
  indicator: z.string().min(1),
  entityType: z.enum(['country', 'aggregate', 'all']).default('country'),
});

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const parsed = QuerySchema.safeParse({
      indicator: searchParams.get('indicator'),
      entityType: searchParams.get('entityType') || 'country',
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid query parameters. Parameter `indicator` is required.' },
        { status: 400 }
      );
    }

    const { indicator, entityType } = parsed.data;
    const indicatorDef = getIndicatorByCode(indicator);

    // Fetch country entity metadata map
    const { data: dbCountries } = await supabaseClient
      .from('countries')
      .select('iso3, is_aggregate, entity_type, aggregate_type');

    const aggregateMap = new Map<string, { is_aggregate: boolean; entity_type: string; aggregate_type: string | null }>();
    if (dbCountries) {
      for (const c of dbCountries) {
        const isAgg = c.is_aggregate ?? KNOWN_AGGREGATE_ISO3_CODES.has(c.iso3);
        aggregateMap.set(c.iso3, {
          is_aggregate: isAgg,
          entity_type: c.entity_type || (isAgg ? 'aggregate' : 'individual_country'),
          aggregate_type: c.aggregate_type || null,
        });
      }
    }

    // Fetch latest observation per entity for this indicator
    const { data: rawObs, error } = await supabaseClient
      .from('economic_observations')
      .select('country_iso3, period, value, unit, source, source_url, status, fetched_at')
      .eq('indicator_code', indicator)
      .not('value', 'is', null)
      .order('period', { ascending: false });

    if (error) {
      console.warn('Supabase query warning in /api/observations/latest:', error.message);
      return NextResponse.json({
        indicator: indicatorDef || { code: indicator },
        latest: [],
        total_countries_with_data: 0,
      });
    }

    // Filter to get only the latest period entry per country/entity
    const latestMap = new Map<string, typeof rawObs[0]>();
    if (rawObs) {
      for (const obs of rawObs) {
        if (!latestMap.has(obs.country_iso3)) {
          latestMap.set(obs.country_iso3, obs);
        }
      }
    }

    const currentYear = new Date().getFullYear();
    const threshold = indicatorDef?.staleThresholdYears || 2;

    const allResults = Array.from(latestMap.values()).map((item) => {
      const dbMeta = aggregateMap.get(item.country_iso3);
      const isAggregate = dbMeta ? dbMeta.is_aggregate : KNOWN_AGGREGATE_ISO3_CODES.has(item.country_iso3);
      const entity_type = dbMeta ? dbMeta.entity_type : (isAggregate ? 'aggregate' : 'individual_country');

      return {
        ...item,
        indicator_code: indicator,
        is_stale: currentYear - item.period > threshold,
        is_aggregate: isAggregate,
        entity_type: entity_type,
        aggregate_type: dbMeta?.aggregate_type || null,
      };
    });

    // Filter by entityType
    let filteredResults = allResults;
    if (entityType === 'country') {
      filteredResults = allResults.filter((r) => !r.is_aggregate);
    } else if (entityType === 'aggregate') {
      filteredResults = allResults.filter((r) => r.is_aggregate);
    }

    return NextResponse.json({
      indicator: indicatorDef || { code: indicator },
      entity_type: entityType,
      latest: filteredResults,
      total_countries_with_data: filteredResults.length,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Internal Server Error';
    console.warn('Catch warning in /api/observations/latest:', msg);
    return NextResponse.json({
      indicator: { code: '' },
      latest: [],
      total_countries_with_data: 0,
    });
  }
}
