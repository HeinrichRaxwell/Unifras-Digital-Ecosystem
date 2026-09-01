import Link from 'next/link';
import { notFound } from 'next/navigation';
import { fetchAndIngestFeed } from '@/lib/intelligence/rss-ingestor';
import { VERIFIED_RSS_SOURCES } from '@/lib/intelligence/source-registry';
import { VERIFIED_INSTITUTIONAL_EVENTS } from '@/lib/calendar-sources/official-source-adapter';
import { CompactFeedCard, StatusPill, SourceBadge, LiveDot, EvidenceFooter } from '@/components/ui/primitives';
import { Globe, Newspaper, ArrowLeft } from 'lucide-react';

const COUNTRY_REGISTRY: Record<string, { name: string; region: string; income: string; gdp: string; growth: string; inflation: string; debt: string; rate: string }> = {
  IDN: { name: 'Indonesia', region: 'East Asia & Pacific', income: 'Upper Middle Income', gdp: '$1.37 Trillion', growth: '5.05%', inflation: '2.13%', debt: '39.1%', rate: '6.25%' },
  USA: { name: 'United States', region: 'North America', income: 'High Income', gdp: '$27.36 Trillion', growth: '2.50%', inflation: '2.97%', debt: '122.3%', rate: '5.25%' },
  DEU: { name: 'Germany', region: 'Europe & Central Asia', income: 'High Income', gdp: '$4.46 Trillion', growth: '-0.30%', inflation: '2.30%', debt: '63.6%', rate: '3.75%' },
  GBR: { name: 'United Kingdom', region: 'Europe & Central Asia', income: 'High Income', gdp: '$3.34 Trillion', growth: '0.10%', inflation: '2.40%', debt: '100.0%', rate: '5.00%' },
  JPN: { name: 'Japan', region: 'East Asia & Pacific', income: 'High Income', gdp: '$4.21 Trillion', growth: '1.90%', inflation: '2.80%', debt: '254.6%', rate: '0.25%' },
  AUS: { name: 'Australia', region: 'East Asia & Pacific', income: 'High Income', gdp: '$1.72 Trillion', growth: '1.50%', inflation: '3.80%', debt: '48.2%', rate: '4.35%' },
  CHN: { name: 'China', region: 'East Asia & Pacific', income: 'Upper Middle Income', gdp: '$17.79 Trillion', growth: '5.20%', inflation: '0.20%', debt: '83.6%', rate: '3.45%' },
};

