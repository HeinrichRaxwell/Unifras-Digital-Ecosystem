import { Header } from '@/components/header';
import { Database, ShieldCheck, HelpCircle, FileText, Globe, AlertCircle, RefreshCw } from 'lucide-react';
import Link from 'next/link';

export const metadata = {
  title: 'Data Methodology & Limitations | World Economy Map',
  description: 'Official methodology, release schedules, forecast policies, and data limitations for World Economy Map.',
};

export default function MethodologyPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      <Header />

      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-10">
        {/* Page Header */}
        <div className="space-y-3 border-b border-slate-800 pb-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-950/40 px-3 py-1 text-xs font-medium text-cyan-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            Zero Dummy Data Guarantee
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-100 sm:text-4xl">
            Methodology & Data Limitations
          </h1>
          <p className="text-sm text-slate-400 leading-relaxed">
            Transparent documentation on data sources, indicator calculation formulas, sync schedules, forecast classification, and missing data policies enforced across World Economy Map.
          </p>
        </div>

        {/* Section 1: Official Data Sources */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 text-lg font-semibold text-cyan-400">
            <Database className="h-5 w-5" />
            <h2>1. Primary Data Sources</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-2">
              <span className="inline-block rounded bg-blue-950 px-2 py-0.5 text-xs font-semibold text-blue-300 border border-blue-800/50">
                World Bank WDI
              </span>
              <h3 className="font-semibold text-slate-100">World Development Indicators</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Global macroeconomic statistics sourced directly from the World Bank API (`api.worldbank.org/v2`). Includes official national accounts GDP, inflation (CPI), population totals, unemployment rates, exports, and net FDI inflows.
              </p>
              <a
                href="https://datatopics.worldbank.org/world-development-indicators/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block text-xs text-cyan-400 hover:underline pt-1"
              >
                Visit World Bank WDI →
              </a>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-2">
              <span className="inline-block rounded bg-purple-950 px-2 py-0.5 text-xs font-semibold text-purple-300 border border-purple-800/50">
                IMF WEO
              </span>
              <h3 className="font-semibold text-slate-100">World Economic Outlook</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Fiscal and growth projections from the International Monetary Fund DataMapper API (`imf.org/external/datamapper`). Provides gross public debt (% of GDP), current account balances, government net lending, and medium-term growth projections.
              </p>
              <a
                href="https://www.imf.org/en/Publications/WEO"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block text-xs text-purple-400 hover:underline pt-1"
              >
                Visit IMF WEO →
              </a>
            </div>
          </div>
        </section>

        {/* Section 2: Indicator Catalog & Formulas */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 text-lg font-semibold text-cyan-400">
            <FileText className="h-5 w-5" />
            <h2>2. Indicator Definitions & Classification</h2>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/60">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="border-b border-slate-800 bg-slate-950 text-slate-400 uppercase tracking-wider font-semibold">
                <tr>
                  <th className="px-4 py-3">Indicator Name</th>
                  <th className="px-4 py-3">API Code</th>
                  <th className="px-4 py-3">Source</th>
                  <th className="px-4 py-3">Unit</th>
                  <th className="px-4 py-3">Freshness Threshold</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50 font-mono text-[11px]">
                <tr>
                  <td className="px-4 py-2.5 font-sans font-medium text-slate-200">GDP (Current US$)</td>
                  <td className="px-4 py-2.5 text-cyan-400">NY.GDP.MKTP.CD</td>
                  <td className="px-4 py-2.5 font-sans">World Bank</td>
                  <td className="px-4 py-2.5 font-sans">USD</td>
                  <td className="px-4 py-2.5 font-sans">2 years</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-sans font-medium text-slate-200">Real GDP Growth</td>
                  <td className="px-4 py-2.5 text-cyan-400">NY.GDP.MKTP.KD.ZG</td>
                  <td className="px-4 py-2.5 font-sans">World Bank</td>
                  <td className="px-4 py-2.5 font-sans">%</td>
                  <td className="px-4 py-2.5 font-sans">2 years</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-sans font-medium text-slate-200">Inflation Rate (CPI)</td>
                  <td className="px-4 py-2.5 text-cyan-400">FP.CPI.TOTL.ZG</td>
                  <td className="px-4 py-2.5 font-sans">World Bank</td>
                  <td className="px-4 py-2.5 font-sans">%</td>
                  <td className="px-4 py-2.5 font-sans">2 years</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-sans font-medium text-slate-200">Gross Govt Debt</td>
                  <td className="px-4 py-2.5 text-purple-400">IMF_GGXWDG_NGDP</td>
                  <td className="px-4 py-2.5 font-sans">IMF WEO</td>
                  <td className="px-4 py-2.5 font-sans">% of GDP</td>
                  <td className="px-4 py-2.5 font-sans">2 years</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Section 3: Data Integrity Policies */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 text-lg font-semibold text-cyan-400">
            <Globe className="h-5 w-5" />
            <h2>3. Data Integrity & Handling Policies</h2>
          </div>

          <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
            <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-4 space-y-1">
              <h3 className="font-semibold text-slate-100 flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-amber-400" />
                Zero Dummy / Fake Data Guarantee
              </h3>
              <p className="text-slate-400">
                World Economy Map strictly rejects dummy numbers, placeholder values, or mathematical fallback estimations. If an observation for a given country and year is unmeasured by World Bank or IMF, the UI explicitly displays <em>&quot;Data unavailable&quot;</em>.
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-4 space-y-1">
              <h3 className="font-semibold text-slate-100 flex items-center gap-2">
                <RefreshCw className="h-4 w-4 text-cyan-400" />
                Actual vs Estimate vs Forecast Labels
              </h3>
              <p className="text-slate-400">
                Observations for historical release periods are tagged as <span className="text-emerald-300 font-semibold">Actual</span>. Observations for the current calendar year are tagged as <span className="text-sky-300 font-semibold">Estimate</span>. Medium-term projections from IMF WEO are tagged as <span className="text-amber-300 font-semibold">Forecast</span>.
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-4 space-y-1">
              <h3 className="font-semibold text-slate-100 flex items-center gap-2">
                <HelpCircle className="h-4 w-4 text-purple-400" />
                Stale Data Threshold
              </h3>
              <p className="text-slate-400">
                Any indicator observation whose period is older than 2 years relative to the current calendar year is flagged with a <span className="text-amber-400 font-semibold">Stale</span> warning banner to inform analysts of reporting lags in conflict regions or small economies.
              </p>
            </div>
          </div>
        </section>

        {/* Footer Navigation */}
        <div className="border-t border-slate-800 pt-6 flex items-center justify-between text-xs text-slate-400">
          <Link href="/" className="text-cyan-400 hover:underline">
            ← Return to Dashboard
          </Link>
          <div className="flex gap-4">
            <Link href="/privacy" className="hover:underline">Privacy Policy</Link>
            <Link href="/terms" className="hover:underline">Terms & License</Link>
          </div>
        </div>
      </main>
    </div>
  );
}
