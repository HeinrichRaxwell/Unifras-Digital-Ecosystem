'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { calculateEconomicScorecard } from '@/lib/scorecard';
import { generateEconomicNarrative } from '@/lib/narrative';
import { DataQualityStatus } from '@/components/data-trust-layer';
import { OverviewTab } from '@/components/tabs/overview-tab';
import { GrowthOutputTab } from '@/components/tabs/growth-output-tab';
import { InflationRatesTab } from '@/components/tabs/inflation-rates-tab';
import { FiscalDebtTab } from '@/components/tabs/fiscal-debt-tab';
import { TradeExternalTab } from '@/components/tabs/trade-external-tab';
import { LaborPopulationTab } from '@/components/tabs/labor-population-tab';
import { ImfForecastsTab } from '@/components/tabs/imf-forecasts-tab';
import { PeerBenchmarkingTab } from '@/components/tabs/peer-benchmarking-tab';
import { SourcesMethodologyTab } from '@/components/tabs/sources-methodology-tab';
import {
  TrendingUp,
  PieChart,
  GitCompare,
  Download,
  Globe2,
  Building2,
  Layers,
  Shield,
  Activity,
  DollarSign,
  FileText,
  Users,
  BookOpen,
} from 'lucide-react';

export type AllowedTabId =
  | 'overview'
  | 'growth'
  | 'inflation'
  | 'fiscal'
  | 'trade'
  | 'labor'
  | 'forecasts'
  | 'compare'
  | 'sources';

interface CountryDetailTabsProps {
  country: {
    iso2: string;
    iso3: string;
    name: string;
    region: string;
    incomeLevel: string;
    lendingType: string;
    entityType: string;
    isAggregate: boolean;
    aggregateType: string | null;
  };
  latest: Record<string, { value: number | null; unit: string; period: number; source: string; sourceUrl: string } | null>;
  historical: Record<string, Array<{ period: number; value: number | null }>>;
  coverage: {
    totalIndicators: number;
    availableIndicators: number;
    missingIndicators: number;
    latestPeriod: number | null;
  };
}

