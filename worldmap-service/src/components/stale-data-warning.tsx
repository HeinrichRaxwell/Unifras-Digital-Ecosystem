import React from 'react';
import { AlertTriangle } from 'lucide-react';

interface StaleDataWarningProps {
  period: number;
  thresholdYears?: number;
}

export function StaleDataWarning({ period, thresholdYears = 2 }: StaleDataWarningProps) {
  const currentYear = new Date().getFullYear();
  const isStale = currentYear - period > thresholdYears;

  if (!isStale) return null;

  return (
    <div className="flex items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-300">
      <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
      <span>
        <strong>Stale Data Warning:</strong> Latest available observation is from <strong>{period}</strong> ({currentYear - period} years old).
      </span>
    </div>
  );
}
