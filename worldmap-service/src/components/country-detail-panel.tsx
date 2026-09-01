'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { INITIAL_INDICATORS } from '@/lib/indicators/catalog';
import { formatEconomicValue } from '@/lib/formatting';
import { StaleDataWarning } from './stale-data-warning';
import { DataSourceBadge } from './data-source-badge';
import { ArrowLeft, GitCompare, TrendingUp, TrendingDown } from 'lucide-react';

interface CountryDetailPanelProps {
  country: {
    iso2: string;
    iso3: string;
    name: string;
    region?: string | null;
    income_level?: string | null;
  };
  latestObservations: Array<{
    indicator_code: string;
    period: number;
    value: number | null;
    unit: string;
    source: string;
    source_url: string;
    status: 'actual' | 'estimate' | 'forecast';
    fetched_at: string;
    is_stale: boolean;
  }>;
  historicalMap: Record<
    string,
    Array<{ period: number; value: number | null; status: string }>
  >;
}

export function CountryDetailPanel({
  country,
  latestObservations,
  historicalMap,
}: CountryDetailPanelProps) {
  const [selectedChartIndicator, setSelectedChartIndicator] = useState<string>(
    INITIAL_INDICATORS[0].code
  );

  const activeIndicatorDef =
    INITIAL_INDICATORS.find((i) => i.code === selectedChartIndicator) ||
    INITIAL_INDICATORS[0];

  const historicalSeries = (historicalMap[selectedChartIndicator] || []).map((d) => ({
    period: d.period,
    value: d.value,
    status: d.status,
  }));

  // Calculate Year-over-Year change for active indicator
  const yoyCalculated = (() => {
    if (historicalSeries.length < 2) return null;
    const sorted = [...historicalSeries].sort((a, b) => b.period - a.period);
    const current = sorted[0];
    const previous = sorted[1];
    if (
      current.value !== null &&
      previous.value !== null &&
      previous.value !== 0 &&
      current.period === previous.period + 1
    ) {
      const pctChange = ((current.value - previous.value) / Math.abs(previous.value)) * 100;
      return {
        currentPeriod: current.period,
        prevPeriod: previous.period,
        pctChange,
      };
    }
    return null;
  })();

  const activeLatestObs = latestObservations.find(
    (o) => o.indicator_code === selectedChartIndicator
  );

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-black text-white">{country.name}</h1>
              <span className="rounded-lg bg-cyan-950 px-2.5 py-1 font-mono text-xs font-bold text-cyan-400 border border-cyan-800/60">
                {country.iso3}
              </span>
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-400 mt-1">
              {country.region && <span>Region: {country.region}</span>}
              {country.income_level && (
                <>
                  <span>•</span>
                  <span>Income: {country.income_level}</span>
                </>
              )}
            </div>
          </div>
        </div>

        <Link
          href={`/compare?countries=${country.iso3}`}
          className="flex items-center gap-2 rounded-lg bg-cyan-600 px-4 py-2 text-xs font-bold text-white hover:bg-cyan-500 shadow-lg shadow-cyan-600/20 transition-all"
        >
          <GitCompare className="h-4 w-4" /> Compare {country.name}
        </Link>
      </div>

      {/* KPI Overview Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {INITIAL_INDICATORS.map((ind) => {
          const obs = latestObservations.find((o) => o.indicator_code === ind.code);
          const isSelected = ind.code === selectedChartIndicator;

          return (
            <div
              key={ind.code}
              onClick={() => setSelectedChartIndicator(ind.code)}
              className={`cursor-pointer rounded-xl border p-4 transition-all ${
                isSelected
                  ? 'border-cyan-500/60 bg-cyan-500/10 shadow-lg shadow-cyan-500/10'
                  : 'border-slate-800 bg-slate-900/80 hover:border-slate-700 hover:bg-slate-800/50'
              }`}
            >
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span className="truncate pr-2 font-medium">{ind.name}</span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                  {ind.source === 'World Bank' ? 'WB' : 'IMF'}
                </span>
              </div>

              <div className="text-xl font-bold font-mono text-white mb-1">
                {obs
                  ? formatEconomicValue(obs.value, ind.format, ind.unit)
                  : 'Data unavailable'}
              </div>

              {obs ? (
                <div className="flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-800/60 pt-2">
                  <span>Year: {obs.period}</span>
                  <span
                    className={`capitalize font-semibold text-[10px] px-1.5 rounded ${
                      obs.status === 'forecast'
                        ? 'text-amber-400 bg-amber-950/60'
                        : 'text-emerald-400 bg-emerald-950/60'
                    }`}
                  >
                    {obs.status}
                  </span>
                </div>
              ) : (
                <div className="text-[10px] text-slate-500 italic border-t border-slate-800/60 pt-2">
                  No record in database
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Historical Chart Section */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-5 backdrop-blur-md space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-3">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              Historical Trend: {activeIndicatorDef.name}
            </h2>
            <p className="text-xs text-slate-400">
              {activeIndicatorDef.description}
            </p>
          </div>

          {/* YoY Change Indicator */}
          {yoyCalculated && (
            <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs font-mono">
              <span className="text-slate-400">YoY Change:</span>
              <span
                className={`flex items-center gap-1 font-bold ${
                  yoyCalculated.pctChange >= 0
                    ? 'text-emerald-400'
                    : 'text-rose-400'
                }`}
              >
                {yoyCalculated.pctChange >= 0 ? (
                  <TrendingUp className="h-3.5 w-3.5" />
                ) : (
                  <TrendingDown className="h-3.5 w-3.5" />
                )}
                {yoyCalculated.pctChange.toFixed(2)}%
              </span>
            </div>
          )}
        </div>

        {/* Stale Warning & Source Badge */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {activeLatestObs && (
            <DataSourceBadge
              source={activeLatestObs.source}
              sourceUrl={activeLatestObs.source_url}
              fetchedAt={activeLatestObs.fetched_at}
            />
          )}

          {activeLatestObs && (
            <StaleDataWarning
              period={activeLatestObs.period}
              thresholdYears={activeIndicatorDef.staleThresholdYears}
            />
          )}
        </div>

        {/* Recharts Historical Line Chart */}
        <div className="h-72 w-full pt-4">
          {historicalSeries.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={historicalSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="period" stroke="#64748b" tick={{ fontSize: 12 }} />
                <YAxis
                  stroke="#64748b"
                  tick={{ fontSize: 12 }}
                  domain={['auto', 'auto']}
                  tickFormatter={(val) =>
                    formatEconomicValue(val, activeIndicatorDef.format, activeIndicatorDef.unit)
                  }
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '8px',
                    color: '#f8fafc',
                    fontSize: '12px',
                  }}
                  formatter={(val: unknown) => [
                    formatEconomicValue(typeof val === 'number' ? val : null, activeIndicatorDef.format, activeIndicatorDef.unit),
                    activeIndicatorDef.name,
                  ]}
                  labelFormatter={(label) => `Year: ${label}`}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#06b6d4"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#06b6d4', stroke: '#0f172a', strokeWidth: 2 }}
                  activeDot={{ r: 7, fill: '#38bdf8' }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-slate-500 italic text-xs">
              No historical observation time-series data available for this indicator.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
