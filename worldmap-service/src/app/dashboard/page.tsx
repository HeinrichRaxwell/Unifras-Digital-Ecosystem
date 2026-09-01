import Link from 'next/link';
import { LayoutDashboard, Globe, Calendar, Newspaper, TrendingUp, ShieldAlert, ArrowRight } from 'lucide-react';

export default function OperationsDashboardPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-slate-800 pb-3">
        <h1 className="text-lg font-bold text-slate-100 font-sans">Global Intelligence Operations Panel</h1>
        <p className="text-xs text-slate-400 mt-0.5">
          Unified operational command view aggregating macro indicators, news feeds, central bank signals, and risk indexes.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Link href="/map" className="rounded-xl border border-slate-800 bg-slate-900/90 p-5 hover:border-cyan-500 transition-colors space-y-2">
          <div className="flex items-center justify-between text-cyan-400">
            <Globe className="h-6 w-6" />
            <ArrowRight className="h-4 w-4" />
          </div>
          <h2 className="font-bold text-slate-100 text-sm">3D Globe & Flat WebGL Map</h2>
          <p className="text-xs text-slate-400">Interactive spatial intelligence map with multi-layer overlays.</p>
        </Link>

        <Link href="/news" className="rounded-xl border border-slate-800 bg-slate-900/90 p-5 hover:border-cyan-500 transition-colors space-y-2">
          <div className="flex items-center justify-between text-emerald-400">
            <Newspaper className="h-6 w-6" />
            <ArrowRight className="h-4 w-4" />
          </div>
          <h2 className="font-bold text-slate-100 text-sm">Live News Aggregator</h2>
          <p className="text-xs text-slate-400">Standardized RSS feed ingestion from official press portals.</p>
        </Link>

        <Link href="/calendar" className="rounded-xl border border-slate-800 bg-slate-900/90 p-5 hover:border-cyan-500 transition-colors space-y-2">
          <div className="flex items-center justify-between text-cyan-400">
            <Calendar className="h-6 w-6" />
            <ArrowRight className="h-4 w-4" />
          </div>
          <h2 className="font-bold text-slate-100 text-sm">Institutional Calendar</h2>
          <p className="text-xs text-slate-400">Verified official releases with field-level evidence provenance.</p>
        </Link>

        <Link href="/markets" className="rounded-xl border border-slate-800 bg-slate-900/90 p-5 hover:border-cyan-500 transition-colors space-y-2">
          <div className="flex items-center justify-between text-amber-400">
            <TrendingUp className="h-6 w-6" />
            <ArrowRight className="h-4 w-4" />
          </div>
          <h2 className="font-bold text-slate-100 text-sm">Markets & Policy Rates</h2>
          <p className="text-xs text-slate-400">Official central bank interest rates and benchmark indices.</p>
        </Link>

        <Link href="/risk" className="rounded-xl border border-slate-800 bg-slate-900/90 p-5 hover:border-cyan-500 transition-colors space-y-2">
          <div className="flex items-center justify-between text-rose-400">
            <ShieldAlert className="h-6 w-6" />
            <ArrowRight className="h-4 w-4" />
          </div>
          <h2 className="font-bold text-slate-100 text-sm">Country Risk Monitor</h2>
          <p className="text-xs text-slate-400">Transparent macro stress scores with full input weight formulas.</p>
        </Link>

        <Link href="/briefings" className="rounded-xl border border-slate-800 bg-slate-900/90 p-5 hover:border-cyan-500 transition-colors space-y-2">
          <div className="flex items-center justify-between text-purple-400">
            <LayoutDashboard className="h-6 w-6" />
            <ArrowRight className="h-4 w-4" />
          </div>
          <h2 className="font-bold text-slate-100 text-sm">AI Evidence Briefings</h2>
          <p className="text-xs text-slate-400">Synthesized intelligence summaries with evidence citations.</p>
        </Link>
      </div>
    </div>
  );
}
