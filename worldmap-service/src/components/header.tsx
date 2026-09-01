'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Globe, GitCompare, RefreshCw, Calendar, Database, Sparkles } from 'lucide-react';
import { useState } from 'react';

export function Header() {
  const pathname = usePathname();
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatusMsg, setSyncStatusMsg] = useState<string | null>(null);

  const handleManualSync = async () => {
    const secret = prompt('Enter Admin Sync Secret to trigger data refresh:');
    if (!secret) return;

    setIsSyncing(true);
    setSyncStatusMsg('Syncing data from World Bank & IMF...');

    try {
      const res = await fetch('/api/sync', {
        method: 'POST',
        headers: {
          'x-sync-secret': secret,
        },
      });

      const data = await res.json();
      if (!res.ok) {
        alert(`Sync failed: ${data.error}`);
        setSyncStatusMsg(null);
      } else {
        alert(`✅ Sync complete! ${data.total_records_upserted} records updated.`);
        setSyncStatusMsg(`Sync completed successfully (${data.total_records_upserted} records).`);
        window.location.reload();
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      alert(`Sync error: ${msg}`);
      setSyncStatusMsg(null);
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800 bg-slate-950/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 shadow-lg shadow-cyan-500/20 group-hover:scale-105 transition-transform">
            <Globe className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
              World Economy Map
              <span className="rounded-full bg-cyan-500/10 px-2 py-0.5 text-xs font-medium text-cyan-400 border border-cyan-500/20">
                Official Macro Data
              </span>
            </h1>
            <p className="text-xs text-slate-400">World Bank WDI & IMF WEO Macroeconomic Monitor</p>
          </div>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-3 text-xs font-medium">
          <Link
            href="/"
            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition-colors ${
              pathname === '/'
                ? 'bg-slate-800 text-cyan-400'
                : 'text-slate-300 hover:bg-slate-800/50 hover:text-white'
            }`}
          >
            <Globe className="h-3.5 w-3.5" />
            <span>Map</span>
          </Link>

          <Link
            href="/compare"
            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition-colors ${
              pathname === '/compare'
                ? 'bg-slate-800 text-cyan-400'
                : 'text-slate-300 hover:bg-slate-800/50 hover:text-white'
            }`}
          >
            <GitCompare className="h-3.5 w-3.5" />
            <span>Compare</span>
          </Link>

          <Link
            href="/calendar"
            className={`hidden md:flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition-colors ${
              pathname === '/calendar'
                ? 'bg-slate-800 text-cyan-400'
                : 'text-slate-300 hover:bg-slate-800/50 hover:text-white'
            }`}
          >
            <Calendar className="h-3.5 w-3.5" />
            <span>Calendar</span>
          </Link>

          <Link
            href="/data-sources"
            className={`hidden md:flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition-colors ${
              pathname === '/data-sources'
                ? 'bg-slate-800 text-cyan-400'
                : 'text-slate-300 hover:bg-slate-800/50 hover:text-white'
            }`}
          >
            <Database className="h-3.5 w-3.5" />
            <span>Sources</span>
          </Link>

          <Link
            href="/pricing"
            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition-colors ${
              pathname === '/pricing'
                ? 'bg-slate-800 text-cyan-400'
                : 'text-slate-300 hover:bg-slate-800/50 hover:text-white'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-400" />
            <span>Pricing</span>
          </Link>

          <button
            onClick={handleManualSync}
            disabled={isSyncing}
            className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-slate-200 hover:bg-slate-800 hover:text-white transition-all disabled:opacity-50"
            title="Trigger Admin Data Sync"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-cyan-400 ${isSyncing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Sync</span>
          </button>
        </nav>
      </div>
      {syncStatusMsg && (
        <div className="bg-cyan-950/60 border-t border-cyan-800/50 px-4 py-1.5 text-center text-xs font-medium text-cyan-300">
          {syncStatusMsg}
        </div>
      )}
    </header>
  );
}
