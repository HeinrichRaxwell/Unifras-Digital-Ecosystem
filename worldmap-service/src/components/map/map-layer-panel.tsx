'use client';

import { useState } from 'react';
import { MAP_LAYER_REGISTRY } from '@/lib/map/layer-registry';
import { Search, ChevronDown, Check, Info, Lock } from 'lucide-react';

interface MapLayerPanelProps {
  activeLayerIds: string[];
  onToggleLayer: (id: string) => void;
  dayNightMode: boolean;
  onToggleDayNight: () => void;
}

export function MapLayerPanel({
  activeLayerIds,
  onToggleLayer,
  dayNightMode,
  onToggleDayNight,
}: MapLayerPanelProps) {
  const [isOpen, setIsOpen] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredLayers = MAP_LAYER_REGISTRY.filter((l) =>
    l.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    l.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="absolute top-4 left-4 z-30 w-64 rounded-xl border border-slate-800 bg-slate-950/95 backdrop-blur-xl shadow-2xl overflow-hidden font-sans text-xs">
      {/* Header Bar */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-3 py-2.5 bg-slate-900/90 border-b border-slate-800 text-slate-100 font-bold hover:bg-slate-800/90 transition-colors font-mono"
      >
        <span className="flex items-center gap-2">
          <span>LAYERS</span>
          <span className="rounded bg-cyan-950 px-1.5 py-0.5 text-[10px] font-bold text-cyan-300 border border-cyan-800/60">
            {activeLayerIds.length} ACTIVE
          </span>
        </span>
        <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="p-2 space-y-2 max-h-[420px] overflow-y-auto no-scrollbar">
          {/* Search Box */}
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search layers..."
              className="w-full rounded-lg border border-slate-800 bg-slate-900/90 pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:border-cyan-500 focus:outline-none font-mono"
            />
          </div>

          {/* Layer List */}
          <div className="space-y-1 pt-1 font-mono">
            {filteredLayers.map((layer) => {
              const isActive = activeLayerIds.includes(layer.id);
              const isLocked = layer.requiresCredentials;

              return (
                <div
                  key={layer.id}
                  onClick={() => !isLocked && onToggleLayer(layer.id)}
                  className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 cursor-pointer transition-colors border ${
                    isActive
                      ? 'border-emerald-900/60 bg-emerald-950/40 text-emerald-200'
                      : 'border-transparent hover:border-slate-800 hover:bg-slate-900/60 text-slate-300'
                  } ${isLocked ? 'opacity-60 cursor-not-allowed' : ''}`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <span className="text-sm">{layer.icon}</span>
                    <span className="font-semibold truncate">{layer.name}</span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {isLocked ? (
                      <span className="text-[10px] text-amber-400 font-bold flex items-center gap-0.5">
                        <Lock className="h-3 w-3" />
                      </span>
                    ) : (
                      <div
                        className={`h-4 w-4 rounded flex items-center justify-center border ${
                          isActive
                            ? 'bg-emerald-600 border-emerald-500 text-white'
                            : 'border-slate-700 bg-slate-900'
                        }`}
                      >
                        {isActive && <Check className="h-3 w-3" />}
                      </div>
                    )}
                    <span className="text-[10px] text-slate-500 hover:text-cyan-400" title={layer.description}>
                      <Info className="h-3 w-3" />
                    </span>
                  </div>
                </div>
              );
            })}

            {/* Day / Night Mode Toggle */}
            <div
              onClick={onToggleDayNight}
              className="flex items-center justify-between rounded-lg px-2.5 py-1.5 cursor-pointer transition-colors border border-slate-800 bg-slate-900/60 text-slate-300 hover:border-cyan-500/50"
            >
              <div className="flex items-center gap-2">
                <span className="text-sm">🌓</span>
                <span className="font-semibold">Day / Night Mode</span>
              </div>
              <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold text-cyan-300">
                {dayNightMode ? 'NIGHT' : 'DAY'}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
