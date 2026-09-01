'use client';

import { ChartCard } from '@/components/charts/chart-card';
import { EconomicLineChart } from '@/components/charts/economic-line-chart';
import { EconomicBarChart } from '@/components/charts/economic-bar-chart';
import { formatEconomicValue } from '@/lib/formatting';
import { TrendingUp } from 'lucide-react';
import { DataSourceBadge } from '@/components/data-trust-layer';

interface ObsItem {
  value: number | null;
  unit: string;
  period: number;
  source: string;
  sourceUrl: string;
}

interface GrowthOutputTabProps {
  country: {
    name: string;
  };
  latest: Record<string, ObsItem | null>;
  historical: Record<string, Array<{ period: number; value: number | null }>>;
}

export function GrowthOutputTab({ country, latest, historical }: GrowthOutputTabProps) {
  const gdpHist = (historical['NY.GDP.MKTP.CD'] || []).map((h) => ({ period: h.period, value: h.value }));
  const growthHist = (historical['NY.GDP.MKTP.KD.ZG'] || []).map((h) => ({ period: h.period, value: h.value }));
  const perCapitaHist = (historical['NY.GDP.PCAP.CD'] || []).map((h) => ({ period: h.period, value: h.value }));

  // Calculate 5-year average growth rate
  const validGrowthValues = growthHist.map((g) => g.value).filter((v): v is number => v !== null && v !== undefined);
  const last5 = validGrowthValues.slice(-5);
  const avg5YearGrowth = last5.length > 0 ? (last5.reduce((a, b) => a + b, 0) / last5.length).toFixed(2) : null;

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-800 pb-3">
        <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-cyan-400" />
          Growth & Output — {country.name}
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Track the size, growth rate, and output per person of this economy over time.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-1 backdrop-blur-md">
          <div className="text-xs text-slate-400 flex items-center justify-between">
            <span>GDP (Current US$)</span>
            {latest['NY.GDP.MKTP.CD'] && <DataSourceBadge source={latest['NY.GDP.MKTP.CD'].source} sourceUrl={latest['NY.GDP.MKTP.CD'].sourceUrl} />}
          </div>
          <div className="text-2xl font-bold font-mono text-cyan-400">
            {formatEconomicValue(latest['NY.GDP.MKTP.CD']?.value, 'currency')}
          </div>
          <div className="text-[11px] text-slate-500 font-mono">Period: {latest['NY.GDP.MKTP.CD']?.period || '—'}</div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-1 backdrop-blur-md">
          <div className="text-xs text-slate-400 flex items-center justify-between">
            <span>Real GDP Growth (Annual %)</span>
            {latest['NY.GDP.MKTP.KD.ZG'] && <DataSourceBadge source={latest['NY.GDP.MKTP.KD.ZG'].source} sourceUrl={latest['NY.GDP.MKTP.KD.ZG'].sourceUrl} />}
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-400">
            {latest['NY.GDP.MKTP.KD.ZG']?.value !== undefined && latest['NY.GDP.MKTP.KD.ZG']?.value !== null
              ? `${latest['NY.GDP.MKTP.KD.ZG'].value.toFixed(2)}%`
              : '—'}
          </div>
          <div className="text-[11px] text-slate-500 font-mono">Period: {latest['NY.GDP.MKTP.KD.ZG']?.period || '—'}</div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-1 backdrop-blur-md">
          <div className="text-xs text-slate-400 flex items-center justify-between">
            <span>GDP per Capita (US$)</span>
            {latest['NY.GDP.PCAP.CD'] && <DataSourceBadge source={latest['NY.GDP.PCAP.CD'].source} sourceUrl={latest['NY.GDP.PCAP.CD'].sourceUrl} />}
          </div>
          <div className="text-2xl font-bold font-mono text-purple-400">
            {formatEconomicValue(latest['NY.GDP.PCAP.CD']?.value, 'currency')}
          </div>
          <div className="text-[11px] text-slate-500 font-mono">Period: {latest['NY.GDP.PCAP.CD']?.period || '—'}</div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-1 backdrop-blur-md">
          <div className="text-xs text-slate-400">5-Year Average GDP Growth</div>
          <div className="text-2xl font-bold font-mono text-amber-400">
            {avg5YearGrowth !== null ? `${avg5YearGrowth}%` : 'N/A'}
          </div>
          <div className="text-[11px] text-slate-500 italic">5-year trailing average</div>
        </div>
      </div>

      {/* Growth Charts */}
      <div className="grid gap-6 lg:grid-cols-3">
        <ChartCard
          title="Gross Domestic Product (GDP)"
          description="Total economic size in current US dollars."
          sourceName="World Bank WDI"
          sourceUrl="https://data.worldbank.org"
          tableData={gdpHist}
          tableColumns={[
            { key: 'period', label: 'Year' },
            { key: 'value', label: 'GDP (US$)' },
          ]}
        >
          <EconomicLineChart data={gdpHist} color="#22d3ee" unit="USD" />
        </ChartCard>

        <ChartCard
          title="Real GDP Growth Rate (Annual %)"
          description="Annual percentage growth rate of GDP at market prices."
          sourceName="World Bank WDI"
          sourceUrl="https://data.worldbank.org"
          tableData={growthHist}
          tableColumns={[
            { key: 'period', label: 'Year' },
            { key: 'value', label: 'Growth (%)' },
          ]}
        >
          <EconomicBarChart data={growthHist} unit="%" />
        </ChartCard>

        <ChartCard
          title="GDP per Capita (Current US$)"
          description="Gross Domestic Product per person in current US dollars."
          sourceName="World Bank WDI"
          sourceUrl="https://data.worldbank.org"
          tableData={perCapitaHist}
          tableColumns={[
            { key: 'period', label: 'Year' },
            { key: 'value', label: 'GDP/Capita (US$)' },
          ]}
        >
          <EconomicLineChart data={perCapitaHist} color="#c084fc" unit="USD" />
        </ChartCard>
      </div>
    </div>
  );
}
