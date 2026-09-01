'use client';

import { INITIAL_INDICATORS, ExtendedIndicatorRecord } from '@/lib/indicators/catalog';
import { Layers } from 'lucide-react';

interface IndicatorSelectorProps {
  selectedCode: string;
  onSelect: (code: string) => void;
}

export function IndicatorSelector({ selectedCode, onSelect }: IndicatorSelectorProps) {
  const categories: Array<ExtendedIndicatorRecord['category']> = [
    'Macroeconomic',
    'Trade & Investment',
    'Labor & Social',
    'Fiscal & Debt',
  ];

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 backdrop-blur-md">
      <div className="mb-3 flex items-center gap-2 border-b border-slate-800 pb-2">
        <Layers className="h-4 w-4 text-cyan-400" />
        <h2 className="text-sm font-semibold tracking-wide text-slate-200 uppercase">
          Select Economic Indicator
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map((category) => {
          const indicatorsInCategory = INITIAL_INDICATORS.filter((ind) => ind.category === category);
          return (
            <div key={category} className="space-y-1.5">
              <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                {category}
              </h3>
              <div className="space-y-1">
                {indicatorsInCategory.map((ind) => {
                  const isSelected = ind.code === selectedCode;
                  return (
                    <button
                      key={ind.code}
                      onClick={() => onSelect(ind.code)}
                      className={`w-full text-left rounded-lg px-3 py-2 text-xs transition-all flex items-center justify-between border ${
                        isSelected
                          ? 'border-cyan-500/50 bg-cyan-500/10 text-cyan-300 font-semibold shadow-sm shadow-cyan-500/10'
                          : 'border-transparent text-slate-300 hover:border-slate-700 hover:bg-slate-800/60'
                      }`}
                    >
                      <span className="truncate pr-2">{ind.name}</span>
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-medium ${
                          ind.source === 'World Bank'
                            ? 'bg-blue-950 text-blue-400 border border-blue-800/50'
                            : 'bg-emerald-950 text-emerald-400 border border-emerald-800/50'
                        }`}
                      >
                        {ind.source === 'World Bank' ? 'WB' : 'IMF'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
