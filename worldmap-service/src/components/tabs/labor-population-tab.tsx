'use client';

import { ChartCard } from '@/components/charts/chart-card';
import { EconomicLineChart } from '@/components/charts/economic-line-chart';
import { Users } from 'lucide-react';
import { formatEconomicValue } from '@/lib/formatting';
import { DataSourceBadge } from '@/components/data-trust-layer';

interface ObsItem {
  value: number | null;
  unit: string;
  period: number;
  source: string;
  sourceUrl: string;
}

interface LaborPopulationTabProps {
  country: {
    name: string;
  };
  latest: Record<string, ObsItem | null>;
  historical: Record<string, Array<{ period: number; value: number | null }>>;
}

export function LaborPopulationTab({ country, latest, historical }: LaborPopulationTabProps) {
  const popHist = (historical['SP.POP.TOTL'] || []).map((h) => ({ period: h.period, value: h.value }));
  const unempHist = (historical['SL.UEM.TOTL.ZS'] || []).map((h) => ({ period: h.period, value: h.value }));

  const popVal = latest['SP.POP.TOTL']?.value ?? null;
  const unempVal = latest['SL.UEM.TOTL.ZS']?.value ?? null;

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-800 pb-3">
        <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
          <Users className="h-5 w-5 text-blue-400" />
          Labor & Population Demographics — {country.name}
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Track total population size, labor force participation, and unemployment trends.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-1 backdrop-blur-md">
          <div className="text-xs text-slate-400 flex items-center justify-between">
            <span>Total Population</span>
            {latest['SP.POP.TOTL'] && <DataSourceBadge source={latest['SP.POP.TOTL'].source} sourceUrl={latest['SP.POP.TOTL'].sourceUrl} />}
          </div>
          <div className="text-2xl font-bold font-mono text-blue-400">
            {formatEconomicValue(popVal, 'number')}
          </div>
          <div className="text-[11px] text-slate-500 font-mono">Period: {latest['SP.POP.TOTL']?.period || '—'}</div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-1 backdrop-blur-md">
          <div className="text-xs text-slate-400 flex items-center justify-between">
            <span>Unemployment Rate (% of Labor Force)</span>
            {latest['SL.UEM.TOTL.ZS'] && <DataSourceBadge source={latest['SL.UEM.TOTL.ZS'].source} sourceUrl={latest['SL.UEM.TOTL.ZS'].sourceUrl} />}
          </div>
          <div className="text-2xl font-bold font-mono text-rose-400">
            {unempVal !== null ? `${unempVal.toFixed(2)}%` : '—'}
          </div>
          <div className="text-[11px] text-slate-500 font-mono">Period: {latest['SL.UEM.TOTL.ZS']?.period || '—'}</div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-1 backdrop-blur-md">
          <div className="text-xs text-slate-400">Labor Market Health Status</div>
          <div className="text-2xl font-bold font-mono text-emerald-400">
            {unempVal !== null ? (unempVal <= 6.0 ? 'Low (<6%)' : 'Elevated (>6%)') : 'N/A'}
          </div>
          <div className="text-[11px] text-slate-500 italic">ILO modeled estimate</div>
        </div>
      </div>

      {/* Demographics Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard
          title="Total Population Historical Growth"
          description="De facto population count regardless of citizenship."
          sourceName="World Bank WDI"
          sourceUrl="https://data.worldbank.org"
          tableData={popHist}
          tableColumns={[
            { key: 'period', label: 'Year' },
            { key: 'value', label: 'Population' },
          ]}
        >
          <EconomicLineChart data={popHist} color="#3b82f6" unit="people" />
        </ChartCard>

        <ChartCard
          title="Unemployment Rate (% of Labor Force)"
          description="Percentage of active labor force seeking employment."
          sourceName="World Bank WDI (ILO Estimate)"
          sourceUrl="https://data.worldbank.org"
          tableData={unempHist}
          tableColumns={[
            { key: 'period', label: 'Year' },
            { key: 'value', label: 'Unemployment (%)' },
          ]}
        >
          <EconomicLineChart data={unempHist} color="#f43f5e" unit="%" />
        </ChartCard>
      </div>
    </div>
  );
}
