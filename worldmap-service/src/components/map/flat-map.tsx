'use client';

import { useState } from 'react';
import Link from 'next/link';
import { MAP_LAYER_REGISTRY } from '@/lib/map/layer-registry';

export interface MapMarkerItem {
  id: string;
  title: string;
  lat: number;
  lng: number;
  category: string;
  countryIso3?: string;
  sourceName: string;
  sourceUrl: string;
  timestamp: string;
}

interface FlatMapProps {
  markers?: MapMarkerItem[];
  activeLayerId?: string;
  onCountryClick?: (iso3: string) => void;
  height?: number | string;
}

export function FlatMap({
  markers = [],
  activeLayerId = 'layer-gdp-growth',
  onCountryClick,
  height = 500,
}: FlatMapProps) {
  const [selectedMarker, setSelectedMarker] = useState<MapMarkerItem | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');

  const activeLayer = MAP_LAYER_REGISTRY.find((l) => l.id === activeLayerId) || MAP_LAYER_REGISTRY[0];

  const filteredMarkers = markers.filter(
    (m) =>
      typeof m.lat === 'number' &&
      typeof m.lng === 'number' &&
      (searchTerm === '' || m.title.toLowerCase().includes(searchTerm.toLowerCase()) || m.category.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="relative w-full rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-4 shadow-2xl">
      {/* Top Map Header & Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-800/80 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-cyan-400 animate-pulse" />
            <h3 className="font-bold text-slate-100 text-sm">{activeLayer.name}</h3>
            <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-mono text-cyan-300 uppercase">
              {activeLayer.dataType}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">{activeLayer.description}</p>
        </div>

        {/* Marker Search */}
        <div className="relative">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Filter map signals..."
            className="w-48 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Main Flat Spatial Canvas Representation */}
      <div
        style={{ height: typeof height === 'number' ? `${height}px` : height }}
        className="relative flex flex-col justify-between rounded-lg border border-slate-800/60 bg-slate-900/60 p-4 overflow-y-auto font-mono text-xs"
      >
        {/* Signal Items Container */}
        <div className="space-y-2">
          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider font-mono border-b border-slate-800/60 pb-1">
            Active Verified Spatial Signals ({filteredMarkers.length} items)
          </div>

          {filteredMarkers.length > 0 ? (
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {filteredMarkers.map((marker) => (
                <div
                  key={marker.id}
                  onClick={() => {
                    setSelectedMarker(marker);
                    if (marker.countryIso3 && onCountryClick) onCountryClick(marker.countryIso3);
                  }}
                  className={`cursor-pointer rounded-lg border p-3 transition-colors ${
                    selectedMarker?.id === marker.id
                      ? 'border-cyan-500 bg-cyan-950/40 text-cyan-200'
                      : 'border-slate-800 bg-slate-950/80 text-slate-300 hover:border-slate-700 hover:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] text-slate-400 font-sans">
                    <span className="font-bold text-cyan-400 uppercase font-mono">{marker.category}</span>
                    <span>Lat: {marker.lat.toFixed(2)}, Lng: {marker.lng.toFixed(2)}</span>
                  </div>
                  <div className="font-bold text-slate-100 mt-1 line-clamp-2">{marker.title}</div>
                  <div className="mt-2 flex items-center justify-between text-[10px] text-slate-500 font-sans border-t border-slate-800/40 pt-1.5">
                    <span>{marker.sourceName}</span>
                    {marker.countryIso3 && (
                      <Link href={`/countries/${marker.countryIso3}`} className="text-cyan-400 hover:underline">
                        {marker.countryIso3} →
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center p-8 text-center text-slate-500 space-y-2 font-sans">
              <span className="text-lg">🗺️</span>
              <p className="text-xs">No active verified signals match the current spatial filter.</p>
            </div>
          )}
        </div>

        {/* Selected Marker Detail Modal Box */}
        {selectedMarker && (
          <div className="mt-4 rounded-lg border border-cyan-500/50 bg-slate-950 p-3 font-sans text-xs space-y-2">
            <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
              <span className="font-bold text-cyan-300">{selectedMarker.category} Signal Details</span>
              <button onClick={() => setSelectedMarker(null)} className="text-slate-500 hover:text-slate-300">
                ✕ Close
              </button>
            </div>
            <h4 className="font-bold text-slate-100">{selectedMarker.title}</h4>
            <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-400 pt-1">
              <span>Source: <strong>{selectedMarker.sourceName}</strong></span>
              <a
                href={selectedMarker.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-400 hover:underline"
              >
                Direct Evidence URL ↗
              </a>
            </div>
          </div>
        )}
      </div>

      {/* Map Footer Layer Metadata */}
      <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-400 font-mono border-t border-slate-800/80 pt-2">
        <span>Source: <strong>{activeLayer.source}</strong></span>
        <span>Update Frequency: {activeLayer.freshness}</span>
      </div>
    </div>
  );
}
