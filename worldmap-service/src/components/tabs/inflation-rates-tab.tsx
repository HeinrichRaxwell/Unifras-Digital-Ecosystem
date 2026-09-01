'use client';

import { ChartCard } from '@/components/charts/chart-card';
import { EconomicLineChart } from '@/components/charts/economic-line-chart';
import { ActualForecastChart } from '@/components/charts/actual-forecast-chart';
import { Activity, AlertCircle } from 'lucide-react';
import { DataSourceBadge } from '@/components/data-trust-layer';

interface ObsItem {
  value: number | null;
  unit: string;
  period: number;
  source: string;
  sourceUrl: string;
}

interface InflationRatesTabProps {
  country: {
    name: string;
  };
  latest: Record<string, ObsItem | null>;
  historical: Record<string, Array<{ period: number; value: number | null }>>;
}

export function InflationRatesTab({ country, latest, historical }: InflationRatesTabProps) {
  const wbInflation = (historical['FP.CPI.TOTL.ZG'] || []).map((h) => ({ period: h.period, value: h.value }));
  const imfInflation = (historical['IMF_PCPIPCH'] || []).map((h) => ({ period: h.period, value: h.value }));

  // Combined actual vs forecast dataset
  const combinedMap: Record<number, { period: number; actual?: number; forecast?: number }> = {};
  wbInflation.forEach((h) => {
    if (h.value !== null) combinedMap[h.period] = { period: h.period, actual: h.value };
  });
  imfInflation.forEach((h) => {
    if (h.value !== null) {
      if (!combinedMap[h.period]) combinedMap[h.period] = { period: h.period };
      combinedMap[h.period].forecast = h.value;
    }
  });

  const combinedList = Object.values(combinedMap).sort((a, b) => a.period - b.period);

  const cpiVal = latest['FP.CPI.TOTL.ZG']?.value ?? null;
  const imfVal = latest['IMF_PCPIPCH']?.value ?? null;

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-800 pb-3">
        <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
          <Activity className="h-5 w-5 text-emerald-400" />
          Inflation & Monetary Conditions — {country.name}
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Track consumer price inflation, price stability, and interest rate trends.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-1 backdrop-blur-md">
          <div className="text-xs text-slate-400 flex items-center justify-between">
            <span>CPI Inflation (Annual %)</span>
            {latest['FP.CPI.TOTL.ZG'] && <DataSourceBadge source={latest['FP.CPI.TOTL.ZG'].source} sourceUrl={latest['FP.CPI.TOTL.ZG'].sourceUrl} />}
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-400">
            {cpiVal !== null ? `${cpiVal.toFixed(2)}%` : '—'}
          </div>
          <div className="text-[11px] text-slate-500 font-mono">Period: {latest['FP.CPI.TOTL.ZG']?.period || '—'}</div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-1 backdrop-blur-md">
          <div className="text-xs text-slate-400 flex items-center justify-between">
            <span>IMF Inflation Forecast</span>
            {latest['IMF_PCPIPCH'] && <DataSourceBadge source={latest['IMF_PCPIPCH'].source} sourceUrl={latest['IMF_PCPIPCH'].sourceUrl} />}
          </div>
          <div className="text-2xl font-bold font-mono text-purple-400">
            {imfVal !== null ? `${imfVal.toFixed(2)}%` : '—'}
          </div>
          <div className="text-[11px] text-slate-500 font-mono">Period: {latest['IMF_PCPIPCH']?.period || '—'}</div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-1 backdrop-blur-md">
          <div className="text-xs text-slate-400">Inflation Target Alignment</div>
          <div className="text-2xl font-bold font-mono text-cyan-400">
            {cpiVal !== null ? (Math.abs(cpiVal - 2.5) <= 1.5 ? 'On Target' : 'Out of Target') : 'N/A'}
          </div>
          <div className="text-[11px] text-slate-500 italic">2.5% central bank benchmark</div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-1 backdrop-blur-md">
          <div className="text-xs text-slate-400">Policy Rate Status</div>
          <div className="text-xs font-semibold text-slate-300 pt-1 flex items-center gap-1">
            <AlertCircle className="h-3.5 w-3.5 text-amber-400 shrink-0" />
            <span>Official Announcements</span>
          </div>
          <div className="text-[10px] text-slate-500 italic">See Calendar tab for rate releases</div>
        </div>
      </div>

      {/* Inflation Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard
          title="Consumer Price Index (CPI) Inflation Trend"
          description="Annual percentage change in cost of living for average consumer."
          sourceName="World Bank WDI"
          sourceUrl="https://data.worldbank.org"
          tableData={wbInflation}
          tableColumns={[
            { key: 'period', label: 'Year' },
            { key: 'value', label: 'Inflation (%)' },
          ]}
        >
          <EconomicLineChart data={wbInflation} color="#10b981" unit="%" />
        </ChartCard>

        <ChartCard
          title="Actual vs IMF Forecast CPI Inflation"
          description="Comparing historical inflation actuals against IMF WEO forecast trajectory."
          sourceName="IMF WEO DataMapper"
          sourceUrl="https://www.imf.org"
          tableData={combinedList}
          tableColumns={[
            { key: 'period', label: 'Year' },
            { key: 'actual', label: 'Actual (%)' },
            { key: 'forecast', label: 'Forecast (%)' },
          ]}
        >
          <ActualForecastChart data={combinedList} unit="%" forecastStartYear={2024} />
        </ChartCard>
      </div>
    </div>
  );
}
