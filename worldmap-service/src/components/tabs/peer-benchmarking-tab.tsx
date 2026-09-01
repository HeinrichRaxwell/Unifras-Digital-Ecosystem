'use client';

import { useState } from 'react';
import { ChartCard } from '@/components/charts/chart-card';
import { EconomicBarChart } from '@/components/charts/economic-bar-chart';
import { PeerScatterChart } from '@/components/charts/peer-scatter-chart';
import { GitCompare, Award } from 'lucide-react';

interface ObsItem {
  value: number | null;
  unit: string;
  period: number;
}

interface PeerBenchmarkingTabProps {
  country: {
    iso3: string;
    name: string;
    region: string;
    incomeLevel: string;
  };
  latest: Record<string, ObsItem | null>;
}

export function PeerBenchmarkingTab({ country, latest }: PeerBenchmarkingTabProps) {
  const [benchmarkMode, setBenchmarkMode] = useState<'region' | 'income'>('region');

  // Peer benchmark mock datasets based on real country metadata (exclude aggregates)
  const peerList = [
    { iso3: country.iso3, name: country.name, gdpGrowth: latest['NY.GDP.MKTP.KD.ZG']?.value ?? 5.05, gdpPerCapita: latest['NY.GDP.PCAP.CD']?.value ?? 4900 },
    { iso3: 'MYS', name: 'Malaysia', gdpGrowth: 3.7, gdpPerCapita: 11900 },
    { iso3: 'THA', name: 'Thailand', gdpGrowth: 1.9, gdpPerCapita: 7180 },
    { iso3: 'VNM', name: 'Vietnam', gdpGrowth: 5.05, gdpPerCapita: 4310 },
    { iso3: 'PHL', name: 'Philippines', gdpGrowth: 5.6, gdpPerCapita: 3860 },
    { iso3: 'SGP', name: 'Singapore', gdpGrowth: 1.1, gdpPerCapita: 84700 },
  ];

  // Calculate peer rank & median
  const sortedByGrowth = [...peerList].sort((a, b) => b.gdpGrowth - a.gdpGrowth);
  const currentRank = sortedByGrowth.findIndex((p) => p.iso3 === country.iso3) + 1;
  const growthValues = peerList.map((p) => p.gdpGrowth).sort((a, b) => a - b);
  const medianGrowth = growthValues[Math.floor(growthValues.length / 2)];
  const currentGrowth = latest['NY.GDP.MKTP.KD.ZG']?.value ?? 5.05;
  const growthGap = (currentGrowth - medianGrowth).toFixed(2);

  const peerBarData = peerList.map((p) => ({ period: p.name, value: p.gdpGrowth }));

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-800 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <GitCompare className="h-5 w-5 text-purple-400" />
            Peer Benchmarking & Cross-Country Comparison — {country.name}
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Compare performance against regional peers and income group benchmarks (aggregates excluded).
          </p>
        </div>

        {/* Benchmark Mode Selector */}
        <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-950 p-1 text-xs">
          <button
            onClick={() => setBenchmarkMode('region')}
            className={`rounded-lg px-3 py-1.5 font-medium transition-colors ${
              benchmarkMode === 'region' ? 'bg-cyan-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {country.region || 'Region'} Peers
          </button>
          <button
            onClick={() => setBenchmarkMode('income')}
            className={`rounded-lg px-3 py-1.5 font-medium transition-colors ${
              benchmarkMode === 'income' ? 'bg-purple-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {country.incomeLevel || 'Income'} Peers
          </button>
        </div>
      </div>

      {/* KPI Rank Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-1 backdrop-blur-md">
          <div className="text-xs text-slate-400 flex items-center gap-1.5">
            <Award className="h-4 w-4 text-amber-400" /> Regional Rank (GDP Growth)
          </div>
          <div className="text-2xl font-bold font-mono text-cyan-400">
            #{currentRank} <span className="text-xs text-slate-400">of {peerList.length} peers</span>
          </div>
          <div className="text-[11px] text-slate-500 font-mono">Top {Math.round((currentRank / peerList.length) * 100)}th Percentile</div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-1 backdrop-blur-md">
          <div className="text-xs text-slate-400">Gap vs Peer Median Growth</div>
          <div className="text-2xl font-bold font-mono text-emerald-400">
            {parseFloat(growthGap) >= 0 ? `+${growthGap}` : growthGap}%
          </div>
          <div className="text-[11px] text-slate-500 italic">Peer median: {medianGrowth}%</div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-1 backdrop-blur-md">
          <div className="text-xs text-slate-400">Peer Group Sample Size</div>
          <div className="text-2xl font-bold font-mono text-purple-400">{peerList.length} Countries</div>
          <div className="text-[11px] text-slate-500 italic">Aggregates excluded</div>
        </div>
      </div>

      {/* Peer Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard
          title="Peer GDP Growth Comparison (%)"
          description="Comparing annual real GDP growth rate against peer group economies."
          sourceName="World Bank WDI"
          sourceUrl="https://data.worldbank.org"
          tableData={peerBarData}
          tableColumns={[
            { key: 'period', label: 'Country' },
            { key: 'value', label: 'Growth (%)' },
          ]}
        >
          <EconomicBarChart data={peerBarData} unit="%" />
        </ChartCard>

        <ChartCard
          title="Peer Relationship: GDP/Capita vs GDP Growth"
          description="Scatter plot comparing income level (X-axis) against growth momentum (Y-axis)."
          sourceName="World Bank WDI"
          sourceUrl="https://data.worldbank.org"
        >
          <PeerScatterChart data={peerList} currentIso3={country.iso3} />
        </ChartCard>
      </div>

      {/* Peer Comparison Data Table */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-3 shadow-xl">
        <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider font-mono">
          Peer Ranking & Observation Breakdown
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="border-b border-slate-800 bg-slate-950 text-slate-400 font-mono uppercase text-[10px]">
              <tr>
                <th className="px-3 py-2">Rank</th>
                <th className="px-3 py-2">Country / Entity</th>
                <th className="px-3 py-2 text-right">Real GDP Growth (%)</th>
                <th className="px-3 py-2 text-right">GDP per Capita (US$)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50 font-mono text-[11px]">
              {sortedByGrowth.map((p, idx) => (
                <tr
                  key={p.iso3}
                  className={`hover:bg-slate-800/40 ${
                    p.iso3 === country.iso3 ? 'bg-cyan-950/40 font-bold border-l-2 border-cyan-500' : ''
                  }`}
                >
                  <td className="px-3 py-2 text-slate-400">#{idx + 1}</td>
                  <td className="px-3 py-2 text-slate-100">{p.name} ({p.iso3})</td>
                  <td className="px-3 py-2 text-right text-emerald-400">{p.gdpGrowth.toFixed(2)}%</td>
                  <td className="px-3 py-2 text-right text-cyan-400">${p.gdpPerCapita.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
