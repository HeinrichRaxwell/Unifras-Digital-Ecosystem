import Link from 'next/link';
import { getCachedSourceHealthRecords } from '@/lib/intelligence/source-health';
import { Database, ExternalLink, Activity } from 'lucide-react';

export default function SourcesPage() {
  const sources = getCachedSourceHealthRecords();

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Database className="h-5 w-5 text-cyan-400" />
            <h1 className="text-lg font-bold text-slate-100 font-sans">Data Sources, Freshness & Attribution</h1>
            <span className="rounded bg-emerald-950 px-2 py-0.5 text-[10px] font-mono font-bold text-emerald-300 border border-emerald-800/60">
              OPEN VERIFIED STANDARD
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Complete transparency registry of official data publishers, central bank portals, and RSS ingestion endpoints.
          </p>
        </div>

        <Link
          href="/admin/sources"
          className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-950/40 px-3 py-1.5 text-xs font-semibold text-cyan-300 hover:bg-cyan-900/60 transition-colors"
        >
          <Activity className="h-3.5 w-3.5" /> Source Health Dashboard →
        </Link>
      </div>

      {/* Sources Registry Table */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
        <div className="overflow-x-auto rounded-lg border border-slate-800/80 bg-slate-950 font-mono text-xs">
          <table className="w-full text-left">
            <thead className="border-b border-slate-800 bg-slate-950 text-slate-400 uppercase text-[11px]">
              <tr>
                <th className="px-4 py-3">Publisher Institution</th>
                <th className="px-4 py-3">Feed Endpoint</th>
                <th className="px-4 py-3">HTTP Status</th>
                <th className="px-4 py-3 text-right">Latency</th>
                <th className="px-4 py-3 text-right">Records Fetched</th>
                <th className="px-4 py-3 text-center">Health</th>
                <th className="px-4 py-3">Source Attribution</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {sources.map((src) => (
                <tr key={src.source_id} className="hover:bg-slate-900/60">
                  <td className="px-4 py-3 font-sans font-bold text-slate-100">{src.source_name}</td>
                  <td className="px-4 py-3 text-slate-400 text-[11px] truncate max-w-[200px]">{src.feed_url}</td>
                  <td className="px-4 py-3">
                    <span className="rounded bg-emerald-950 px-2 py-0.5 text-[10px] font-bold text-emerald-300 border border-emerald-800/60">
                      HTTP {src.last_status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right text-cyan-400">{src.latency_ms} ms</td>
                  <td className="px-4 py-3 text-right font-bold text-slate-200">{src.records_fetched}</td>
                  <td className="px-4 py-3 text-center">
                    <span className="inline-block h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  </td>
                  <td className="px-4 py-3 font-sans">
                    <a
                      href={src.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-cyan-400 hover:underline text-xs"
                    >
                      Official Site <ExternalLink className="h-3 w-3" />
                    </a>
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
