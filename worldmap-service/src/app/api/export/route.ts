import { NextResponse } from 'next/server';
import { supabaseClient } from '@/lib/supabase/client';
import { getIndicatorByCode } from '@/lib/indicators/catalog';
import { generateCSV } from '@/lib/export';
import { KNOWN_AGGREGATE_ISO3_CODES } from '@/lib/data-sources/world-bank-classifier';

interface ObsRecord {
  country_iso3: string;
  indicator_code: string;
  period: number;
  value: number | null;
  unit: string;
  source: string;
  source_url: string;
  status: string;
  fetched_at: string;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const indicator = searchParams.get('indicator') || 'NY.GDP.MKTP.CD';
    const type = searchParams.get('type') || 'ranking';
    const entityType = searchParams.get('entityType') || 'country';

    const indicatorDef = getIndicatorByCode(indicator);
    const indicatorName = indicatorDef ? indicatorDef.name : indicator;

    if (type === 'ranking') {
      const { data: dbCountries } = await supabaseClient.from('countries').select('iso2, iso3, name, region, income_level, is_aggregate, entity_type, aggregate_type');
      const countryMetaMap = new Map((dbCountries || []).map((c) => [c.iso3, c]));

      const { data: obsData } = await supabaseClient
        .from('economic_observations')
        .select('*')
        .eq('indicator_code', indicator)
        .not('value', 'is', null)
        .order('period', { ascending: false });

      const obsList: ObsRecord[] = (obsData || []) as ObsRecord[];
      const latestMap = new Map<string, ObsRecord>();

      for (const item of obsList) {
        if (!latestMap.has(item.country_iso3)) {
          latestMap.set(item.country_iso3, item);
        }
      }

      const headers = [
        'Entity Name',
        'ISO-2',
        'ISO-3',
        'Entity Type',
        'Aggregate Type',
        'Region',
        'Income Level',
        'Indicator Code',
        'Indicator Name',
        'Value',
        'Unit',
        'Period',
        'Status',
        'Source Name',
        'Source URL',
        'Fetched Timestamp',
      ];

      const rows: Array<Array<string | number | null>> = [];

      for (const item of latestMap.values()) {
        const meta = countryMetaMap.get(item.country_iso3);
        const isAgg = meta?.is_aggregate ?? KNOWN_AGGREGATE_ISO3_CODES.has(item.country_iso3);
        const entity_type = meta?.entity_type || (isAgg ? 'aggregate' : 'individual_country');

        if (entityType === 'country' && isAgg) continue;
        if (entityType === 'aggregate' && !isAgg) continue;

        rows.push([
          meta?.name || item.country_iso3,
          meta?.iso2 || item.country_iso3.slice(0, 2),
          item.country_iso3,
          entity_type,
          meta?.aggregate_type || (isAgg ? 'other' : ''),
          meta?.region || 'Unspecified',
          meta?.income_level || 'N/A',
          item.indicator_code,
          indicatorName,
          item.value,
          item.unit,
          item.period,
          item.status,
          item.source,
          item.source_url,
          item.fetched_at,
        ]);
      }

      const csvContent = generateCSV(headers, rows);
      const filename = `world_economy_${indicator.toLowerCase()}_${entityType}_${new Date().toISOString().slice(0, 10)}.csv`;

      return new NextResponse(csvContent, {
        status: 200,
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="${filename}"`,
        },
      });
    }

    return NextResponse.json({ error: 'Unsupported export type' }, { status: 400 });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Export failed';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
