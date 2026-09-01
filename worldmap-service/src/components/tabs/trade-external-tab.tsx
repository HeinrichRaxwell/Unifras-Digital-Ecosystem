'use client';

import { ChartCard } from '@/components/charts/chart-card';
import { EconomicLineChart } from '@/components/charts/economic-line-chart';
import { FileText } from 'lucide-react';
import { DataSourceBadge } from '@/components/data-trust-layer';

interface ObsItem {
  value: number | null;
  unit: string;
  period: number;
  source: string;
  sourceUrl: string;
}

interface TradeExternalTabProps {
  country: {
    name: string;
  };
  latest: Record<string, ObsItem | null>;
  historical: Record<string, Array<{ period: number; value: number | null }>>;
}

export function TradeExternalTab({ country, latest, historical }: TradeExternalTabProps) {
  const exportsHist = (historical['NE.EXP.GNFS.ZS'] || []).map((h) => ({ period: h.period, value: h.value }));
  const fdiHist = (historical['BX.KLT.DINV.WD.GD.ZS'] || []).map((h) => ({ period: h.period, value: h.value }));
  const caHist = (historical['IMF_BCA_NGDPD'] || []).map((h) => ({ period: h.period, value: h.value }));

  const expVal = latest['NE.EXP.GNFS.ZS']?.value ?? null;
  const fdiVal = latest['BX.KLT.DINV.WD.GD.ZS']?.value ?? null;
  const caVal = latest['IMF_BCA_NGDPD']?.value ?? null;

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-800 pb-3">
        <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
          <FileText className="h-5 w-5 text-amber-400" />
          Trade & External Sector — {country.name}
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Examine external economic activity, international trade, foreign direct investment, and current account position.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-1 backdrop-blur-md">
          <div className="text-xs text-slate-400 flex items-center justify-between">
            <span>Exports of Goods & Services (% of GDP)</span>
            {latest['NE.EXP.GNFS.ZS'] && <DataSourceBadge source={latest['NE.EXP.GNFS.ZS'].source} sourceUrl={latest['NE.EXP.GNFS.ZS'].sourceUrl} />}
          </div>
          <div className="text-2xl font-bold font-mono text-amber-400">
            {expVal !== null ? `${expVal.toFixed(2)}%` : '—'}
          </div>
          <div className="text-[11px] text-slate-500 font-mono">Period: {latest['NE.EXP.GNFS.ZS']?.period || '—'}</div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-1 backdrop-blur-md">
          <div className="text-xs text-slate-400 flex items-center justify-between">
            <span>Foreign Direct Investment, Net Inflows (% GDP)</span>
            {latest['BX.KLT.DINV.WD.GD.ZS'] && <DataSourceBadge source={latest['BX.KLT.DINV.WD.GD.ZS'].source} sourceUrl={latest['BX.KLT.DINV.WD.GD.ZS'].sourceUrl} />}
          </div>
          <div className="text-2xl font-bold font-mono text-cyan-400">
            {fdiVal !== null ? `${fdiVal.toFixed(2)}%` : '—'}
          </div>
          <div className="text-[11px] text-slate-500 font-mono">Period: {latest['BX.KLT.DINV.WD.GD.ZS']?.period || '—'}</div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-1 backdrop-blur-md">
          <div className="text-xs text-slate-400 flex items-center justify-between">
            <span>Current Account Balance (% of GDP)</span>
            {latest['IMF_BCA_NGDPD'] && <DataSourceBadge source={latest['IMF_BCA_NGDPD'].source} sourceUrl={latest['IMF_BCA_NGDPD'].sourceUrl} />}
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-400">
            {caVal !== null ? `${caVal >= 0 ? '+' : ''}${caVal.toFixed(2)}%` : '—'}
          </div>
          <div className="text-[11px] text-slate-500 font-mono">Period: {latest['IMF_BCA_NGDPD']?.period || '—'}</div>
        </div>
      </div>

      {/* Trade Charts */}
      <div className="grid gap-6 lg:grid-cols-3">
        <ChartCard
          title="Exports of Goods & Services (% of GDP)"
          description="Total export revenue relative to total domestic economic output."
          sourceName="World Bank WDI"
          sourceUrl="https://data.worldbank.org"
          tableData={exportsHist}
          tableColumns={[
            { key: 'period', label: 'Year' },
            { key: 'value', label: 'Exports (% GDP)' },
          ]}
        >
          <EconomicLineChart data={exportsHist} color="#f59e0b" unit="% of GDP" />
        </ChartCard>

        <ChartCard
          title="Foreign Direct Investment (FDI) Net Inflows"
          description="Net foreign equity capital investments into domestic enterprises."
          sourceName="World Bank WDI"
          sourceUrl="https://data.worldbank.org"
          tableData={fdiHist}
          tableColumns={[
            { key: 'period', label: 'Year' },
            { key: 'value', label: 'FDI (% GDP)' },
          ]}
        >
          <EconomicLineChart data={fdiHist} color="#06b6d4" unit="% of GDP" />
        </ChartCard>

        <ChartCard
          title="Current Account Balance (% of GDP)"
          description="Sum of net trade, net primary income, and net current transfers."
          sourceName="IMF WEO DataMapper"
          sourceUrl="https://www.imf.org"
          tableData={caHist}
          tableColumns={[
            { key: 'period', label: 'Year' },
            { key: 'value', label: 'Current Account (%)' },
          ]}
        >
          <EconomicLineChart data={caHist} color="#10b981" unit="% of GDP" />
        </ChartCard>
      </div>
    </div>
  );
}
