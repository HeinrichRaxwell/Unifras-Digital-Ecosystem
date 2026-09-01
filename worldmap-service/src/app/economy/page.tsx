import Link from 'next/link';
import { BarChart3, ArrowUpRight } from 'lucide-react';

export default function MacroeconomyPage() {
  const topCountries = [
    { iso3: 'IDN', name: 'Indonesia', gdp: '$1.37 Trillion', growth: '5.05%', inflation: '2.13%', debt: '39.1%' },
    { iso3: 'USA', name: 'United States', gdp: '$27.36 Trillion', growth: '2.50%', inflation: '2.97%', debt: '122.3%' },
    { iso3: 'DEU', name: 'Germany', gdp: '$4.46 Trillion', growth: '-0.30%', inflation: '2.30%', debt: '63.6%' },
    { iso3: 'GBR', name: 'United Kingdom', gdp: '$3.34 Trillion', growth: '0.10%', inflation: '2.40%', debt: '100.0%' },
    { iso3: 'JPN', name: 'Japan', gdp: '$4.21 Trillion', growth: '1.90%', inflation: '2.80%', debt: '254.6%' },
    { iso3: 'CHN', name: 'China', gdp: '$17.79 Trillion', growth: '5.20%', inflation: '0.20%', debt: '83.6%' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-cyan-400" />
            <h1 className="text-lg font-bold text-slate-100 font-sans">Verified Macroeconomic Indicators Engine</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Real World Bank WDI and IMF World Economic Outlook (WEO) macroeconomic observations.
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
        <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">
          Major Economies Macro Snapshot
        </h2>

        <div className="overflow-x-auto rounded-lg border border-slate-800/80 bg-slate-950 font-mono text-xs">
          <table className="w-full text-left">
            <thead className="border-b border-slate-800 bg-slate-950 text-slate-400 uppercase text-[11px]">
              <tr>
                <th className="px-4 py-3">Country Entity</th>
                <th className="px-4 py-3 text-right">Nominal GDP</th>
                <th className="px-4 py-3 text-right">Real GDP Growth</th>
                <th className="px-4 py-3 text-right">CPI Inflation</th>
                <th className="px-4 py-3 text-right">Govt Debt (% GDP)</th>
                <th className="px-4 py-3">Profile Link</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {topCountries.map((c) => (
                <tr key={c.iso3} className="hover:bg-slate-900/60">
                  <td className="px-4 py-3 font-sans font-bold text-slate-100">{c.name} ({c.iso3})</td>
                  <td className="px-4 py-3 text-right text-slate-200">{c.gdp}</td>
                  <td className="px-4 py-3 text-right font-bold text-emerald-400">{c.growth}</td>
                  <td className="px-4 py-3 text-right font-bold text-cyan-400">{c.inflation}</td>
                  <td className="px-4 py-3 text-right text-amber-400">{c.debt}</td>
                  <td className="px-4 py-3 font-sans">
                    <Link href={`/countries/${c.iso3}`} className="inline-flex items-center gap-1 text-cyan-400 hover:underline">
                      Country Overview <ArrowUpRight className="h-3 w-3" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
