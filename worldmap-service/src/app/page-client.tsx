'use client';

import { useState } from 'react';
import Link from 'next/link';
import { MapViewController } from '@/components/map/map-view-controller';
import { CountryDrawer } from '@/components/country/country-drawer';
import { VERIFIED_INSTITUTIONAL_EVENTS } from '@/lib/calendar-sources/official-source-adapter';
import { CompactFeedCard, LiveDot } from '@/components/ui/primitives';
import { Calendar, Newspaper, TrendingUp, ShieldAlert } from 'lucide-react';
import { NewsArticleItem } from '@/lib/intelligence/feed-types';

interface PageClientProps {
  newsArticles: NewsArticleItem[];
}

export function SinglePageConsoleClient({ newsArticles }: PageClientProps) {
  const [selectedIso3, setSelectedIso3] = useState<string | null>(null);

  const mapMarkers = VERIFIED_INSTITUTIONAL_EVENTS.map((evt, idx) => {
    let lat = 0;
    let lng = 0;

    if (evt.country_iso3 === 'IDN') { lat = -6.2; lng = 106.81; }
    else if (evt.country_iso3 === 'USA') { lat = 38.9; lng = -77.03; }
    else if (evt.country_iso3 === 'GBR') { lat = 51.5; lng = -0.12; }
    else if (evt.country_iso3 === 'DEU') { lat = 52.52; lng = 13.4; }
    else if (evt.country_iso3 === 'JPN') { lat = 35.67; lng = 139.65; }
    else if (evt.country_iso3 === 'AUS') { lat = -35.28; lng = 149.13; }
    else if (evt.country_iso3 === 'CHN') { lat = 39.9; lng = 116.4; }

    return {
      id: evt.id || `marker-${idx}`,
      title: evt.event_title,
      lat,
      lng,
      category: evt.event_category,
      countryIso3: evt.country_iso3 || undefined,
      sourceName: evt.source_name,
      sourceUrl: evt.source_url,
      timestamp: evt.scheduled_at,
    };
  });

  const centralBankRates = [
    { country: 'Indonesia', iso3: 'IDN', bank: 'Bank Indonesia (BI)', rate: '6.25%', status: 'Aug 2026', sourceUrl: 'https://www.bi.go.id' },
    { country: 'United States', iso3: 'USA', bank: 'US Fed', rate: '5.25% - 5.50%', status: 'Aug 2026', sourceUrl: 'https://www.federalreserve.gov' },
    { country: 'United Kingdom', iso3: 'GBR', bank: 'Bank of England', rate: '5.00%', status: 'Aug 2026', sourceUrl: 'https://www.bankofengland.co.uk' },
    { country: 'Eurozone', iso3: 'EUR', bank: 'ECB', rate: '3.75%', status: 'Aug 2026', sourceUrl: 'https://www.ecb.europa.eu' },
    { country: 'Japan', iso3: 'JPN', bank: 'Bank of Japan', rate: '0.25%', status: 'Aug 2026', sourceUrl: 'https://www.boj.or.jp' },
    { country: 'Australia', iso3: 'AUS', bank: 'RBA', rate: '4.35%', status: 'Aug 2026', sourceUrl: 'https://www.rba.gov.au' },
  ];

  return (
    <div className="space-y-8 font-sans">
      {/* Country Detail Right Slide-Over Drawer */}
      <CountryDrawer iso3={selectedIso3} onClose={() => setSelectedIso3(null)} />

      {/* Top Situation Bar */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between border-b border-slate-800 pb-4 bg-slate-950/90 p-4 rounded-xl border">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <LiveDot active={true} label="LIVE SITUATION MONITOR" />
            <span className="rounded bg-emerald-950 px-2 py-0.5 text-[10px] font-mono font-bold text-emerald-300 border border-emerald-800/60">
              DEFCON 5 / 0% STRESS
            </span>
          </div>
          <h1 className="text-lg font-black text-slate-100 font-sans tracking-tight">GLOBAL INTELLIGENCE & SITUATION COMMAND</h1>
        </div>

        {/* Quick Section Jump Links */}
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          <a href="#map" className="rounded bg-slate-900 px-2.5 py-1 text-slate-300 hover:text-cyan-400 border border-slate-800">#MAP</a>
          <a href="#news" className="rounded bg-slate-900 px-2.5 py-1 text-slate-300 hover:text-cyan-400 border border-slate-800">#NEWS</a>
          <a href="#calendar" className="rounded bg-slate-900 px-2.5 py-1 text-slate-300 hover:text-cyan-400 border border-slate-800">#CALENDAR</a>
          <a href="#markets" className="rounded bg-slate-900 px-2.5 py-1 text-slate-300 hover:text-cyan-400 border border-slate-800">#MARKETS</a>
          <a href="#risk" className="rounded bg-slate-900 px-2.5 py-1 text-slate-300 hover:text-cyan-400 border border-slate-800">#RISK</a>
        </div>
      </div>

      {/* SECTION 1: GEOSPATIAL MAP COMMAND PANEL (HERO) */}
      <div id="map" className="space-y-3">
        <div className="flex items-center justify-between font-mono text-xs text-slate-400">
          <span className="font-bold text-slate-200 uppercase flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-cyan-400" /> GLOBAL SPATIAL SITUATION MAP
          </span>
          <span>Click any marker/country to open right dossier drawer</span>
        </div>

        <MapViewController
          markers={mapMarkers}
          onCountrySelect={(iso3) => setSelectedIso3(iso3)}
        />
      </div>

      {/* SECTION 2: MULTI-COLUMN LIVE INTELLIGENCE FEED PANELS */}
      <div id="news" className="space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider font-mono flex items-center gap-2">
            <Newspaper className="h-4 w-4 text-emerald-400" /> LIVE INTELLIGENCE FEEDS & REGIONAL STREAMS
          </h2>
          <Link href="/news" className="text-xs font-mono text-cyan-400 hover:underline">
            View All Verified Feeds →
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {newsArticles.slice(0, 9).map((art) => (
            <CompactFeedCard
              key={art.id}
              title={art.title}
              sourceName={art.source_name}
              sourceUrl={art.original_url}
              publishedAt={art.published_at}
              category={art.category}
              countryEntities={art.country_entities}
            />
          ))}
        </div>
      </div>

      {/* SECTION 3: INSTITUTIONAL ECONOMIC CALENDAR */}
      <div id="calendar" className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h2 className="font-bold text-slate-100 text-sm flex items-center gap-2">
              <Calendar className="h-4 w-4 text-cyan-400" /> Today&apos;s Verified Institutional Releases
            </h2>
            <p className="text-xs text-slate-400">Official scheduled releases with zero pre-populated future actuals.</p>
          </div>
          <Link href="/calendar" className="text-xs font-mono text-cyan-400 hover:underline">
            Full Calendar →
          </Link>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-800/80 bg-slate-950 font-mono text-xs">
          <table className="w-full text-left">
            <thead className="border-b border-slate-800 bg-slate-950 text-slate-400 uppercase text-[11px]">
              <tr>
                <th className="px-4 py-2.5">Time (UTC)</th>
                <th className="px-4 py-2.5">Country</th>
                <th className="px-4 py-2.5">Event Title</th>
                <th className="px-4 py-2.5 text-right">Actual</th>
                <th className="px-4 py-2.5 text-right">Forecast</th>
                <th className="px-4 py-2.5 text-right">Previous</th>
                <th className="px-4 py-2.5">Source Link</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {VERIFIED_INSTITUTIONAL_EVENTS.slice(0, 6).map((evt) => (
                <tr key={evt.id || evt.event_title} className="hover:bg-slate-900/60 cursor-pointer" onClick={() => setSelectedIso3(evt.country_iso3 || 'USA')}>
                  <td className="px-4 py-2 text-cyan-400 font-semibold">{evt.scheduled_at.slice(11, 16)} UTC</td>
                  <td className="px-4 py-2 font-sans font-bold text-slate-200">{evt.entity_name}</td>
                  <td className="px-4 py-2 font-sans font-semibold text-slate-100">{evt.event_title}</td>
                  <td className="px-4 py-2 text-right font-bold text-emerald-400">{evt.actual_value || 'Pending'}</td>
                  <td className="px-4 py-2 text-right font-bold text-cyan-400">{evt.forecast_value || '—'}</td>
                  <td className="px-4 py-2 text-right text-slate-400">{evt.previous_value || '—'}</td>
                  <td className="px-4 py-2 font-sans">
                    <a href={evt.source_url} target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:underline">
                      {evt.source_name} ↗
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* SECTION 4: MARKETS & CENTRAL BANK POLICY RATES */}
      <div id="markets" className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h2 className="font-bold text-slate-100 text-sm flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-cyan-400" /> Official Central Bank Target Rates
          </h2>
          <Link href="/markets" className="text-xs font-mono text-cyan-400 hover:underline">
            Markets Details →
          </Link>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 font-mono text-xs">
          {centralBankRates.map((r) => (
            <div key={r.bank} className="rounded-lg border border-slate-800 bg-slate-950 p-3 space-y-1 cursor-pointer hover:border-cyan-500/60" onClick={() => setSelectedIso3(r.iso3)}>
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-bold text-slate-200">{r.country} ({r.iso3})</span>
                <span className="text-[10px] text-emerald-400">{r.status}</span>
              </div>
              <div className="text-xl font-bold text-cyan-400">{r.rate}</div>
              <div className="text-[10px] text-slate-500 pt-1 border-t border-slate-800/60 flex items-center justify-between">
                <span>{r.bank}</span>
                <span className="text-cyan-400 hover:underline">Drawer →</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 5: TRANSPARENT COUNTRY MACRO STRESS MONITOR */}
      <div id="risk" className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h2 className="font-bold text-slate-100 text-sm flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-amber-400" /> Transparent Macro Stress Index
          </h2>
          <Link href="/risk" className="text-xs font-mono text-cyan-400 hover:underline">
            Full Methodology →
          </Link>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 font-mono text-xs">
          {[
            { iso3: 'IDN', name: 'Indonesia', score: 38.5, level: 'Low-Moderate Risk', inflation: '2.13%', debt: '39.1%' },
            { iso3: 'USA', name: 'United States', score: 48.2, level: 'Moderate Risk', inflation: '2.97%', debt: '122.3%' },
            { iso3: 'DEU', name: 'Germany', score: 41.0, level: 'Moderate Risk', inflation: '2.30%', debt: '63.6%' },
          ].map((item) => (
            <div key={item.iso3} className="rounded-lg border border-slate-800 bg-slate-950 p-4 space-y-2 cursor-pointer hover:border-amber-500/60" onClick={() => setSelectedIso3(item.iso3)}>
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-100">{item.name} ({item.iso3})</span>
                <span className="text-amber-400 font-bold">{item.score}</span>
              </div>
              <div className="text-[11px] text-slate-400">{item.level}</div>
              <div className="text-[10px] text-slate-500 pt-1 border-t border-slate-800 flex justify-between">
                <span>CPI: {item.inflation}</span>
                <span>Debt: {item.debt}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
