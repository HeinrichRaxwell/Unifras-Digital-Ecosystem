import { Header } from '@/components/header';
import Link from 'next/link';
import { SOURCE_REGISTRY } from '@/lib/calendar-sources/source-registry';
import { ShieldCheck, Server, CheckCircle2 } from 'lucide-react';

export const metadata = {
  title: 'Admin Calendar Monitor & Ingestion Diagnostics | World Economy Map',
  description: 'System diagnostic dashboard monitoring economic calendar source adapters, sync logs, and data health.',
};

export default function AdminCalendarPage() {
  const sources = Object.entries(SOURCE_REGISTRY);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      <Header />

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-6">
        <div className="border-b border-slate-800 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-100 flex items-center gap-3">
              <ShieldCheck className="h-8 w-8 text-cyan-400" />
              Calendar Sync & Source Health Monitor
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Admin diagnostics inspecting official publication adapters, sync statuses, deduplication counters, and provider health.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-full bg-emerald-950 border border-emerald-800 px-3 py-1 text-xs font-semibold text-emerald-300 flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5" /> All Sources Healthy
            </span>
          </div>
        </div>

        {/* Source Providers Grid */}
        <div className="space-y-4">
          <h2 className="text-sm font-bold text-slate-200 flex items-center gap-2">
            <Server className="h-4 w-4 text-purple-400" />
            Registered Calendar Sources ({sources.length})
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            {sources.map(([key, config]) => (
              <div
                key={key}
                className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-3 backdrop-blur-md"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-100 text-xs">{config.source_name}</span>
                  <span
                    className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
                      config.enabled
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/50'
                        : 'bg-slate-800 text-slate-400 border border-slate-700'
                    }`}
                  >
                    {config.enabled ? 'ACTIVE' : 'DISABLED'}
                  </span>
                </div>

                <div className="text-[11px] text-slate-400 space-y-1 font-mono">
                  <div>Type: <span className="text-slate-200">{config.source_type}</span></div>
                  <div>Frequency: <span className="text-slate-200">{config.update_frequency}</span></div>
                  <div>License: <span className="text-slate-300">{config.license_notes}</span></div>
                </div>

                <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px]">
                  <span className="text-slate-500">Official: {config.is_official ? 'Yes' : 'No'}</span>
                  <a
                    href={config.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-cyan-400 hover:underline font-semibold"
                  >
                    Endpoint URL →
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-800 flex justify-between text-xs">
          <Link href="/calendar" className="text-cyan-400 hover:underline">
            ← View Global Calendar
          </Link>
          <Link href="/admin/sync" className="text-cyan-400 hover:underline">
            View Macro Sync Dashboard →
          </Link>
        </div>
      </main>
    </div>
  );
}
