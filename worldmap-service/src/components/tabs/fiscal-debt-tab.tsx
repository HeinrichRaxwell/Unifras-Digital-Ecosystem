'use client';

import { ChartCard } from '@/components/charts/chart-card';
import { EconomicLineChart } from '@/components/charts/economic-line-chart';
import { EconomicBarChart } from '@/components/charts/economic-bar-chart';
import { DollarSign, ShieldAlert } from 'lucide-react';
import { DataSourceBadge } from '@/components/data-trust-layer';

interface ObsItem {
  value: number | null;
  unit: string;
  period: number;
  source: string;
  sourceUrl: string;
}

interface FiscalDebtTabProps {
  country: {
    name: string;
  };
  latest: Record<string, ObsItem | null>;
  historical: Record<string, Array<{ period: number; value: number | null }>>;
}

export function FiscalDebtTab({ country, latest, historical }: FiscalDebtTabProps) {
  const debtHist = (historical['IMF_GGXWDG_NGDP'] || []).map((h) => ({ period: h.period, value: h.value }));
  const fiscalHist = (historical['IMF_GGXCNL_NGDP'] || []).map((h) => ({ period: h.period, value: h.value }));

  const debtVal = latest['IMF_GGXWDG_NGDP']?.value ?? null;
  const fiscalVal = latest['IMF_GGXCNL_NGDP']?.value ?? null;

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-800 pb-3">
        <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
          <DollarSign className="h-5 w-5 text-purple-400" />
          Fiscal Health & Government Debt — {country.name}
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Track government financial sustainability, gross debt, and fiscal balance.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-1 backdrop-blur-md">
          <div className="text-xs text-slate-400 flex items-center justify-between">
            <span>Government Gross Debt (% of GDP)</span>
            {latest['IMF_GGXWDG_NGDP'] && <DataSourceBadge source={latest['IMF_GGXWDG_NGDP'].source} sourceUrl={latest['IMF_GGXWDG_NGDP'].sourceUrl} />}
          </div>
          <div className="text-2xl font-bold font-mono text-purple-400">
            {debtVal !== null ? `${debtVal.toFixed(2)}%` : '—'}
          </div>
          <div className="text-[11px] text-slate-500 font-mono">Period: {latest['IMF_GGXWDG_NGDP']?.period || '—'}</div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-1 backdrop-blur-md">
          <div className="text-xs text-slate-400 flex items-center justify-between">
            <span>Fiscal Balance (% of GDP)</span>
            {latest['IMF_GGXCNL_NGDP'] && <DataSourceBadge source={latest['IMF_GGXCNL_NGDP'].source} sourceUrl={latest['IMF_GGXCNL_NGDP'].sourceUrl} />}
          </div>
          <div className="text-2xl font-bold font-mono text-cyan-400">
            {fiscalVal !== null ? `${fiscalVal >= 0 ? '+' : ''}${fiscalVal.toFixed(2)}%` : '—'}
          </div>
          <div className="text-[11px] text-slate-500 font-mono">Period: {latest['IMF_GGXCNL_NGDP']?.period || '—'}</div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-1 backdrop-blur-md">
          <div className="text-xs text-slate-400">Debt Benchmark Threshold</div>
          <div className="text-2xl font-bold font-mono text-amber-400">
            {debtVal !== null ? (debtVal <= 60 ? 'Moderate (<60%)' : 'High (>60%)') : 'N/A'}
          </div>
          <div className="text-[11px] text-slate-500 italic">IMF prudential benchmark</div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-1 backdrop-blur-md">
          <div className="text-xs text-slate-400">Fiscal Health Classification</div>
          <div className="text-xs font-semibold text-purple-300 pt-1 flex items-center gap-1">
            <ShieldAlert className="h-3.5 w-3.5 text-purple-400 shrink-0" />
            <span>Analytical Model Label</span>
          </div>
          <div className="text-[10px] text-slate-500 italic">Not an official credit rating</div>
        </div>
      </div>

      {/* Fiscal Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard
          title="Government Gross Debt (% of GDP)"
          description="Total government gross debt obligations relative to annual GDP size."
          sourceName="IMF WEO DataMapper"
          sourceUrl="https://www.imf.org"
          tableData={debtHist}
          tableColumns={[
            { key: 'period', label: 'Year' },
            { key: 'value', label: 'Debt (% GDP)' },
          ]}
        >
          <EconomicLineChart data={debtHist} color="#c084fc" unit="% of GDP" />
        </ChartCard>

        <ChartCard
          title="Net Lending / Borrowing Fiscal Balance (% of GDP)"
          description="Government fiscal balance surplus or deficit as percentage of GDP."
          sourceName="IMF WEO DataMapper"
          sourceUrl="https://www.imf.org"
          tableData={fiscalHist}
          tableColumns={[
            { key: 'period', label: 'Year' },
            { key: 'value', label: 'Fiscal Balance (%)' },
          ]}
        >
          <EconomicBarChart data={fiscalHist} unit="% of GDP" />
        </ChartCard>
      </div>
    </div>
  );
}