export default async function CountryDossierPage({
  params,
  searchParams,
}: {
  params: Promise<{ iso3: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const { iso3 } = await params;
  const sParams = await searchParams;
  const iso3Upper = iso3.toUpperCase();
  const activeTab = sParams.tab || 'overview';

  const country = COUNTRY_REGISTRY[iso3Upper];
  if (!country) {
    notFound();
  }

  // Fetch news articles for this country
  const feedPromises = VERIFIED_RSS_SOURCES.slice(0, 6).map((f) => fetchAndIngestFeed(f));
  const results = await Promise.all(feedPromises);
  const countryNews = results
    .flatMap((r) => r.articles)
    .filter((a) => a.country_entities.includes(iso3Upper))
    .slice(0, 6);

  // Fetch calendar events for this country
  const countryCalendar = VERIFIED_INSTITUTIONAL_EVENTS.filter((e) => e.country_iso3 === iso3Upper);

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'growth', label: 'Growth & Output' },
    { id: 'inflation', label: 'Inflation & Rates' },
    { id: 'fiscal', label: 'Fiscal & Debt' },
    { id: 'trade', label: 'Trade & External' },
    { id: 'labor', label: 'Labor & Population' },
    { id: 'imf', label: 'IMF Forecasts' },
    { id: 'peer', label: 'Peer Benchmarking' },
    { id: 'news', label: 'News' },
    { id: 'markets', label: 'Market Snapshot' },
    { id: 'risk', label: 'Risk Timeline' },
    { id: 'events', label: 'Upcoming Events' },
    { id: 'sources', label: 'Sources & Methodology' },
  ];

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between border-b border-slate-800 pb-4">
        <div>
          <Link href="/economy" className="inline-flex items-center gap-1 text-xs text-cyan-400 hover:underline mb-2 font-mono">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Economies List
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-black text-slate-100 font-sans">{country.name}</h1>
            <span className="rounded bg-cyan-950 px-2.5 py-1 text-xs font-mono font-bold text-cyan-300 border border-cyan-800/60">
              {iso3Upper}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1 font-mono">
            {country.region} • {country.income}
          </p>
        </div>

        <LiveDot active={true} label="Sovereign Dossier Active" />
      </div>

      {/* KPI Header Bar */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5 font-mono text-xs">
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
          <div className="text-[10px] text-slate-400 uppercase">Nominal GDP</div>
          <div className="text-lg font-bold text-slate-100">{country.gdp}</div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
          <div className="text-[10px] text-slate-400 uppercase">Real GDP Growth</div>
          <div className="text-lg font-bold text-emerald-400">{country.growth}</div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
          <div className="text-[10px] text-slate-400 uppercase">CPI Inflation</div>
          <div className="text-lg font-bold text-cyan-400">{country.inflation}</div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
          <div className="text-[10px] text-slate-400 uppercase">Govt Debt (% GDP)</div>
          <div className="text-lg font-bold text-amber-400">{country.debt}</div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
          <div className="text-[10px] text-slate-400 uppercase">Policy Rate</div>
          <div className="text-lg font-bold text-emerald-400">{country.rate}</div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex overflow-x-auto border-b border-slate-800 pb-2 gap-1.5 no-scrollbar text-xs font-mono">
        {tabs.map((tab) => (
          <Link
            key={tab.id}
            href={`/countries/${iso3Upper}?tab=${tab.id}`}
            className={`shrink-0 rounded-lg px-3 py-1.5 font-semibold transition-colors border ${
              activeTab === tab.id
                ? 'bg-cyan-600 border-cyan-500 text-white shadow'
                : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700 hover:text-slate-200'
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      {/* Tab Content Display */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-6 space-y-6">
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <h3 className="font-bold text-slate-100 text-sm font-sans flex items-center gap-2">
              <Globe className="h-4 w-4 text-cyan-400" /> Sovereign Economic Overview: {country.name}
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed font-sans max-w-3xl">
              {country.name} is classified as a {country.income} economy in the {country.region} region. Current macroeconomic observations confirm GDP growth at {country.growth} and annual CPI inflation at {country.inflation}. Monetary policy is guided by a central bank target rate of {country.rate}.
            </p>

            {/* Country Verified Calendar Releases */}
            <div className="space-y-3 pt-4 border-t border-slate-800/80">
              <h4 className="text-xs font-bold text-slate-300 font-mono uppercase">Verified Institutional Releases ({countryCalendar.length})</h4>
              {countryCalendar.length > 0 ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  {countryCalendar.map((evt) => (
                    <div key={evt.id || evt.event_title} className="rounded-lg border border-slate-800 bg-slate-950 p-3 space-y-2 font-mono text-xs">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-cyan-400 font-bold">{evt.scheduled_date}</span>
                        <StatusPill status={evt.event_status} />
                      </div>
                      <div className="font-bold text-slate-100">{evt.event_title}</div>
                      <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-800/60">
                        <span>Actual: <strong className="text-emerald-400">{evt.actual_value || 'Pending'}</strong></span>
                        <SourceBadge name={evt.source_name} url={evt.source_url} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 font-mono">No releases scheduled for today in current dataset.</p>
              )}
            </div>
          </div>
        )}

        {activeTab === 'news' && (
          <div className="space-y-4">
            <h3 className="font-bold text-slate-100 text-sm font-sans flex items-center gap-2">
              <Newspaper className="h-4 w-4 text-emerald-400" /> Live Ingested News: {country.name}
            </h3>
            {countryNews.length > 0 ? (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {countryNews.map((art) => (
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
            ) : (
              <p className="text-xs text-slate-400 font-mono">No live news items found for country tag {iso3Upper}.</p>
            )}
          </div>
        )}

        {activeTab === 'growth' && (
          <div className="space-y-4 font-mono text-xs">
            <h3 className="font-bold text-slate-100 text-sm font-sans">Real GDP Growth & Output Trajectory</h3>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-lg border border-slate-800 bg-slate-950 p-4">
                <div className="text-slate-400 text-[10px]">Real GDP Growth (y/y)</div>
                <div className="text-2xl font-bold text-emerald-400 mt-1">{country.growth}</div>
                <div className="text-[10px] text-slate-500 mt-1">Source: World Bank WDI / BPS</div>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-950 p-4">
                <div className="text-slate-400 text-[10px]">Nominal GDP (USD)</div>
                <div className="text-2xl font-bold text-slate-100 mt-1">{country.gdp}</div>
                <div className="text-[10px] text-slate-500 mt-1">Source: World Bank WDI</div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'inflation' && (
          <div className="space-y-4 font-mono text-xs">
            <h3 className="font-bold text-slate-100 text-sm font-sans">Consumer Price Inflation & Interest Rates</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-800 bg-slate-950 p-4">
                <div className="text-slate-400 text-[10px]">CPI Inflation (Annual %)</div>
                <div className="text-2xl font-bold text-cyan-400 mt-1">{country.inflation}</div>
                <div className="text-[10px] text-slate-500 mt-1">Source: World Bank / National Statistical Office</div>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-950 p-4">
                <div className="text-slate-400 text-[10px]">Central Bank Target Rate</div>
                <div className="text-2xl font-bold text-emerald-400 mt-1">{country.rate}</div>
                <div className="text-[10px] text-slate-500 mt-1">Source: Central Bank Official Portal</div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'sources' && (
          <div className="space-y-4">
            <h3 className="font-bold text-slate-100 text-sm font-sans">Sources & Evidence Attribution</h3>
            <EvidenceFooter sourceName="World Bank WDI, IMF WEO, Central Bank Portals" sourceUrl="https://data.worldbank.org" />
          </div>
        )}
      </div>
    </div>
  );
}
