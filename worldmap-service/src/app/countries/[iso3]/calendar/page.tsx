import { Header } from '@/components/header';
import Link from 'next/link';
import { supabaseClient } from '@/lib/supabase/client';
import { fetchCalendarEvents } from '@/lib/data-sources/calendar';
import { EconomicCalendar } from '@/components/economic-calendar';
import { ArrowLeft, Calendar as CalendarIcon, Download } from 'lucide-react';

interface CountryCalendarPageProps {
  params: Promise<{ iso3: string }>;
}

export async function generateMetadata(props: CountryCalendarPageProps) {
  const { iso3: rawIso3 } = await props.params;
  const iso3 = rawIso3.toUpperCase();
  const { data: country } = await supabaseClient.from('countries').select('name').eq('iso3', iso3).single();
  const name = country?.name || iso3;
  return {
    title: `${name} (${iso3}) Official Economic Calendar | World Economy Map`,
    description: `Official statistical release schedule, GDP releases, and central bank announcements for ${name}.`,
  };
}

export default async function CountryCalendarPage(props: CountryCalendarPageProps) {
  const { iso3: rawIso3 } = await props.params;
  const iso3 = rawIso3.toUpperCase();

  const { data: dbCountry } = await supabaseClient.from('countries').select('*').eq('iso3', iso3).single();
  const countryName = dbCountry?.name || iso3;

  const events = await fetchCalendarEvents({ countryIso3: iso3, range: 'next30' });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      <Header />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
        {/* Breadcrumbs */}
        <nav className="flex items-center justify-between text-xs text-slate-400 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2">
            <Link href={`/countries/${iso3}`} className="hover:text-cyan-400 flex items-center gap-1">
              <ArrowLeft className="h-3.5 w-3.5" /> Back to {countryName} Profile
            </Link>
            <span>/</span>
            <span className="font-semibold text-slate-200">Economic Release Calendar</span>
          </div>

          <a
            href={`/api/calendar/export?country=${iso3}`}
            download
            className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-950/40 px-3 py-1.5 text-xs font-medium text-cyan-300 hover:bg-cyan-900/60 transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </a>
        </nav>

        {/* Page Header */}
        <div className="space-y-1">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-100 flex items-center gap-3">
            <CalendarIcon className="h-7 w-7 text-cyan-400" />
            {countryName} Official Economic Release Calendar
            <span className="text-sm font-mono font-semibold text-cyan-400 bg-cyan-950/60 border border-cyan-800/60 rounded px-2.5 py-0.5">
              {iso3}
            </span>
          </h1>
          <p className="text-xs text-slate-400">
            Verified institutional release schedules, national statistics reports, and policy decision calendar for {countryName}.
          </p>
        </div>

        {/* Economic Calendar Component pre-filtered to this country */}
        <EconomicCalendar initialEvents={events} countryIso3={iso3} />
      </main>
    </div>
  );
}
