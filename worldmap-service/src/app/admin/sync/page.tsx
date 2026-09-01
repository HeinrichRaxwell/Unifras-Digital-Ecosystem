import { Header } from '@/components/header';
import { supabaseClient } from '@/lib/supabase/client';
import { Database, CheckCircle2, XCircle, Clock, AlertTriangle } from 'lucide-react';
import { formatDate } from '@/lib/formatting';

export const metadata = {
  title: 'Admin Sync Monitoring | World Economy Map',
  description: 'Live ingestion runs, statistics, and pipeline health for World Bank and IMF economic indicators.',
};

interface SyncRunRecord {
  id: number;
  source: string;
  started_at: string;
  finished_at: string | null;
  status: string;
  records_upserted: number;
  records_failed: number;
  error_message: string | null;
}

export default async function AdminSyncPage() {
  const { data: runsData } = await supabaseClient
    .from('sync_runs')
    .select('*')
    .order('started_at', { ascending: false })
    .limit(20);

  const runs: SyncRunRecord[] = (runsData || []) as SyncRunRecord[];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      <Header />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-8">
        {/* Header Title */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-800 pb-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2">
              <Database className="h-6 w-6 text-cyan-400" />
              Admin Sync Monitoring
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Historical ingestion statistics and status from World Bank WDI & IMF WEO data pipelines.
            </p>
          </div>
        </div>

        {/* Sync History Table */}
        <div className="space-y-4">
          <h2 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <Clock className="h-4 w-4 text-purple-400" />
            Recent Data Synchronization Runs ({runs.length})
          </h2>

          <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/60 shadow-xl">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="border-b border-slate-800 bg-slate-950 text-slate-400 uppercase tracking-wider font-semibold">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Source</th>
                  <th className="px-4 py-3">Started At</th>
                  <th className="px-4 py-3">Finished At</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Upserted</th>
                  <th className="px-4 py-3 text-right">Failed</th>
                  <th className="px-4 py-3">Error Log</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50 font-mono text-[11px]">
                {runs.length > 0 ? (
                  runs.map((r: SyncRunRecord) => (
                    <tr key={r.id} className="hover:bg-slate-800/40">
                      <td className="px-4 py-3 font-semibold text-slate-400">#{r.id}</td>
                      <td className="px-4 py-3 font-sans">
                        <span
                          className={`inline-block rounded px-2 py-0.5 text-[10px] font-semibold ${
                            r.source === 'World Bank'
                              ? 'bg-blue-950 text-blue-300 border border-blue-800/50'
                              : 'bg-purple-950 text-purple-300 border border-purple-800/50'
                          }`}
                        >
                          {r.source}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-sans text-slate-300">
                        {r.started_at ? formatDate(r.started_at) : 'N/A'}
                      </td>
                      <td className="px-4 py-3 font-sans text-slate-300">
                        {r.finished_at ? formatDate(r.finished_at) : 'In Progress...'}
                      </td>
                      <td className="px-4 py-3 font-sans">
                        {r.status === 'success' ? (
                          <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Success
                          </span>
                        ) : r.status === 'partial' ? (
                          <span className="inline-flex items-center gap-1 text-amber-400 font-semibold">
                            <AlertTriangle className="h-3.5 w-3.5" /> Partial
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-red-400 font-semibold">
                            <XCircle className="h-3.5 w-3.5" /> Failed
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-emerald-400">
                        {r.records_upserted?.toLocaleString() || 0}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-red-400">
                        {r.records_failed?.toLocaleString() || 0}
                      </td>
                      <td className="px-4 py-3 max-w-xs truncate text-slate-400" title={r.error_message || 'Clean execution'}>
                        {r.error_message || '—'}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-slate-400 font-sans">
                      No sync runs recorded yet. Run `npm run sync:data` to trigger initial sync.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
