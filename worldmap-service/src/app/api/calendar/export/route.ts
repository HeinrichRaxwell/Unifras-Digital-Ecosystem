import { NextRequest, NextResponse } from 'next/server';
import { VERIFIED_INSTITUTIONAL_EVENTS } from '@/lib/calendar-sources/official-source-adapter';
import { formatEventTimezone } from '@/lib/calendar-sources/timezone-utils';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const country = searchParams.get('country');
    const category = searchParams.get('category');
    const impact = searchParams.get('impact');

    let events = [...VERIFIED_INSTITUTIONAL_EVENTS];

    if (country) events = events.filter((e) => e.country_iso3 === country.toUpperCase() || e.country_iso3 === null);
    if (category && category !== 'all') events = events.filter((e) => e.event_category === category);
    if (impact && impact !== 'all') events = events.filter((e) => e.impact_level.toLowerCase() === impact.toLowerCase());

    const csvHeaders = [
      'Event Title',
      'Country',
      'ISO3',
      'Scheduled Date UTC',
      'Scheduled Time Local',
      'Timezone',
      'Category',
      'Impact',
      'Status',
      'Actual',
      'Forecast',
      'Previous',
      'Unit',
      'Classification',
      'Source',
      'Source URL',
      'Fetched At',
    ].join(',');

    const csvRows = events.map((e) => {
      const tz = formatEventTimezone(e.scheduled_at, 'local');
      return [
        `"${e.event_title.replace(/"/g, '""')}"`,
        `"${e.entity_name}"`,
        `"${e.country_iso3 || 'GLOBAL'}"`,
        `"${e.scheduled_at}"`,
        `"${tz.formattedDate} ${tz.formattedTime}"`,
        `"${tz.timezoneAbbr}"`,
        `"${e.event_category}"`,
        `"${e.impact_level}"`,
        `"${e.event_status}"`,
        `"${e.actual_value || 'Pending'}"`,
        `"${e.forecast_value || ''}"`,
        `"${e.previous_value || ''}"`,
        `"${e.unit || ''}"`,
        `"${e.data_classification}"`,
        `"${e.source_name}"`,
        `"${e.source_url}"`,
        `"${e.fetched_at}"`,
      ].join(',');
    });

    const csvContent = [csvHeaders, ...csvRows].join('\n');

    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="economic_calendar_${country || 'global'}_${new Date().toISOString().split('T')[0]}.csv"`,
      },
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
