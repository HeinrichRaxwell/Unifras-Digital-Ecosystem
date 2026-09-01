'use client';

import React, { useState } from 'react';
import { Download, Maximize2, Minimize2, Table, LineChart } from 'lucide-react';
import { DataSourceBadge } from '@/components/data-trust-layer';

interface ChartCardProps {
  title: string;
  description?: string;
  unit?: string;
  periodLabel?: string;
  sourceName?: string;
  sourceUrl?: string;
  children: React.ReactNode;
  tableData?: Array<Record<string, unknown>>;
  tableColumns?: Array<{ key: string; label: string }>;
  onExportCsv?: () => void;
}

export function ChartCard({
  title,
  description,
  unit,
  periodLabel,
  sourceName,
  sourceUrl,
  children,
  tableData,
  tableColumns,
  onExportCsv,
}: ChartCardProps) {
  const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart');
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div
      className={`rounded-xl border border-slate-800 bg-slate-900/80 p-5 backdrop-blur-md flex flex-col justify-between transition-all ${
        isExpanded ? 'fixed inset-4 z-50 overflow-y-auto bg-slate-950 shadow-2xl border-cyan-500' : ''
      }`}
    >
      <div className="space-y-4">
        {/* Card Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-slate-800/80 pb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              {title}
              {unit && <span className="text-[11px] font-mono font-normal text-cyan-400">({unit})</span>}
            </h3>
            {description && <p className="text-xs text-slate-400 mt-0.5">{description}</p>}
          </div>

          <div className="flex items-center gap-2 text-xs">
            {tableData && tableData.length > 0 && (
              <button
                onClick={() => setViewMode(viewMode === 'chart' ? 'table' : 'chart')}
                className={`rounded px-2.5 py-1 font-medium border transition-colors ${
                  viewMode === 'table'
                    ? 'bg-cyan-600 text-white border-cyan-500 font-bold'
                    : 'border-slate-700 bg-slate-800 text-slate-300 hover:text-white'
                }`}
              >
                {viewMode === 'chart' ? (
                  <span className="flex items-center gap-1">
                    <Table className="h-3.5 w-3.5" /> Table
                  </span>
                ) : (
                  <span className="flex items-center gap-1">
                    <LineChart className="h-3.5 w-3.5" /> Chart
                  </span>
                )}
              </button>
            )}

            {onExportCsv && (
              <button
                onClick={onExportCsv}
                className="rounded p-1 border border-slate-700 bg-slate-800 text-slate-400 hover:text-cyan-300"
                title="Export CSV"
              >
                <Download className="h-3.5 w-3.5" />
              </button>
            )}

            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="rounded p-1 border border-slate-700 bg-slate-800 text-slate-400 hover:text-cyan-300"
              title={isExpanded ? 'Collapse' : 'Fullscreen'}
            >
              {isExpanded ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>

        {/* Content Body (Chart or Table) */}
        {viewMode === 'chart' ? (
          <div className="min-h-[220px] w-full">{children}</div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-slate-800 max-h-[300px]">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="border-b border-slate-800 bg-slate-950 text-slate-400 uppercase tracking-wider font-mono">
                <tr>
                  {tableColumns?.map((col) => (
                    <th key={col.key} className="px-3 py-2">
                      {col.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50 font-mono text-[11px]">
                {tableData?.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/40">
                    {tableColumns?.map((col) => (
                      <td key={col.key} className="px-3 py-2">
                        {row[col.key] !== undefined && row[col.key] !== null ? String(row[col.key]) : '—'}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Source & Period Footer */}
      <div className="mt-4 pt-2 border-t border-slate-800/60 flex items-center justify-between text-[10px] text-slate-500 font-mono">
        <div>Period: {periodLabel || 'Latest Releases'}</div>
        {sourceName && <DataSourceBadge source={sourceName} sourceUrl={sourceUrl} />}
      </div>
    </div>
  );
}
