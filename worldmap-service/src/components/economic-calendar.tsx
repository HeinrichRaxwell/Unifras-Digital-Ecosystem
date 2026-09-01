'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { CalendarEventRecord } from '@/lib/data-sources/calendar';
import { formatEventTimezone, SupportedTimezone } from '@/lib/calendar-sources/timezone-utils';
import { calculateDateRange, QuickRangeOption } from '@/lib/calendar-sources/date-range-utils';
import {
  Search,
  Calendar as CalendarIcon,
  ExternalLink,
  ShieldCheck,
  Globe2,
  Table as TableIcon,
  Columns,
  Download,
  AlertCircle,
} from 'lucide-react';

interface EconomicCalendarProps {
  initialEvents: CalendarEventRecord[];
  countryIso3?: string;
}

export function EconomicCalendar({ initialEvents, countryIso3 }: EconomicCalendarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // URL state synchronization
  const queryRange = (searchParams.get('range') as QuickRangeOption) || 'today';
  const queryCategory = searchParams.get('category') || 'all';
  const queryImpact = searchParams.get('impact') || 'all';
  const queryTimezone = (searchParams.get('timezone') as SupportedTimezone) || 'Asia/Jakarta';
  const queryOfficialOnly = searchParams.get('officialOnly') === 'true';

  const [activeRange, setActiveRange] = useState<QuickRangeOption>(queryRange);
  const [customFrom, setCustomFrom] = useState<string>(searchParams.get('from') || '');
  const [customTo, setCustomTo] = useState<string>(searchParams.get('to') || '');
  const [selectedCategory, setSelectedCategory] = useState<string>(queryCategory);
  const [selectedImpact, setSelectedImpact] = useState<string>(queryImpact);
  const [targetTimezone, setTargetTimezone] = useState<SupportedTimezone>(queryTimezone);
  const [officialOnly, setOfficialOnly] = useState<boolean>(queryOfficialOnly);
  const [searchTerm, setSearchTerm] = useState<string>(searchParams.get('search') || '');
  const [viewStyle, setViewStyle] = useState<'table' | 'cards' | 'timeline'>('table');

  const categories = [
    'GDP',
    'Inflation',
    'Employment',
    'Central Bank',
    'Interest Rate',
    'Trade',
    'Fiscal',
    'Manufacturing',
    'IMF/World Bank',
  ];

  // Calculate active date bounds
  const bounds = useMemo(() => {
    return calculateDateRange(activeRange, customFrom, customTo, targetTimezone);
  }, [activeRange, customFrom, customTo, targetTimezone]);

  // Sync state changes with URL query parameters
  const updateUrlParams = (newParams: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(newParams).forEach(([key, val]) => {
      if (val === null || val === 'all' || val === '' || (key === 'range' && val === 'today')) {
        params.delete(key);
      } else {
        params.set(key, val);
      }
    });
    const queryString = params.toString();
    const newPath = queryString ? `?${queryString}` : window.location.pathname;
    router.replace(newPath, { scroll: false });
  };

  const handleRangeChange = (range: QuickRangeOption) => {
    setActiveRange(range);
    updateUrlParams({ range, from: null, to: null });
  };

  // Filter events locally
  const filteredEvents = useMemo(() => {
    return initialEvents.filter((evt) => {
      // Date range filter
      if (evt.scheduled_date < bounds.from || evt.scheduled_date > bounds.to) {
        return false;
      }
      // Country filter
      if (countryIso3 && evt.country_iso3 !== countryIso3 && evt.country_iso3 !== null) {
        return false;
      }
      // Official filter
      if (officialOnly && !evt.is_official) {
        return false;
      }
      // Category filter
      if (selectedCategory !== 'all' && evt.event_category !== selectedCategory) {
        return false;
      }
      // Impact filter
      if (selectedImpact !== 'all' && evt.impact_level.toLowerCase() !== selectedImpact.toLowerCase()) {
        return false;
      }
      // Search filter
      if (searchTerm.trim() !== '') {
        const term = searchTerm.toLowerCase().trim();
        const titleMatch = evt.event_title.toLowerCase().includes(term);
        const entityMatch = evt.entity_name.toLowerCase().includes(term);
        const isoMatch = evt.country_iso3 ? evt.country_iso3.toLowerCase().includes(term) : false;
        return titleMatch || entityMatch || isoMatch;
      }
      return true;
    });
  }, [initialEvents, bounds, countryIso3, officialOnly, selectedCategory, selectedImpact, searchTerm]);

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 backdrop-blur-md space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <CalendarIcon className="h-5 w-5 text-cyan-400" />
            Institutional Release & Economic Calendar
            <span className="text-xs font-normal text-slate-400 font-mono">
              ({filteredEvents.length} events • {bounds.label})
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Official publication schedules, central bank policy announcements, and verified economic releases.
          </p>
        </div>

        {/* Timezone & Export Controls */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-slate-300">
            <Globe2 className="h-3.5 w-3.5 text-cyan-400" />
            <span>TZ:</span>
            <select
              value={targetTimezone}
              onChange={(e) => {
                const tz = e.target.value as SupportedTimezone;
                setTargetTimezone(tz);
                updateUrlParams({ timezone: tz });
              }}
              className="bg-transparent text-slate-200 font-semibold focus:outline-none"
            >
              <option value="Asia/Jakarta" className="bg-slate-950">WIB (UTC+7)</option>
              <option value="America/New_York" className="bg-slate-950">EDT (UTC-4)</option>
              <option value="Europe/London" className="bg-slate-950">BST (UTC+1)</option>
              <option value="Asia/Tokyo" className="bg-slate-950">JST (UTC+9)</option>
              <option value="UTC" className="bg-slate-950">UTC</option>
            </select>
          </div>

          <a
            href={`/api/calendar/export?range=${activeRange}`}
            download
            className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-950/40 px-3 py-1.5 font-medium text-cyan-300 hover:bg-cyan-900/60 transition-colors"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </a>
        </div>
      </div>

      {/* Quick Range Selector Bar */}
      <div className="space-y-2">
        <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider font-mono">
          Quick Date Selector (Default: Today)
        </div>
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          {(
            [
              { id: 'today', label: 'Today' },
              { id: 'yesterday', label: 'Yesterday' },
              { id: 'tomorrow', label: 'Tomorrow' },
              { id: 'next3', label: 'Next 3 Days' },
              { id: 'next7', label: 'Next 7 Days' },
              { id: 'next30', label: 'Next 30 Days' },
              { id: 'previous3', label: 'Previous 3 Days' },
              { id: 'previous7', label: 'Previous 7 Days' },
              { id: 'custom', label: 'Custom Range' },
            ] as const
          ).map((btn) => (
            <button
              key={btn.id}
              onClick={() => handleRangeChange(btn.id)}
              className={`rounded-lg px-3 py-1.5 font-medium transition-colors border ${
                activeRange === btn.id
                  ? 'bg-cyan-600 border-cyan-500 text-white font-bold shadow'
                  : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700 hover:text-slate-200'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>

        {/* Custom Range Inputs */}
        {activeRange === 'custom' && (
          <div className="pt-2 flex flex-wrap items-center gap-3 text-xs bg-slate-950 p-3 rounded-lg border border-slate-800">
            <div className="flex items-center gap-2">
              <span className="text-slate-400">From:</span>
              <input
                type="date"
                value={customFrom}
                onChange={(e) => {
                  setCustomFrom(e.target.value);
                  updateUrlParams({ range: 'custom', from: e.target.value, to: customTo });
                }}
                className="rounded border border-slate-800 bg-slate-900 px-2 py-1 text-slate-200 focus:border-cyan-500 focus:outline-none"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-slate-400">To:</span>
              <input
                type="date"
                value={customTo}
                onChange={(e) => {
                  setCustomTo(e.target.value);
                  updateUrlParams({ range: 'custom', from: customFrom, to: e.target.value });
                }}
                className="rounded border border-slate-800 bg-slate-900 px-2 py-1 text-slate-200 focus:border-cyan-500 focus:outline-none"
              />
            </div>
          </div>
        )}
      </div>

      {/* Control Filter Bar */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              updateUrlParams({ search: e.target.value });
            }}
            placeholder="Search event title or country..."
            className="w-full rounded-lg border border-slate-800 bg-slate-950 pl-9 pr-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
          />
        </div>

        {/* Category Select */}
        <div>
          <select
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value);
              updateUrlParams({ category: e.target.value });
            }}
            className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Impact Select */}
        <div>
          <select
            value={selectedImpact}
            onChange={(e) => {
              setSelectedImpact(e.target.value);
              updateUrlParams({ impact: e.target.value });
            }}
            className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
          >
            <option value="all">All Impact Levels</option>
            <option value="high">High Impact Only</option>
            <option value="medium">Medium Impact Only</option>
            <option value="low">Low Impact Only</option>
          </select>
        </div>

        {/* View Switcher & Official Toggle */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              const next = !officialOnly;
              setOfficialOnly(next);
              updateUrlParams({ officialOnly: next ? 'true' : null });
            }}
            className={`flex-1 rounded-lg px-3 py-2 text-xs font-semibold border transition-colors flex items-center justify-center gap-1.5 ${
              officialOnly
                ? 'bg-emerald-950 border-emerald-800 text-emerald-300'
                : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" /> Official Only
          </button>

          <div className="flex items-center rounded-lg border border-slate-800 bg-slate-950 p-1">
            <button
              onClick={() => setViewStyle('table')}
              className={`p-1.5 rounded ${viewStyle === 'table' ? 'bg-slate-800 text-cyan-400' : 'text-slate-500'}`}
              title="Table View"
            >
              <TableIcon className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setViewStyle('cards')}
              className={`p-1.5 rounded ${viewStyle === 'cards' ? 'bg-slate-800 text-cyan-400' : 'text-slate-500'}`}
              title="Cards View"
            >
              <Columns className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Events Table or Empty State */}
      {filteredEvents.length > 0 ? (
        viewStyle === 'table' ? (
          <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/60 shadow-xl">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="border-b border-slate-800 bg-slate-950 text-slate-400 uppercase tracking-wider font-semibold text-[11px]">
                <tr>
                  <th className="px-4 py-3">Scheduled Date & Time</th>
                  <th className="px-4 py-3">Country / Entity</th>
                  <th className="px-4 py-3">Event Title</th>
                  <th className="px-4 py-3 text-right">Actual</th>
                  <th className="px-4 py-3 text-right">Forecast</th>
                  <th className="px-4 py-3 text-right">Previous</th>
                  <th className="px-4 py-3 text-center">Impact</th>
                  <th className="px-4 py-3">Source Link</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50 font-mono text-[11px]">
                {filteredEvents.map((evt) => {
                  const tz = formatEventTimezone(evt.scheduled_at || evt.scheduled_date, targetTimezone);
                  return (
                    <tr key={evt.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="px-4 py-3 text-slate-200">
                        <div className="font-semibold text-cyan-400">{tz.formattedDate}</div>
                        <div className="text-[10px] text-slate-500">{tz.formattedTime} ({tz.timezoneAbbr})</div>
                      </td>
                      <td className="px-4 py-3 font-sans font-semibold text-slate-200">
                        {evt.country_iso3 ? (
                          <Link href={`/countries/${evt.country_iso3}`} className="hover:text-cyan-400">
                            {evt.entity_name} ({evt.country_iso3})
                          </Link>
                        ) : (
                          <span>{evt.entity_name}</span>
                        )}
                      </td>
                      <td className="px-4 py-3 font-sans">
                        <Link href={`/calendar/events/${evt.id}`} className="font-semibold text-slate-100 hover:text-cyan-300 block">
                          {evt.event_title}
                        </Link>
                        <div className="text-[10px] text-slate-500">{evt.event_category}</div>
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-emerald-400">
                        {evt.actual_value || 'Pending'}
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-cyan-400">
                        {evt.forecast_value || '—'}
                      </td>
                      <td className="px-4 py-3 text-right text-slate-400">
                        {evt.previous_value || '—'}
                      </td>
                      <td className="px-4 py-3 text-center font-sans">
                        <span
                          className={`inline-block rounded px-2 py-0.5 text-[10px] font-semibold uppercase ${
                            evt.impact_level?.toLowerCase() === 'high'
                              ? 'bg-rose-950 text-rose-300 border border-rose-800/50'
                              : evt.impact_level?.toLowerCase() === 'medium'
                              ? 'bg-amber-950 text-amber-300 border border-amber-800/50'
                              : 'bg-slate-800 text-slate-400 border border-slate-700'
                          }`}
                        >
                          {evt.impact_level}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-sans">
                        <a
                          href={evt.source_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-cyan-300"
                        >
                          <span>{evt.source_name}</span>
                          <ExternalLink className="h-3 w-3 opacity-60" />
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredEvents.map((evt) => {
              const tz = formatEventTimezone(evt.scheduled_at || evt.scheduled_date, targetTimezone);
              return (
                <div key={evt.id} className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-3 flex flex-col justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-cyan-400 font-mono">{tz.formattedDate} {tz.formattedTime} ({tz.timezoneAbbr})</span>
                      <span className="uppercase text-[10px] text-slate-400 font-mono">{evt.impact_level} Impact</span>
                    </div>
                    <h3 className="font-bold text-slate-100 text-sm">
                      <Link href={`/calendar/events/${evt.id}`} className="hover:text-cyan-300">
                        {evt.event_title}
                      </Link>
                    </h3>
                    <div className="text-xs text-slate-400">{evt.entity_name} • {evt.event_category}</div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono pt-2 border-t border-slate-800/60">
                    <div>
                      <div className="text-[10px] text-slate-500">Actual</div>
                      <div className="font-bold text-emerald-400">{evt.actual_value || 'Pending'}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500">Forecast</div>
                      <div className="font-bold text-cyan-400">{evt.forecast_value || '—'}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500">Previous</div>
                      <div className="text-slate-400">{evt.previous_value || '—'}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
        /* Honest Empty State */
        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-800 bg-slate-950/60 p-8 text-center space-y-3">
          <AlertCircle className="h-8 w-8 text-slate-500" />
          <h3 className="text-sm font-bold text-slate-200">No Verified Events for Selected Date Filter ({bounds.label})</h3>
          <p className="text-xs text-slate-400 max-w-md">
            Verified release schedules for {bounds.label} are limited by official institutional publishing calendars. Try switching the quick range selector to <strong>Next 7 Days</strong> or <strong>Next 30 Days</strong>.
          </p>
          <div className="pt-2">
            <button
              onClick={() => handleRangeChange('next7')}
              className="rounded-lg bg-cyan-600 px-4 py-2 text-xs font-bold text-white hover:bg-cyan-500"
            >
              Switch to Next 7 Days
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
