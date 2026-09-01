import React from 'react';
import { ExternalLink } from 'lucide-react';

interface DataSourceBadgeProps {
  source: string;
  sourceUrl?: string | null;
  fetchedAt?: string | null;
}

export function DataSourceBadge({ source, sourceUrl, fetchedAt }: DataSourceBadgeProps) {
  const isWorldBank = source.toLowerCase().includes('world bank');

  return (
    <div className="inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/90 px-3 py-1.5 text-xs">
      <span className="text-slate-400">Source:</span>
      <span
        className={`font-semibold ${
          isWorldBank ? 'text-blue-400' : 'text-emerald-400'
        }`}
      >
        {source}
      </span>

      {sourceUrl && (
        <a
          href={sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-slate-400 hover:text-cyan-400 transition-colors flex items-center gap-1 ml-1"
          title="Open official API raw endpoint"
        >
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      )}

      {fetchedAt && (
        <span className="text-[11px] text-slate-500 border-l border-slate-800 pl-2">
          Fetched: {new Date(fetchedAt).toLocaleDateString()}
        </span>
      )}
    </div>
  );
}
