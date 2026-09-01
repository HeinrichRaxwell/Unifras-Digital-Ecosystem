'use client';

import { ChartCard } from '@/components/charts/chart-card';
import { ActualForecastChart } from '@/components/charts/actual-forecast-chart';
import { Layers, AlertTriangle } from 'lucide-react';
import { DataSourceBadge } from '@/components/data-trust-layer';

interface ObsItem {
  value: number | null;
  unit: string;
  period: number;
  source: string;
  sourceUrl: string;
}

interface ImfForecastsTabProps {
  country: {
    name: string;
  };
  latest: Record<string, ObsItem | null>;
  historical: Record<string, Array<{ period: number; value: number | null }>>;
}

export function ImfForecastsTab({ country, latest, historical }: ImfForecastsTabProps) {
  // GDP Growth: WB Actual vs IMF Forecast
  const wbGrowth = (historical['NY.GDP.MKTP.KD.ZG'] || []).map((h) => ({ period: h.period, value: h.value }));
  const imfGrowth = (historical['IMF_NGDP_RPCH'] || []).map((h) => ({ period: h.period, value: h.value }));

  const growthMap: Record<number, { period: number; actual?: number; forecast?: number }> = {};
  wbGrowth.forEach((h) => {
    if (h.value !== null) growthMap[h.period] = { period: h.period, actual: h.value };
  });
  imfGrowth.forEach((h) => {
    if (h.value !== null) {
      if (!growthMap[h.period]) growthMap[h.period] = { period: h.period };
      growthMap[h.period].forecast = h.value;
    }
  });
  const growthSeries = Object.values(growthMap).sort((a, b) => a.period - b.period);

  // Inflation: WB Actual vs IMF Forecast
  const wbInf = (historical['FP.CPI.TOTL.ZG'] || []).map((h) => ({ period: h.period, value: h.value }));
  const imfInf = (historical['IMF_PCPIPCH'] || []).map((h) => ({ period: h.period, value: h.value }));

  const infMap: Record<number, { period: number; actual?: number; forecast?: number }> = {};
  wbInf.forEach((h) => {
    if (h.value !== null) infMap[h.period] = { period: h.period, actual: h.value };
  });
  imfInf.forEach((h) => {
    if (h.value !== null) {
      if (!infMap[h.period]) infMap[h.period] = { period: h.period };
      infMap[h.period].forecast = h.value;
    }
  });
  const infSeries = Object.values(infMap).sort((a, b) => a.period - b.period);

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-800 pb-3">
        <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
          <Layers className="h-5 w-5 text-purple-400" />
          IMF World Economic Outlook (WEO) Projections — {country.name}
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          5-year macroeconomic forecast trajectories published by International Monetary Fund economists.
        </p>
      </div>

      {/* Visual Legend & Notice */}
      <div className="rounded-xl border border-purple-500/30 bg-purple-950/20 p-4 text-xs text-purple-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <AlertTriangle className="h-5 w-5 text-purple-400 shrink-0" />
          <div>
            <strong className="font-bold text-purple-300">Forecast Horizon Notice:</strong> Dotted purple lines represent IMF WEO projections (up to 2029). Solid cyan lines represent verified World Bank actual releases.
          </div>
        </div>

        <div className="flex items-center gap-4 text-[11px] font-mono shrink-0">
          <span className="flex items-center gap-1 text-cyan-400">
            <span className="h-2 w-4 bg-cyan-400 rounded-full inline-block" /> Actual
          </span>
          <span className="flex items-center gap-1 text-purple-400">
            <span className="h-2 w-4 border-b-2 border-dashed border-purple-400 inline-block" /> IMF Forecast
          </span>
        </div>
      </div>

      {/* KPI Forecast Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-1 backdrop-blur-md">
          <div className="text-xs text-slate-400 flex items-center justify-between">
            <span>IMF GDP Growth Forecast</span>
            {latest['IMF_NGDP_RPCH'] && <DataSourceBadge source="IMF WEO" sourceUrl="https://www.imf.org" />}
          </div>
          <div className="text-2xl font-bold font-mono text-purple-400">
            {latest['IMF_NGDP_RPCH']?.value !== undefined && latest['IMF_NGDP_RPCH']?.value !== null
              ? `${latest['IMF_NGDP_RPCH'].value.toFixed(2)}%`
              : '—'}
          </div>
          <div className="text-[11px] text-slate-500 font-mono">Forecast Horizon: {latest['IMF_NGDP_RPCH']?.period || '2025-2029'}</div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-1 backdrop-blur-md">
          <div className="text-xs text-slate-400 flex items-center justify-between">
            <span>IMF Inflation Forecast</span>
            {latest['IMF_PCPIPCH'] && <DataSourceBadge source="IMF WEO" sourceUrl="https://www.imf.org" />}
          </div>
          <div className="text-2xl font-bold font-mono text-purple-400">
            {latest['IMF_PCPIPCH']?.value !== undefined && latest['IMF_PCPIPCH']?.value !== null
              ? `${latest['IMF_PCPIPCH'].value.toFixed(2)}%`
              : '—'}
          </div>
          <div className="text-[11px] text-slate-500 font-mono">Forecast Horizon: {latest['IMF_PCPIPCH']?.period || '2025-2029'}</div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-1 backdrop-blur-md">
          <div className="text-xs text-slate-400 flex items-center justify-between">
            <span>IMF Debt-to-GDP Forecast</span>
            {latest['IMF_GGXWDG_NGDP'] && <DataSourceBadge source="IMF WEO" sourceUrl="https://www.imf.org" />}
          </div>
          <div className="text-2xl font-bold font-mono text-purple-400">
            {latest['IMF_GGXWDG_NGDP']?.value !== undefined && latest['IMF_GGXWDG_NGDP']?.value !== null
              ? `${latest['IMF_GGXWDG_NGDP'].value.toFixed(2)}%`
              : '—'}
          </div>
          <div className="text-[11px] text-slate-500 font-mono">Forecast Horizon: {latest['IMF_GGXWDG_NGDP']?.period || '2025-2029'}</div>
        </div>
      </div>

      {/* Forecast Dual Line Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard
          title="Real GDP Growth: Actual vs IMF Forecast"
          description="Solid cyan line = World Bank actuals, Dotted purple line = IMF WEO projection."
          sourceName="World Bank & IMF WEO"
          sourceUrl="https://www.imf.org"
          tableData={growthSeries}
          tableColumns={[
            { key: 'period', label: 'Year' },
            { key: 'actual', label: 'Actual (%)' },
            { key: 'forecast', label: 'IMF Forecast (%)' },
          ]}
        >
          <ActualForecastChart data={growthSeries} unit="%" forecastStartYear={2024} />
        </ChartCard>

        <ChartCard
          title="Consumer Price Inflation: Actual vs IMF Forecast"
          description="Solid cyan line = World Bank actuals, Dotted purple line = IMF WEO projection."
          sourceName="World Bank & IMF WEO"
          sourceUrl="https://www.imf.org"
          tableData={infSeries}
          tableColumns={[
            { key: 'period', label: 'Year' },
            { key: 'actual', label: 'Actual (%)' },
            { key: 'forecast', label: 'IMF Forecast (%)' },
          ]}
        >
          <ActualForecastChart data={infSeries} unit="%" forecastStartYear={2024} />
        </ChartCard>
      </div>
    </div>
  );
}
