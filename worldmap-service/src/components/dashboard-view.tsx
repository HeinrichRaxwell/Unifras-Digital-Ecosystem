'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Header } from '@/components/header';
import { IndicatorSelector } from '@/components/indicator-selector';
import { CountrySearch } from '@/components/country-search';
import { EconomyMap } from '@/components/economy-map';
import { RankingTable } from '@/components/ranking-table';
import { WatchlistAlertPanel } from '@/components/watchlist-alert-panel';
import { KineticTextLoader } from '@/components/ui/kinetic-text-loader';
import { MethodologyLink } from '@/components/data-trust-layer';
import { INITIAL_INDICATORS, getIndicatorByCode, ExtendedIndicatorRecord } from '@/lib/indicators/catalog';
import { Database, AlertCircle } from 'lucide-react';

interface LatestObsItem {
  country_iso3: string;
  period: number;
  value: number | null;
  unit: string;
  source: string;
  source_url: string;
  status: 'actual' | 'estimate' | 'forecast';
  fetched_at: string;
  is_stale: boolean;
  is_aggregate?: boolean;
}

interface CountryInfoItem {
  iso3: string;
  iso2?: string | null;
  name: string;
  region?: string | null;
  income_level?: string | null;
}

interface DashboardViewProps {
  initialIndicatorCode: string;
  initialLatestData: LatestObsItem[];
  countriesList: CountryInfoItem[];
}

export function DashboardView({
  initialIndicatorCode,
  initialLatestData,
  countriesList,
}: DashboardViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentCode = searchParams.get('indicator') || initialIndicatorCode;

  const [selectedIndicatorCode, setSelectedIndicatorCode] = useState<string>(currentCode);
  const [latestData, setLatestData] = useState<LatestObsItem[]>(initialLatestData);
  const [filteredIso3s, setFilteredIso3s] = useState<string[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const activeIndicator: ExtendedIndicatorRecord =
    getIndicatorByCode(selectedIndicatorCode) || INITIAL_INDICATORS[0];

  const handleIndicatorSelect = async (code: string) => {
    setSelectedIndicatorCode(code);
    setIsLoading(true);

    try {
      const origin = typeof window !== 'undefined' ? window.location.origin : '';
      const res = await fetch(`${origin}/api/observations/latest?indicator=${code}`);
      if (res.ok) {
        const data = await res.json();
        setLatestData(data.latest || []);
      }
    } catch (err) {
      console.warn('Client fetch fallback notice:', err);
    } finally {
      setIsLoading(false);
      router.replace(`/?indicator=${code}`, { scroll: false });
    }
  };

  // Filter latest observations based on global country search / region filters
  const displayedData = filteredIso3s
    ? latestData.filter((item) => filteredIso3s.includes(item.country_iso3))
    : latestData;

  return (
    <div className="relative min-h-screen bg-slate-950 text-slate-100 font-sans">
      <Header />

      {/* Loading Overlay with Kinetic Text Loader */}
      {isLoading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm transition-all duration-300">
          <KineticTextLoader className="text-cyan-400" />
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-6">
        {/* Global Country Search & Region/Income Filters */}
        <CountrySearch countries={countriesList} onFilterChange={setFilteredIso3s} />

        {/* Indicator Selector */}
        <IndicatorSelector
          selectedCode={selectedIndicatorCode}
          onSelect={handleIndicatorSelect}
        />

        {/* Status / Zero Dummy Data Info Banner */}
        {latestData.length === 0 && !isLoading && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-950/20 p-4 text-amber-200 text-xs flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <AlertCircle className="h-5 w-5 text-amber-400 shrink-0" />
              <div>
                <strong className="font-semibold text-amber-300">No database observations synced yet.</strong>
                <p className="text-amber-400/80 mt-0.5">
                  This application strictly displays real economic data without fake or dummy numbers. Run `npm run sync:data` locally or click &quot;Refresh Data&quot; in the header to populate Supabase PostgreSQL with live World Bank and IMF records.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* World Map Section */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400 px-1">
            <span className="flex items-center gap-1.5 font-medium text-slate-300">
              <Database className="h-4 w-4 text-cyan-400" />
              Displaying {displayedData.filter((item) => !item.is_aggregate).length} individual countries with valid data for {activeIndicator.name}
            </span>
          </div>

          <EconomyMap
            indicator={activeIndicator}
            latestData={displayedData.filter((item) => !item.is_aggregate)}
          />
        </div>

        {/* Ranking Table Section */}
        <RankingTable
          indicator={activeIndicator}
          data={displayedData}
          countriesList={countriesList}
        />

        {/* Local Watchlist & Alert Panel */}
        <WatchlistAlertPanel />

        {/* Footer Navigation */}
        <footer className="border-t border-slate-800 pt-6 pb-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <MethodologyLink />
          <div className="flex gap-4">
            <Link href="/admin/sync" className="hover:text-cyan-400">Admin Sync Monitor</Link>
            <Link href="/privacy" className="hover:text-cyan-400">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-cyan-400">Terms & License</Link>
          </div>
        </footer>
      </main>
    </div>
  );
}
