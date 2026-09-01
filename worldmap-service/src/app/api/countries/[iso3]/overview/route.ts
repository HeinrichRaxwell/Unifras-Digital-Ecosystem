import { NextResponse } from 'next/server';
import { supabaseClient } from '@/lib/supabase/client';
import { INITIAL_INDICATORS } from '@/lib/indicators/catalog';
import { KNOWN_AGGREGATE_ISO3_CODES } from '@/lib/data-sources/world-bank-classifier';

interface RouteParams {
  params: Promise<{ iso3: string }>;
}

interface LatestObsItem {
  code: string;
  name: string;
  value: number | null;
  unit: string;
  period: number;
  status: string;
  source: string;
  sourceUrl: string;
  fetchedAt: string;
  isStale: boolean;
}

interface HistoricalObsItem {
  period: number;
  value: number | null;
  unit: string;
  status: string;
  source: string;
  sourceUrl: string;
  fetchedAt: string;
  isStale: boolean;
}

export async function GET(request: Request, context: RouteParams) {
  try {
    const { iso3: rawIso3 } = await context.params;
    if (!rawIso3 || rawIso3.length !== 3) {
      return NextResponse.json({ error: 'Invalid ISO-3 country code' }, { status: 400 });
    }

    const iso3 = rawIso3.toUpperCase();

    // Query country metadata from DB
    const { data: dbCountry } = await supabaseClient
      .from('countries')
      .select('*')
      .eq('iso3', iso3)
      .single();

    const isKnownAgg = KNOWN_AGGREGATE_ISO3_CODES.has(iso3);

    // If country record missing and not in standard registry, return 404
    if (!dbCountry && !isKnownAgg) {
      return NextResponse.json({ error: `Country or entity '${iso3}' not found` }, { status: 404 });
    }

    const isAggregate = dbCountry?.is_aggregate ?? isKnownAgg;
    const entityType = dbCountry?.entity_type || (isAggregate ? 'aggregate' : 'individual_country');

    const countryMeta = {
      iso2: dbCountry?.iso2 || iso3.slice(0, 2),
      iso3,
      name: dbCountry?.name || iso3,
      region: dbCountry?.region || null,
      incomeLevel: dbCountry?.income_level || null,
      lendingType: dbCountry?.source_lending_type_code || null,
      entityType,
      isAggregate,
      aggregateType: dbCountry?.aggregate_type || (isAggregate ? 'other' : null),
    };

    // Single server-side batch query for all historical observations of this ISO-3
    const { data: rawObs } = await supabaseClient
      .from('economic_observations')
      .select('indicator_code, period, value, unit, source, source_url, status, fetched_at')
      .eq('country_iso3', iso3)
      .not('value', 'is', null)
      .order('period', { ascending: true });

    const obsList = rawObs || [];
    const currentYear = new Date().getFullYear();

    const latest: Record<string, LatestObsItem | null> = {};
    const historical: Record<string, HistoricalObsItem[]> = {};
    let totalAvailable = 0;
    let maxPeriod = 0;

    // Group observations by indicator code
    for (const ind of INITIAL_INDICATORS) {
      const indObs = obsList.filter((o) => o.indicator_code === ind.code);
      if (indObs.length > 0) {
        totalAvailable++;
        const threshold = ind.staleThresholdYears || 2;

        const historyItems: HistoricalObsItem[] = indObs.map((o) => ({
          period: o.period,
          value: o.value,
          unit: o.unit,
          status: o.status,
          source: o.source,
          sourceUrl: o.source_url,
          fetchedAt: o.fetched_at,
          isStale: currentYear - o.period > threshold,
        }));

        historical[ind.code] = historyItems;

        // Latest item is the last one in ascending order
        const lastItem = historyItems[historyItems.length - 1];
        if (lastItem.period > maxPeriod) {
          maxPeriod = lastItem.period;
        }

        latest[ind.code] = {
          code: ind.code,
          name: ind.name,
          value: lastItem.value,
          unit: lastItem.unit,
          period: lastItem.period,
          status: lastItem.status,
          source: lastItem.source,
          sourceUrl: lastItem.sourceUrl,
          fetchedAt: lastItem.fetchedAt,
          isStale: lastItem.isStale,
        };
      } else {
        latest[ind.code] = null;
        historical[ind.code] = [];
      }
    }

    return NextResponse.json({
      country: countryMeta,
      latest,
      historical,
      coverage: {
        totalIndicators: INITIAL_INDICATORS.length,
        availableIndicators: totalAvailable,
        missingIndicators: INITIAL_INDICATORS.length - totalAvailable,
        latestPeriod: maxPeriod || null,
      },
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Internal Server Error';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
