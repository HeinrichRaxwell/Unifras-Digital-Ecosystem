import { Header } from '@/components/header';
import Link from 'next/link';
import { History, RefreshCw, Database } from 'lucide-react';
import { supabaseClient } from '@/lib/supabase/client';
import { formatDate } from '@/lib/formatting';

export const metadata = {
  title: 'Data Update Log & Release History | World Economy Map',
  description: 'Historical data ingestion changelog, revision logs, and pipeline execution logs for World Bank and IMF releases.',
};

export default async function DataChangelogPage() {
  const { data: runs } = await supabaseClient
    .from('sync_runs')
    .select('*')
    .order('started_at', { ascending: false })
    .limit(15);

  const syncLogs = runs || [];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      <Header />

      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-8">
        <div className="border-b border-slate-800 pb-6 space-y-2">
          <h1 className="text-3xl font-extrabold text-slate-100 flex items-center gap-3">
            <History className="h-8 w-8 text-cyan-400" />
            Data Changelog & Ingestion History
          </h1>
          <p className="text-xs text-slate-400">
            Audit trail tracking automated data ingestion runs, institutional updates, and record upserts.
          </p>
        </div>

        {/* Sync Logs Timeline */}
        <div className="space-y-4">
          <h2 className="text-sm font-bold text-slate-200 flex items-center gap-2">
            <RefreshCw className="h-4 w-4 text-purple-400" />
            Recent Ingestion Pipeline Executions
          </h2>

          <div className="space-y-3 font-mono text-xs">
            {syncLogs.length > 0 ? (
              syncLogs.map((log) => (
                <div
                  key={log.id}
                  className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-2 backdrop-blur-md"
                >
                  <div className="flex items-center justify-between font-sans">
                    <span className="font-bold text-slate-200 flex items-center gap-2">
                      <Database className="h-4 w-4 text-cyan-400" />
                      {log.source} Data Sync Log #{log.id}
                    </span>
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
                        log.status === 'success'
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/50'
                          : 'bg-red-950 text-red-300 border border-red-800/50'
                      }`}
                    >
                      {log.status.toUpperCase()}
                    </span>
                  </div>

                  <div className="grid gap-2 sm:grid-cols-3 text-[11px] text-slate-400 pt-1">
                    <div>Started: {formatDate(log.started_at)}</div>
                    <div>Finished: {log.finished_at ? formatDate(log.finished_at) : 'In progress'}</div>
                    <div className="text-emerald-400 font-semibold">
                      Upserted: {log.records_upserted?.toLocaleString() || 0}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-6 text-center text-xs text-slate-500 font-sans border border-slate-800 rounded-xl">
                No ingestion runs recorded yet. Run `npm run sync:data` to trigger manual sync.
              </div>
            )}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-800 flex justify-between text-xs">
          <Link href="/data-sources" className="text-cyan-400 hover:underline">
            ← View Official Data Sources
          </Link>
          <Link href="/methodology" className="text-cyan-400 hover:underline">
            View Data Methodology →
          </Link>
        </div>
      </main>
    </div>
  );
}
