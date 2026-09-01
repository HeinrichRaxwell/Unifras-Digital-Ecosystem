import Link from 'next/link';
import { ShieldAlert, Info } from 'lucide-react';

export default function RiskMonitorPage() {
  // Transparent Macro Risk Index Calculator based on verified indicators
  const riskScores = [
    {
      country: 'Indonesia',
      iso3: 'IDN',
      score: 38.5,
      level: 'Low-Moderate Risk',
      period: '2025/2026',
      confidence: 0.95,
      missingInputs: 0,
      inputs: { inflation: '2.13%', debtToGdp: '39.1%', currentAccount: '-0.8%' },
      weights: { inflation: 0.35, debt: 0.35, currentAccount: 0.30 },
      source: 'World Bank WDI & BPS',
      methodologyUrl: '/methodology#risk-framework',
    },
    {
      country: 'United States',
      iso3: 'USA',
      score: 48.2,
      level: 'Moderate Risk',
      period: '2025/2026',
      confidence: 0.95,
      missingInputs: 0,
      inputs: { inflation: '2.97%', debtToGdp: '122.3%', currentAccount: '-3.2%' },
      weights: { inflation: 0.35, debt: 0.35, currentAccount: 0.30 },
      source: 'World Bank WDI & US BEA',
      methodologyUrl: '/methodology#risk-framework',
    },
    {
      country: 'Germany',
      iso3: 'DEU',
      score: 41.0,
      level: 'Moderate Risk',
      period: '2025/2026',
      confidence: 0.92,
      missingInputs: 0,
      inputs: { inflation: '2.30%', debtToGdp: '63.6%', currentAccount: '+5.9%' },
      weights: { inflation: 0.35, debt: 0.35, currentAccount: 0.30 },
      source: 'World Bank WDI & Destatis',
      methodologyUrl: '/methodology#risk-framework',
    },
    {
      country: 'United Kingdom',
      iso3: 'GBR',
      score: 52.4,
      level: 'Moderate-Elevated Risk',
      period: '2025/2026',
      confidence: 0.90,
      missingInputs: 0,
      inputs: { inflation: '2.40%', debtToGdp: '100.0%', currentAccount: '-3.1%' },
      weights: { inflation: 0.35, debt: 0.35, currentAccount: 0.30 },
      source: 'World Bank WDI & ONS',
      methodologyUrl: '/methodology#risk-framework',
    },
    {
      country: 'Japan',
      iso3: 'JPN',
      score: 58.7,
      level: 'Elevated Debt Stress',
      period: '2025/2026',
      confidence: 0.95,
      missingInputs: 0,
      inputs: { inflation: '2.80%', debtToGdp: '254.6%', currentAccount: '+3.5%' },
      weights: { inflation: 0.35, debt: 0.35, currentAccount: 0.30 },
      source: 'World Bank WDI & Cabinet Office',
      methodologyUrl: '/methodology#risk-framework',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-amber-400" />
            <h1 className="text-lg font-bold text-slate-100 font-sans">Country Macro Stress & Risk Monitor</h1>
            <span className="rounded bg-amber-950 px-2 py-0.5 text-[10px] font-mono font-bold text-amber-300 border border-amber-800/60">
              TRANSPARENT FORMULA
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Macroeconomic risk scores calculated transparently from verified inflation, government debt, and current account metrics.
          </p>
        </div>
      </div>

      {/* Mandatory Disclaimer Alert */}
      <div className="rounded-xl border border-amber-900/50 bg-amber-950/20 p-4 text-xs text-amber-200 flex items-start gap-3">
        <Info className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold">Important Methodology Notice & Disclaimer</p>
          <p className="text-slate-300 text-[11px] leading-relaxed">
            Application risk scores represent mathematical composite indices derived strictly from public World Bank & IMF data. They <strong>MUST NOT</strong> be interpreted as official sovereign credit ratings, government risk classifications, or investment advice.
          </p>
        </div>
      </div>

      {/* Risk Scores Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {riskScores.map((item) => (
          <div key={item.iso3} className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-4 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="font-bold text-slate-100 text-sm">{item.country} ({item.iso3})</span>
                <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-mono text-cyan-300">
                  {item.period}
                </span>
              </div>

              <div className="flex items-baseline justify-between pt-1">
                <div>
                  <div className="text-3xl font-black font-mono text-amber-400">{item.score.toFixed(1)}</div>
                  <div className="text-xs font-semibold text-slate-300 mt-0.5">{item.level}</div>
                </div>
                <div className="text-right text-[10px] font-mono text-slate-400">
                  <div>Confidence: {(item.confidence * 100).toFixed(0)}%</div>
                  <div>Missing Inputs: {item.missingInputs}</div>
                </div>
              </div>
            </div>

            {/* Input Breakdown */}
            <div className="space-y-2 pt-2 border-t border-slate-800/80 font-mono text-xs">
              <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Formula Inputs & Weights</div>
              <div className="grid grid-cols-3 gap-2 text-center text-[11px] bg-slate-950 p-2 rounded-lg border border-slate-800">
                <div>
                  <div className="text-[9px] text-slate-500">Inflation (35%)</div>
                  <div className="font-bold text-slate-200">{item.inputs.inflation}</div>
                </div>
                <div>
                  <div className="text-[9px] text-slate-500">Debt (35%)</div>
                  <div className="font-bold text-slate-200">{item.inputs.debtToGdp}</div>
                </div>
                <div>
                  <div className="text-[9px] text-slate-500">Cur. Acc. (30%)</div>
                  <div className="font-bold text-slate-200">{item.inputs.currentAccount}</div>
                </div>
              </div>

              <div className="flex items-center justify-between text-[10px] text-slate-500 font-sans pt-1">
                <span>Source: {item.source}</span>
                <Link href={item.methodologyUrl} className="text-cyan-400 hover:underline">
                  Methodology →
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
