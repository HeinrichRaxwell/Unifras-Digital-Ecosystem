'use client';

import { useState } from 'react';
import { GlobeMapWrapper } from './globe-map-wrapper';
import { FlatMap, MapMarkerItem } from './flat-map';
import { MapLayerPanel } from './map-layer-panel';
import { Globe, Map as MapIcon, ShieldCheck } from 'lucide-react';

interface MapViewControllerProps {
  markers?: MapMarkerItem[];
  onCountrySelect?: (iso3: string) => void;
}

export function MapViewController({ markers = [], onCountrySelect }: MapViewControllerProps) {
  const [mapMode, setMapMode] = useState<'3d' | 'flat'>('3d');
  const [activeLayerIds, setActiveLayerIds] = useState<string[]>([
    'layer-stock-exchanges',
    'layer-financial-centers',
    'layer-central-banks',
    'layer-chokepoints',
  ]);
  const [dayNightMode, setDayNightMode] = useState<boolean>(true);

  const handleToggleLayer = (id: string) => {
    setActiveLayerIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const globeMarkers = markers.map((m) => ({
    id: m.id,
    lat: m.lat,
    lng: m.lng,
    title: m.title,
    category: m.category,
    countryIso3: m.countryIso3,
    color: m.category === 'Central Banks' ? '#06b6d4' : m.category === 'Inflation' ? '#f43f5e' : '#38bdf8',
    size: 0.4,
  }));

  return (
    <div className="space-y-4">
      {/* Control Switcher Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-slate-800 bg-slate-900/90 p-3 backdrop-blur-md">
        {/* Mode Toggle (Globe vs Flat) */}
        <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950 p-1">
          <button
            onClick={() => setMapMode('3d')}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-bold transition-colors ${
              mapMode === '3d' ? 'bg-cyan-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Globe className="h-3.5 w-3.5" /> 3D Globe
          </button>
          <button
            onClick={() => setMapMode('flat')}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-bold transition-colors ${
              mapMode === 'flat' ? 'bg-cyan-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <MapIcon className="h-3.5 w-3.5" /> Flat WebGL Map
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          <span>Active Layers: <strong>{activeLayerIds.length} Selected</strong></span>
        </div>
      </div>

      {/* Render Map Container with Layer Control Overlay */}
      <div className="relative rounded-xl border border-slate-800 overflow-hidden bg-slate-950">
        <MapLayerPanel
          activeLayerIds={activeLayerIds}
          onToggleLayer={handleToggleLayer}
          dayNightMode={dayNightMode}
          onToggleDayNight={() => setDayNightMode(!dayNightMode)}
        />

        {mapMode === '3d' ? (
          <GlobeMapWrapper
            markers={globeMarkers}
            height={580}
            onCountrySelect={onCountrySelect}
          />
        ) : (
          <FlatMap
            markers={markers}
            activeLayerId={activeLayerIds[0]}
            onCountryClick={onCountrySelect}
            height={580}
          />
        )}
      </div>
    </div>
  );
}
