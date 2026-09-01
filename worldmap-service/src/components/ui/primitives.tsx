'use client';

import React from 'react';
import { ShieldCheck, ExternalLink, AlertCircle } from 'lucide-react';
import { calculateFreshness } from '@/lib/intelligence/freshness-monitor';

// 1. Live Dot Indicator
export function LiveDot({ active = true, label = 'LIVE' }: { active?: boolean; label?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-950/80 px-2 py-0.5 text-[10px] font-mono font-bold text-emerald-400 border border-emerald-800/60">
      <span className={`h-1.5 w-1.5 rounded-full bg-emerald-400 ${active ? 'animate-ping' : ''}`} />
      {label}
    </span>
  );
}

// 2. Freshness Chip
export function FreshnessChip({ timestamp }: { timestamp: string }) {
  const fresh = calculateFreshness(timestamp);
  return (
    <span className="text-[10px] font-mono text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
      {fresh.formattedAge}
    </span>
  );
}

// 3. Status Pill
export function StatusPill({ status }: { status: 'released' | 'scheduled' | 'pending' | 'verified' | string }) {
  const isReleased = status.toLowerCase() === 'released' || status.toLowerCase() === 'verified';
  return (
    <span
      className={`rounded px-2 py-0.5 text-[10px] font-mono font-bold uppercase ${
        isReleased
          ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/60'
          : 'bg-amber-950 text-amber-300 border border-amber-800/60'
      }`}
    >
      {status}
    </span>
  );
}

// 4. Source Badge
export function SourceBadge({ name, url }: { name: string; url?: string }) {
  if (url) {
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 text-[11px] font-mono text-cyan-400 hover:underline"
      >
        <span>{name}</span>
        <ExternalLink className="h-3 w-3 opacity-70" />
      </a>
    );
  }
  return <span className="text-[11px] font-mono text-slate-400">{name}</span>;
}

// 5. Category Filter Chip
export function CategoryFilterChip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-lg px-2.5 py-1 text-xs font-semibold font-mono transition-colors border ${
        active
          ? 'bg-cyan-600 border-cyan-500 text-white shadow'
          : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700 hover:text-slate-200'
      }`}
    >
      {label}
    </button>
  );
}

// 6. Compact Feed Card (Requested by USER)
export function CompactFeedCard({
  title,
  sourceName,
  sourceUrl,
  publishedAt,
  category,
  countryEntities = [],
}: {
  title: string;
  sourceName: string;
  sourceUrl: string;
  publishedAt: string;
  category: string;
  countryEntities?: string[];
}) {
  const fresh = calculateFreshness(publishedAt);

  return (
    <div className="group rounded-lg border border-slate-800 bg-slate-950/90 p-3 hover:border-cyan-500/60 hover:bg-slate-900/90 transition-all flex flex-col justify-between space-y-2">
      <div className="space-y-1">
        <div className="flex items-center justify-between text-[10px] font-mono">
          <span className="font-bold text-cyan-400 uppercase tracking-wider">{category}</span>
          <span className="text-slate-400">{fresh.formattedAge}</span>
        </div>
        <h4 className="font-bold text-slate-100 text-xs leading-snug line-clamp-2 group-hover:text-cyan-200">
          {title}
        </h4>
      </div>

      <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono pt-1.5 border-t border-slate-800/60">
        <SourceBadge name={sourceName} url={sourceUrl} />
        {countryEntities.length > 0 && (
          <span className="text-cyan-300 font-bold">{countryEntities.join(', ')}</span>
        )}
      </div>
    </div>
  );
}

// 7. Intelligence Card
export function IntelligenceCard({
  title,
  subtitle,
  children,
  badge,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  badge?: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-4 shadow-xl">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div>
          <h3 className="font-bold text-slate-100 text-sm font-sans">{title}</h3>
          {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
        </div>
        {badge}
      </div>
      {children}
    </div>
  );
}

// 8. Evidence Footer
export function EvidenceFooter({ sourceName, sourceUrl }: { sourceName: string; sourceUrl: string }) {
  return (
    <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 border-t border-slate-800/60 pt-2">
      <span className="flex items-center gap-1">
        <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
        Verified Source: <strong className="text-slate-200">{sourceName}</strong>
      </span>
      <a href={sourceUrl} target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:underline">
        Direct Evidence URL ↗
      </a>
    </div>
  );
}

// 9. Empty State
export function EmptyState({ message, actionLabel, onAction }: { message: string; actionLabel?: string; onAction?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-slate-800 bg-slate-950/60 p-8 text-center space-y-3">
      <AlertCircle className="h-8 w-8 text-slate-500" />
      <h4 className="text-sm font-bold text-slate-200">{message}</h4>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="rounded-lg bg-cyan-600 px-4 py-2 text-xs font-bold text-white hover:bg-cyan-500"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

// 10. Loading Skeleton
export function LoadingSkeleton({ height = 'h-32' }: { height?: string }) {
  return <div className={`w-full animate-pulse rounded-xl bg-slate-900/60 border border-slate-800 ${height}`} />;
}
