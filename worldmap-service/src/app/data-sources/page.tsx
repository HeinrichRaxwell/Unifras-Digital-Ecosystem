import { Header } from '@/components/header';
import Link from 'next/link';
import { Database, ExternalLink, Globe2, Layers, CheckCircle2 } from 'lucide-react';

export const metadata = {
  title: 'Official Data Sources & API Attribution | World Economy Map',
  description: 'Authoritative data sources, API specifications, and license attributions for World Bank WDI and IMF WEO.',
};

export default function DataSourcesPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      <Header />

      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-8">
        {/* Title */}
        <div className="border-b border-slate-800 pb-6 space-y-2">
          <h1 className="text-3xl font-extrabold text-slate-100 flex items-center gap-3">
            <Database className="h-8 w-8 text-cyan-400" />
            Official Data Sources & API Attribution
          </h1>
          <p className="text-xs text-slate-400">
            World Economy Map aggregates official macroeconomic records directly from institutional REST endpoints.
          </p>
        </div>

        {/* Sources Grid */}
        <div className="grid gap-6 sm:grid-cols-2">
          {/* World Bank */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-3 backdrop-blur-md">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-md border border-blue-800/50 bg-blue-950/60 px-2.5 py-1 text-xs font-semibold text-blue-300">
                <Globe2 className="h-3.5 w-3.5" /> World Bank WDI
              </span>
              <span className="text-[11px] font-mono text-slate-400">v2 REST API</span>
            </div>
            <h2 className="text-base font-bold text-slate-100">World Development Indicators (WDI)</h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              Primary global database for GDP (Current US$), Real GDP Growth (%), GDP per Capita, Inflation CPI (%), Population, Unemployment, Exports (% of GDP), and Net FDI Inflows.
            </p>
            <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-400">Update Frequency: Annual / Quarterly</span>
              <a
                href="https://datatopics.worldbank.org/world-development-indicators/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-400 hover:underline flex items-center gap-1 font-semibold"
              >
                API Docs <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>

          {/* IMF WEO */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-3 backdrop-blur-md">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-md border border-purple-800/50 bg-purple-950/60 px-2.5 py-1 text-xs font-semibold text-purple-300">
                <Layers className="h-3.5 w-3.5" /> IMF WEO DataMapper
              </span>
              <span className="text-[11px] font-mono text-slate-400">v1 API</span>
            </div>
            <h2 className="text-base font-bold text-slate-100">World Economic Outlook (WEO)</h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              Provides official 5-year forward macroeconomic projections, Government Gross Debt (% of GDP), Current Account Balance (% of GDP), and IMF inflation forecasts up to 2029.
            </p>
            <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-400">Update Frequency: Semi-Annual (Apr/Oct)</span>
              <a
                href="https://www.imf.org/en/Publications/WEO"
                target="_blank"
                rel="noopener noreferrer"
                className="text-purple-400 hover:underline flex items-center gap-1 font-semibold"
              >
                API Docs <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>

        {/* Quality Guarantees */}
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-5 space-y-3">
          <h3 className="text-sm font-bold text-emerald-300 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" /> Data Integrity & Zero Dummy Data Guarantee
          </h3>
          <ul className="text-xs text-emerald-200/80 space-y-1.5 list-disc list-inside">
            <li>Every observation stores its exact release period, timestamp fetched, status (actual/estimate/forecast), and direct source URL.</li>
            <li>No synthetic numbers, fake random values, or dummy fallbacks are used. Unmeasured periods explicitly output <em>Data unavailable</em>.</li>
          </ul>
        </div>

        <div className="pt-4 border-t border-slate-800">
          <Link href="/methodology" className="text-xs text-cyan-400 hover:underline">
            ← Read Methodology & Indicator Catalog
          </Link>
        </div>
      </main>
    </div>
  );
}
