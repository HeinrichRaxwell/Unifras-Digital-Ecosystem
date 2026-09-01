'use client';

import { ChartCard } from '@/components/charts/chart-card';
import { EconomicLineChart } from '@/components/charts/economic-line-chart';
import { EconomicBarChart } from '@/components/charts/economic-bar-chart';
import { formatEconomicValue } from '@/lib/formatting';
import { PieChart, AlertCircle } from 'lucide-react';
import { DataSourceBadge } from '@/components/data-trust-layer';

interface ObsItem {
  value: number | null;
  unit: string;
  period: number;
  source: string;
  sourceUrl: string;
}

interface OverviewTabProps {
  country: {
    iso3: string;
    name: string;
    region: string;
  };
  latest: Record<string, ObsItem | null>;
  historical: Record<string, Array<{ period: number; value: number | null }>>;
}

export function OverviewTab({ country, latest, historical }: OverviewTabProps) {
  const gdpHist = (historical['NY.GDP.MKTP.CD'] || []).map((h) => ({ period: h.period, value: h.value }));
  const growthHist = (historical['NY.GDP.MKTP.KD.ZG'] || []).map((h) => ({ period: h.period, value: h.value }));

  const primaryIndicators = [
    { code: 'NY.GDP.MKTP.CD', label: 'GDP (Current US$)' },
    { code: 'NY.GDP.MKTP.KD.ZG', label: 'Real GDP Growth' },
    { code: 'NY.GDP.PCAP.CD', label: 'GDP per Capita' },
    { code: 'FP.CPI.TOTL.ZG', label: 'Inflation CPI' },
    { code: 'SP.POP.TOTL', label: 'Population Total' },
    { code: 'SL.UEM.TOTL.ZS', label: 'Unemployment Rate' },
    { code: 'IMF_GGXWDG_NGDP', label: 'Government Gross Debt' },
    { code: 'IMF_BCA_NGDPD', label: 'Current Account Balance' },
  ];

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-800 pb-3">
        <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
          <PieChart className="h-5 w-5 text-cyan-400" />
          Macroeconomic Overview — {country.name}
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          High-level executive summary of economic performance, key indicators, and long-term output trends.
        </p>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {primaryIndicators.map((item) => {
          const obs = latest[item.code];
          return (
            <div
              key={item.code}
              className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 backdrop-blur-md flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-300">{item.label}</span>
                  {obs && <DataSourceBadge source={obs.source} sourceUrl={obs.sourceUrl} />}
                </div>

                {obs && obs.value !== null ? (
                  <div className="space-y-1">
                    <div className="text-xl font-bold font-mono text-slate-100">
                      {formatEconomicValue(obs.value, obs.unit)}
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono">Period: {obs.period}</div>
                  </div>
                ) : (
                  <div className="py-2 text-xs text-slate-500 flex items-center gap-1.5">
                    <AlertCircle className="h-3.5 w-3.5 text-slate-600" />
                    No valid observation available
                  </div>
                )}
              </div>

              <div className="mt-3 border-t border-slate-800/60 pt-2 text-[10px] text-slate-500 font-mono flex items-center justify-between">
                <span>{item.code}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard
          title="Gross Domestic Product (GDP) Historical Trend"
          description="Total value of goods and services produced annually (US$ Billion)."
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
          description="Annual percentage growth of GDP adjusted for inflation."
          sourceName="World Bank WDI"
          sourceUrl="https://data.worldbank.org"
          tableData={growthHist}
          tableColumns={[
            { key: 'period', label: 'Year' },
            { key: 'value', label: 'Growth Rate (%)' },
          ]}
        >
          <EconomicBarChart data={growthHist} unit="%" />
        </ChartCard>
      </div>
    </div>
  );
}
