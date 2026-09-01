import { VERIFIED_RSS_SOURCES } from '@/lib/intelligence/source-registry';
import { Database } from 'lucide-react';

export default function AdminIngestionPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Database className="h-5 w-5 text-cyan-400" />
            <h1 className="text-lg font-bold text-slate-100 font-sans">Ingestion Workers & Pipeline Monitor</h1>
            <span className="rounded bg-cyan-950 px-2 py-0.5 text-[10px] font-mono font-bold text-cyan-300 border border-cyan-800/60">
              WORKER METRICS
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Configured RSS, Atom, and statistical API ingestion worker polling schedules.
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-4 font-mono text-xs">
        <div className="overflow-x-auto rounded-lg border border-slate-800/80 bg-slate-950">
          <table className="w-full text-left">
            <thead className="border-b border-slate-800 text-slate-400 uppercase text-[11px]">
              <tr>
                <th className="px-4 py-3">Worker ID</th>
                <th className="px-4 py-3">Source Name</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3 text-right">Poll Interval</th>
                <th className="px-4 py-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {VERIFIED_RSS_SOURCES.map((src) => (
                <tr key={src.id} className="hover:bg-slate-900/60">
                  <td className="px-4 py-3 text-cyan-400 font-bold">{src.id}</td>
                  <td className="px-4 py-3 font-sans font-semibold text-slate-100">{src.name}</td>
                  <td className="px-4 py-3 text-slate-300">{src.category}</td>
                  <td className="px-4 py-3 text-right text-slate-400">{src.poll_interval_sec}s</td>
                  <td className="px-4 py-3 text-center">
                    <span className="rounded bg-emerald-950 px-2 py-0.5 text-[10px] font-bold text-emerald-300 border border-emerald-800/60">
                      ACTIVE
                    </span>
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