export function CountryDetailTabs({ country, latest, historical, coverage }: CountryDetailTabsProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const queryTab = searchParams.get('tab') as AllowedTabId | null;
  const validTabs: AllowedTabId[] = [
    'overview',
    'growth',
    'inflation',
    'fiscal',
    'trade',
    'labor',
    'forecasts',
    'compare',
    'sources',
  ];

  const activeTab: AllowedTabId = queryTab && validTabs.includes(queryTab) ? queryTab : 'overview';
  const [isScorecardModalOpen, setIsScorecardModalOpen] = useState(false);

  const handleTabChange = (tabId: AllowedTabId) => {
    router.replace(`/countries/${country.iso3}?tab=${tabId}`, { scroll: false });
  };

  const scorecard = calculateEconomicScorecard(latest);
  const narrative = generateEconomicNarrative(country.name, country.iso3, latest);

  const tabs = [
    { id: 'overview', label: 'Overview', icon: PieChart },
    { id: 'growth', label: 'Growth & Output', icon: TrendingUp },
    { id: 'inflation', label: 'Inflation & Rates', icon: Activity },
    { id: 'fiscal', label: 'Fiscal & Debt', icon: DollarSign },
    { id: 'trade', label: 'Trade & External', icon: FileText },
    { id: 'labor', label: 'Labor & Population', icon: Users },
    { id: 'forecasts', label: 'IMF Forecasts', icon: Layers },
    { id: 'compare', label: 'Peer Benchmarking', icon: GitCompare },
    { id: 'sources', label: 'Sources & Methodology', icon: BookOpen },
  ] as const;

  return (
    <div className="space-y-6">
      {/* Aggregate Group Warning Banner */}
      {country.isAggregate && (
        <div className="rounded-xl border border-purple-500/40 bg-purple-950/30 p-4 text-purple-200 text-xs space-y-1">
          <div className="flex items-center gap-2 font-bold text-purple-300">
            <Layers className="h-4 w-4" /> Aggregate Regional / Group Entity Profile
          </div>
          <p className="text-purple-300/80">
            This profile represents an economic group or regional aggregate ({country.name}), not an individual country. Data reflects combined totals or weighted averages across member states.
          </p>
        </div>
      )}

      {/* Top Header Bar */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b border-slate-800 pb-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-100 flex items-center gap-2">
              {country.name}
              <span className="text-lg font-mono font-semibold text-cyan-400 bg-cyan-950/60 border border-cyan-800/60 rounded px-2.5 py-0.5">
                {country.iso3}
              </span>
            </h1>

            {country.isAggregate ? (
              <span className="rounded-full bg-purple-900/60 border border-purple-700 px-3 py-1 text-xs font-semibold text-purple-300">
                Aggregate Group ({country.aggregateType || 'Region'})
              </span>
            ) : (
              <span className="rounded-full bg-slate-800 border border-slate-700 px-3 py-1 text-xs font-semibold text-slate-300">
                Individual Country
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
            <span className="flex items-center gap-1.5">
              <Globe2 className="h-3.5 w-3.5 text-cyan-400" />
              Region: <strong className="text-slate-200">{country.region || 'Unspecified'}</strong>
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5">
              <Building2 className="h-3.5 w-3.5 text-amber-400" />
              Income Level: <strong className="text-slate-200">{country.incomeLevel || 'N/A'}</strong>
            </span>
            <span>•</span>
            <DataQualityStatus availableIndicators={coverage.availableIndicators} totalIndicators={coverage.totalIndicators} />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Link
            href={`/compare?countries=${country.iso3}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-cyan-500 hover:text-cyan-300 transition-colors"
          >
            <GitCompare className="h-3.5 w-3.5" />
            <span>Compare Country</span>
          </Link>
          <a
            href={`/api/export?indicator=NY.GDP.MKTP.CD&type=ranking`}
            download
            className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-950/40 px-3.5 py-2 text-xs font-medium text-cyan-300 hover:bg-cyan-900/60 transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </a>
        </div>
      </div>

      {/* Narrative & Scorecard Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-2 backdrop-blur-md">
          <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <PieChart className="h-4 w-4 text-cyan-400" />
            Data-Backed Economic Narrative ({coverage.latestPeriod || 'Latest Releases'})
          </h2>
          <p className="text-xs text-slate-300 leading-relaxed font-sans">{narrative}</p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-3 backdrop-blur-md flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <Shield className="h-4 w-4 text-purple-400" /> Analytical Economic Scorecard
            </h3>
            <button
              onClick={() => setIsScorecardModalOpen(true)}
              className="text-[10px] text-cyan-400 hover:underline"
            >
              Methodology
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded bg-slate-950 p-2 border border-slate-800">
              <div className="text-[10px] text-slate-400">Growth Score</div>
              <div className="text-lg font-extrabold text-cyan-400">{scorecard.growthScore ?? 'N/A'}/100</div>
            </div>
            <div className="rounded bg-slate-950 p-2 border border-slate-800">
              <div className="text-[10px] text-slate-400">Price Stability</div>
              <div className="text-lg font-extrabold text-emerald-400">{scorecard.stabilityScore ?? 'N/A'}/100</div>
            </div>
            <div className="rounded bg-slate-950 p-2 border border-slate-800">
              <div className="text-[10px] text-slate-400">Fiscal Health</div>
              <div className="text-lg font-extrabold text-purple-400">{scorecard.fiscalScore ?? 'N/A'}/100</div>
            </div>
            <div className="rounded bg-slate-950 p-2 border border-slate-800">
              <div className="text-[10px] text-slate-400">External Balance</div>
              <div className="text-lg font-extrabold text-amber-400">{scorecard.externalScore ?? 'N/A'}/100</div>
            </div>
          </div>

          <div className="text-[10px] text-slate-500 italic">
            Application analytical model. Not an official credit rating.
          </div>
        </div>
      </div>

      {/* Multi-Tab Navigation Controls */}
      <div className="flex border-b border-slate-800 overflow-x-auto gap-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id as AllowedTabId)}
              className={`flex items-center gap-2 px-4 py-3 text-xs font-semibold border-b-2 transition-colors shrink-0 ${
                isActive
                  ? 'border-cyan-500 text-cyan-400 bg-slate-900/40 font-bold'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Specific Content Components */}
      <div className="space-y-4">
        {activeTab === 'overview' && <OverviewTab country={country} latest={latest} historical={historical} />}
        {activeTab === 'growth' && <GrowthOutputTab country={country} latest={latest} historical={historical} />}
        {activeTab === 'inflation' && <InflationRatesTab country={country} latest={latest} historical={historical} />}
        {activeTab === 'fiscal' && <FiscalDebtTab country={country} latest={latest} historical={historical} />}
        {activeTab === 'trade' && <TradeExternalTab country={country} latest={latest} historical={historical} />}
        {activeTab === 'labor' && <LaborPopulationTab country={country} latest={latest} historical={historical} />}
        {activeTab === 'forecasts' && <ImfForecastsTab country={country} latest={latest} historical={historical} />}
        {activeTab === 'compare' && <PeerBenchmarkingTab country={country} latest={latest} />}
        {activeTab === 'sources' && <SourcesMethodologyTab country={country} latest={latest} />}
      </div>

      {/* Scorecard Methodology Modal */}
      {isScorecardModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <div className="max-w-md w-full rounded-xl border border-slate-800 bg-slate-950 p-5 space-y-4 text-xs text-slate-300">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <Shield className="h-4 w-4 text-purple-400" /> Economic Scorecard Methodology
            </h3>
            <p className="text-slate-400">
              Scorecards are calculated deterministically using normalized weights based on historical DB observations:
            </p>
            <ul className="space-y-1.5 list-disc list-inside">
              <li><strong>Growth Score</strong>: Real GDP growth rate (50%), GDP per capita (50%).</li>
              <li><strong>Price Stability Score</strong>: Deviation of CPI inflation from 2.5% target.</li>
              <li><strong>Fiscal Health Score</strong>: Debt-to-GDP ratio (60%), Current account balance (40%).</li>
              <li><strong>External Balance Score</strong>: Exports (% GDP) (50%), FDI net inflows (50%).</li>
            </ul>
            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setIsScorecardModalOpen(false)}
                className="rounded bg-cyan-600 px-3 py-1 text-xs font-semibold text-white hover:bg-cyan-500"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
