import Link from 'next/link';
import { runSourceHealthAudit } from '@/lib/intelligence/source-health';
import { Activity, ShieldCheck, RefreshCw, AlertTriangle } from 'lucide-react';

export const revalidate = 0; // Live admin check

export default async function AdminSourcesHealthPage() {
  const auditResults = await runSourceHealthAudit();

  const totalSources = auditResults.length;
  const healthySources = auditResults.filter((s) => s.is_healthy).length;
  const avgLatency = Math.round(auditResults.reduce((acc, s) => acc + s.latency_ms, 0) / (totalSources || 1));

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-cyan-400" />
            <h1 className="text-lg font-bold text-slate-100 font-sans">Admin Live Source Health & Latency Monitor</h1>
            <span className="rounded bg-cyan-950 px-2 py-0.5 text-[10px] font-mono font-bold text-cyan-300 border border-cyan-800/60">
              OPERATIONAL METRICS
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Real-time HTTP health, latency benchmarks, and payload validation audit across all configured feed ingestion workers.
          </p>
        </div>

        <Link
          href="/admin/sources"
          className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-cyan-500 transition-colors"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Re-run Audit
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-1">
          <div className="text-xs text-slate-400">Total Configured Sources</div>
          <div className="text-2xl font-black text-slate-100 font-mono">{totalSources}</div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-1">
          <div className="text-xs text-slate-400">Healthy Endpoints</div>
          <div className="text-2xl font-black text-emerald-400 font-mono">{healthySources} / {totalSources}</div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-1">
          <div className="text-xs text-slate-400">Average Response Latency</div>
          <div className="text-2xl font-black text-cyan-400 font-mono">{avgLatency} ms</div>
        </div>
      </div>

      {/* Health Audit Table */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
        <div className="overflow-x-auto rounded-lg border border-slate-800/80 bg-slate-950 font-mono text-xs">
          <table className="w-full text-left">
            <thead className="border-b border-slate-800 bg-slate-950 text-slate-400 uppercase text-[11px]">
              <tr>
                <th className="px-4 py-3">Source Name</th>
                <th className="px-4 py-3">Feed URL</th>
                <th className="px-4 py-3">Last Status</th>
                <th className="px-4 py-3 text-right">Latency</th>
                <th className="px-4 py-3 text-right">Fetched</th>
                <th className="px-4 py-3 text-right">Rejected</th>
                <th className="px-4 py-3">Error / Health Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {auditResults.map((res) => (
                <tr key={res.source_id} className="hover:bg-slate-900/60">
                  <td className="px-4 py-3 font-sans font-bold text-slate-100">{res.source_name}</td>
                  <td className="px-4 py-3 text-slate-400 text-[11px] truncate max-w-[200px]">{res.feed_url}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                      res.last_status === 200 ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/60' : 'bg-rose-950 text-rose-300 border border-rose-800/60'
                    }`}>
                      HTTP {res.last_status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right text-cyan-400">{res.latency_ms} ms</td>
                  <td className="px-4 py-3 text-right font-bold text-slate-200">{res.records_fetched}</td>
                  <td className="px-4 py-3 text-right text-slate-400">{res.records_rejected}</td>
                  <td className="px-4 py-3">
                    {res.is_healthy ? (
                      <span className="text-emerald-400 font-bold flex items-center gap-1">
                        <ShieldCheck className="h-3.5 w-3.5" /> Healthy
                      </span>
                    ) : (
                      <span className="text-rose-400 font-bold flex items-center gap-1">
                        <AlertTriangle className="h-3.5 w-3.5" /> {res.error_message}
                      </span>
                    )}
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
