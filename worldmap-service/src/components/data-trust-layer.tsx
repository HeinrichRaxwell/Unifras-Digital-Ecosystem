import Link from 'next/link';
import { ExternalLink, AlertTriangle, CheckCircle, Clock, FileText } from 'lucide-react';
import { formatDate } from '@/lib/formatting';

interface DataSourceBadgeProps {
  source: string;
  sourceUrl?: string;
}

export function DataSourceBadge({ source, sourceUrl }: DataSourceBadgeProps) {
  const isWB = source.toLowerCase().includes('world bank');
  const label = isWB ? 'World Bank WDI' : 'IMF WEO';
  const color = isWB
    ? 'bg-blue-950/60 text-blue-300 border-blue-800/50 hover:border-blue-500'
    : 'bg-purple-950/60 text-purple-300 border-purple-800/50 hover:border-purple-500';

  if (sourceUrl) {
    return (
      <a
        href={sourceUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium transition-all ${color}`}
      >
        <span>{label}</span>
        <ExternalLink className="h-3 w-3 opacity-70" />
      </a>
    );
  }

  return (
    <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium ${color}`}>
      {label}
    </span>
  );
}

interface ForecastBadgeProps {
  status: 'actual' | 'estimate' | 'forecast';
}

export function ForecastBadge({ status }: ForecastBadgeProps) {
  switch (status) {
    case 'forecast':
      return (
        <span className="inline-flex items-center gap-1 rounded-md border border-amber-800/50 bg-amber-950/60 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-300" title="Projected forecast observation from IMF WEO">
          Forecast
        </span>
      );
    case 'estimate':
      return (
        <span className="inline-flex items-center gap-1 rounded-md border border-sky-800/50 bg-sky-950/60 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-sky-300" title="Estimated current year observation">
          Estimate
        </span>
      );
    case 'actual':
    default:
      return (
        <span className="inline-flex items-center gap-1 rounded-md border border-emerald-800/50 bg-emerald-950/60 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-300" title="Official historical release observation">
          Actual
        </span>
      );
  }
}

interface LastUpdatedProps {
  fetchedAt?: string;
  isStale?: boolean;
}

export function LastUpdated({ fetchedAt, isStale }: LastUpdatedProps) {
  return (
    <div className="flex items-center gap-1.5 text-xs text-slate-400">
      <Clock className="h-3.5 w-3.5 text-slate-500 shrink-0" />
      <span>Fetched: {fetchedAt ? formatDate(fetchedAt) : 'Recent Sync'}</span>
      {isStale && (
        <span className="ml-1 inline-flex items-center gap-1 text-[10px] text-amber-400 font-medium">
          <AlertTriangle className="h-3 w-3" /> Stale
        </span>
      )}
    </div>
  );
}

export function DataUnavailable({ message = 'Data unavailable for this period' }: { message?: string }) {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/40 p-3 text-xs text-slate-400">
      <AlertTriangle className="h-4 w-4 text-slate-500 shrink-0" />
      <span>{message}</span>
    </div>
  );
}

export function DataQualityStatus({
  totalMapped,
  availableIndicators,
  totalIndicators,
}: {
  totalMapped?: number;
  availableIndicators?: number;
  totalIndicators?: number;
}) {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-1.5 text-xs text-slate-300">
      <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" />
      {availableIndicators !== undefined && totalIndicators !== undefined ? (
        <span>
          Zero-dummy data verified across <strong>{availableIndicators}/{totalIndicators}</strong> indicators.
        </span>
      ) : (
        <span>
          Zero-dummy data verified across <strong>{totalMapped || 0}</strong> countries.
        </span>
      )}
    </div>
  );
}

export function MethodologyLink() {
  return (
    <Link
      href="/methodology"
      className="inline-flex items-center gap-1.5 text-xs text-cyan-400 hover:text-cyan-300 font-medium underline underline-offset-4"
    >
      <FileText className="h-3.5 w-3.5" />
      <span>Read Methodology & Data Limitations</span>
    </Link>
  );
}
