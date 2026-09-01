import { Header } from '@/components/header';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabaseClient } from '@/lib/supabase/client';
import { VERIFIED_INSTITUTIONAL_EVENTS } from '@/lib/calendar-sources/official-source-adapter';
import { formatEventTimezone } from '@/lib/calendar-sources/timezone-utils';
import { ForecastBadge } from '@/components/data-trust-layer';
import { ArrowLeft, ExternalLink, ShieldCheck, Clock, Building2 } from 'lucide-react';
import { CalendarEventRecord } from '@/lib/data-sources/calendar';

interface EventDetailPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata(props: EventDetailPageProps) {
  const { id } = await props.params;
  return {
    title: `Economic Event ${id} | World Economy Map`,
    description: 'Official institutional economic release details, schedule, forecast, and source metadata.',
  };
}

export default async function EventDetailPage(props: EventDetailPageProps) {
  const { id } = await props.params;

  let eventData: CalendarEventRecord | null = null;

  try {
    const { data: dbEvent } = await supabaseClient
      .from('economic_calendar_events')
      .select('*')
      .eq('id', id)
      .single();

    if (dbEvent) {
      eventData = dbEvent as CalendarEventRecord;
    }
  } catch {
    // Fallback
  }

  if (!eventData) {
    const matched = VERIFIED_INSTITUTIONAL_EVENTS.find(
      (e) => e.indicator_code === id || e.event_title.toLowerCase().replace(/\s+/g, '-').includes(id.toLowerCase())
    );
    if (matched) {
      eventData = {
        id,
        country_iso3: matched.country_iso3,
        entity_name: matched.entity_name,
        event_title: matched.event_title,
        event_description: matched.event_description,
        event_category: matched.event_category,
        scheduled_at: matched.scheduled_at,
        scheduled_date: matched.scheduled_date,
        source_timezone: matched.source_timezone,
        impact_level: matched.impact_level,
        actual_value: matched.actual_value ?? null,
        forecast_value: matched.forecast_value ?? null,
        previous_value: matched.previous_value ?? null,
        unit: matched.unit,
        period_label: matched.period_label,
        source_name: matched.source_name,
        source_url: matched.source_url,
        source_type: matched.source_type,
        is_official: matched.is_official,
        is_verified: matched.is_verified,
        is_forecast: matched.is_forecast,
        notes: matched.notes,
        fetched_at: matched.fetched_at,
      };
    }
  }

  if (!eventData) {
    notFound();
  }

  const tzInfo = formatEventTimezone(eventData.scheduled_at || new Date().toISOString(), 'Asia/Jakarta');

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      <Header />

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-6">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-slate-400">
          <Link href="/calendar" className="hover:text-cyan-400 flex items-center gap-1">
            <ArrowLeft className="h-3.5 w-3.5" /> Economic Calendar
          </Link>
          <span>/</span>
          <span>Events</span>
          <span>/</span>
          <span className="font-semibold text-slate-200">{eventData.event_title}</span>
        </nav>

        {/* Event Main Header Card */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-6 backdrop-blur-md space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                {eventData.country_iso3 ? (
                  <Link href={`/countries/${eventData.country_iso3}`} className="font-semibold text-cyan-400 hover:underline">
                    {eventData.entity_name} ({eventData.country_iso3})
                  </Link>
                ) : (
                  <span>{eventData.entity_name}</span>
                )}
                <span>•</span>
                <span className="font-mono text-purple-400">{eventData.event_category}</span>
              </div>
              <h1 className="text-2xl font-extrabold text-slate-100">{eventData.event_title}</h1>
            </div>

            <div className="flex items-center gap-2">
              {eventData.is_official && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-950 border border-emerald-800 px-3 py-1 text-xs font-semibold text-emerald-300">
                  <ShieldCheck className="h-3.5 w-3.5" /> Official Release
                </span>
              )}
              {eventData.is_forecast && <ForecastBadge status="forecast" />}
            </div>
          </div>

          {/* Description */}
          {eventData.event_description && (
            <p className="text-xs text-slate-300 leading-relaxed font-sans">{eventData.event_description}</p>
          )}

          {/* Core Values Grid */}
          <div className="grid grid-cols-3 gap-3 pt-2 text-xs font-mono">
            <div className="rounded-lg bg-slate-950 p-3 border border-slate-800 space-y-1">
              <div className="text-slate-400 text-[10px] uppercase">Actual Value</div>
              <div className="text-xl font-bold text-emerald-400">{eventData.actual_value || 'Pending'}</div>
            </div>
            <div className="rounded-lg bg-slate-950 p-3 border border-slate-800 space-y-1">
              <div className="text-slate-400 text-[10px] uppercase">Forecast Estimate</div>
              <div className="text-xl font-bold text-cyan-400">{eventData.forecast_value || '—'}</div>
            </div>
            <div className="rounded-lg bg-slate-950 p-3 border border-slate-800 space-y-1">
              <div className="text-slate-400 text-[10px] uppercase">Previous Value</div>
              <div className="text-xl font-bold text-slate-300">{eventData.previous_value || '—'}</div>
            </div>
          </div>
        </div>

        {/* Event Schedule & Source Metadata Grid */}
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-3 backdrop-blur-md text-xs text-slate-300">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <Clock className="h-4 w-4 text-cyan-400" /> Schedule & Timezone Information
            </h3>
            <ul className="space-y-2 list-disc list-inside">
              <li><strong>Scheduled UTC Timestamp</strong>: {eventData.scheduled_at || eventData.scheduled_date}</li>
              <li><strong>Target Local Time</strong>: {tzInfo.formattedDate} {tzInfo.formattedTime} ({tzInfo.timezoneAbbr})</li>
              <li><strong>Reporting Period</strong>: {eventData.period_label || 'Latest'}</li>
              <li><strong>Impact Classification</strong>: <span className="uppercase text-rose-400 font-bold">{eventData.impact_level}</span></li>
            </ul>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-3 backdrop-blur-md text-xs text-slate-300">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <Building2 className="h-4 w-4 text-purple-400" /> Source & License Attribution
            </h3>
            <ul className="space-y-2 list-disc list-inside">
              <li><strong>Publisher Institution</strong>: {eventData.source_name}</li>
              <li>
                <strong>Official API Link</strong>:{' '}
                <a href={eventData.source_url} target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:underline inline-flex items-center gap-1">
                  {eventData.source_url} <ExternalLink className="h-3 w-3 opacity-60" />
                </a>
              </li>
              <li><strong>Ingestion Timestamp</strong>: {eventData.fetched_at || 'Verified'}</li>
              <li><strong>Verification Status</strong>: {eventData.is_verified ? 'Verified Institutional Source' : 'Unverified'}</li>
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
}
