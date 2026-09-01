import { Suspense } from 'react';
import { Header } from '@/components/header';
import Link from 'next/link';
import { fetchCalendarEvents } from '@/lib/data-sources/calendar';
import { EconomicCalendar } from '@/components/economic-calendar';

export const metadata = {
  title: 'Global Economic Release Calendar | World Economy Map',
  description: 'Official release calendar for GDP, Inflation CPI, Central Bank Interest Rate decisions, and IMF WEO publication dates.',
};

export default async function CalendarPage() {
  const events = await fetchCalendarEvents({ range: 'today' });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      <Header />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
        <Suspense fallback={<div className="p-8 text-center text-xs text-slate-400">Loading economic release calendar...</div>}>
          <EconomicCalendar initialEvents={events} />
        </Suspense>

        <div className="pt-4 border-t border-slate-800 flex justify-between text-xs text-slate-400">
          <Link href="/data-sources" className="text-cyan-400 hover:underline">
            ← Official Data Sources
          </Link>
          <Link href="/pricing" className="text-cyan-400 hover:underline">
            View Commercial API & Pro Tier Options →
          </Link>
        </div>
      </main>
    </div>
  );
}
