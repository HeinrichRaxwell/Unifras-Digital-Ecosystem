'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { ExtendedIndicatorRecord } from '@/lib/indicators/catalog';
import { formatEconomicValue } from '@/lib/formatting';
import { ZoomIn, ZoomOut, RotateCcw, Eye, AlertCircle } from 'lucide-react';
import { KineticTextLoader } from '@/components/ui/kinetic-text-loader';

interface LatestDataPoint {
  country_iso3: string;
  period: number;
  value: number | null;
  unit: string;
  source: string;
  source_url: string;
  status: 'actual' | 'estimate' | 'forecast';
  fetched_at: string;
  is_stale: boolean;
}

interface EconomyMapProps {
  indicator: ExtendedIndicatorRecord;
  latestData: LatestDataPoint[];
  selectedIso3?: string;
  onCountrySelect?: (iso3: string) => void;
}

interface GeoFeature {
  type: string;
  properties: Record<string, string | number | null | undefined>;
  geometry: {
    type: string;
    coordinates: number[][][] | number[][][][];
  };
}

export function EconomyMap({
  indicator,
  latestData,
  selectedIso3,
  onCountrySelect,
}: EconomyMapProps) {
  const router = useRouter();
  const [geoFeatures, setGeoFeatures] = useState<GeoFeature[]>([]);
  const [hoveredCountry, setHoveredCountry] = useState<{
    iso3: string;
    name: string;
    dataPoint?: LatestDataPoint;
    x: number;
    y: number;
  } | null>(null);

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // Map ISO3 -> LatestDataPoint
  const dataMap = useMemo(() => {
    const map = new Map<string, LatestDataPoint>();
    for (const d of latestData) {
      map.set(d.country_iso3.toUpperCase(), d);
    }
    return map;
  }, [latestData]);

  // Extract min/max values for color scaling
  const { minVal, maxVal, numericValues } = useMemo(() => {
    const vals: number[] = [];
    for (const d of latestData) {
      if (d.value !== null && d.value !== undefined && !isNaN(d.value)) {
        vals.push(d.value);
      }
    }
    vals.sort((a, b) => a - b);
    return {
      minVal: vals.length > 0 ? vals[0] : 0,
      maxVal: vals.length > 0 ? vals[vals.length - 1] : 1,
      numericValues: vals,
    };
  }, [latestData]);

  // Color generator
  const getCountryColor = (iso3: string) => {
    const dp = dataMap.get(iso3);
    if (!dp || dp.value === null || dp.value === undefined) {
      return '#334155'; // Neutral Slate-700 (Data unavailable)
    }

    const val = dp.value;

    // Handle Deflation / Negative Inflation
    if (indicator.format === 'percent' && val < 0) {
      return '#a855f7'; // Purple-500 for deflation
    }

    if (numericValues.length <= 1 || minVal === maxVal) {
      return '#0284c7'; // Sky-600 default
    }

    const norm = Math.max(0, Math.min(1, (val - minVal) / (maxVal - minVal)));

    if (norm < 0.2) return '#0e7490'; // Cyan-700
    if (norm < 0.4) return '#06b6d4'; // Cyan-500
    if (norm < 0.6) return '#10b981'; // Emerald-500
    if (norm < 0.8) return '#059669'; // Emerald-600
    return '#047857'; // Emerald-700
  };

  useEffect(() => {
    fetch('/world-countries.json')
      .then((res) => res.json())
      .then((data) => {
        if (data && data.features) {
          setGeoFeatures(data.features);
        }
      })
      .catch((err) => console.error('Failed to load world map GeoJSON:', err));
  }, []);

  // Simple Mercator Projection helper
  const projectCoordinates = (lon: number, lat: number) => {
    const width = 1000;
    const height = 500;
    const x = (lon + 180) * (width / 360);
    const latRad = (lat * Math.PI) / 180;
    const mercN = Math.log(Math.tan(Math.PI / 4 + latRad / 2));
    const y = height / 2 - (width * mercN) / (2 * Math.PI);
    return [x, y];
  };

  // Convert GeoJSON geometry polygon coordinates to SVG path string
  const renderPath = (geometry: GeoFeature['geometry']) => {
    if (!geometry || !geometry.coordinates) return '';

    const renderPolygon = (coords: number[][]) => {
      let path = '';
      for (let i = 0; i < coords.length; i++) {
        const [x, y] = projectCoordinates(coords[i][0], coords[i][1]);
        if (isNaN(x) || isNaN(y)) continue;
        path += i === 0 ? `M ${x.toFixed(1)} ${y.toFixed(1)}` : ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
      }
      return path + ' Z';
    };

    if (geometry.type === 'Polygon') {
      return (geometry.coordinates as number[][][]).map((ring: number[][]) => renderPolygon(ring)).join(' ');
    }
    if (geometry.type === 'MultiPolygon') {
      return (geometry.coordinates as number[][][][])
        .map((poly: number[][][]) => poly.map((ring: number[][]) => renderPolygon(ring)).join(' '))
        .join(' ');
    }
    return '';
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      setPan({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleCountryClick = (iso3: string) => {
    if (onCountrySelect) {
      onCountrySelect(iso3);
    } else {
      router.push(`/countries/${iso3}`);
    }
  };

  return (
    <div className="relative w-full overflow-hidden rounded-xl border border-slate-800 bg-slate-950 p-2 shadow-2xl">
      {geoFeatures.length === 0 && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/90 backdrop-blur-sm">
          <KineticTextLoader className="text-cyan-400" />
        </div>
      )}
      {/* Map Header Controls */}
      <div className="absolute top-4 left-4 z-20 flex flex-wrap items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/90 p-2 backdrop-blur-md">
        <button
          onClick={() => setZoom((z) => Math.min(z * 1.3, 5))}
          className="rounded p-1.5 text-slate-300 hover:bg-slate-800 hover:text-cyan-400 transition-colors"
          title="Zoom In"
        >
          <ZoomIn className="h-4 w-4" />
        </button>
        <button
          onClick={() => setZoom((z) => Math.max(z / 1.3, 0.8))}
          className="rounded p-1.5 text-slate-300 hover:bg-slate-800 hover:text-cyan-400 transition-colors"
          title="Zoom Out"
        >
          <ZoomOut className="h-4 w-4" />
        </button>
        <button
          onClick={() => {
            setZoom(1);
            setPan({ x: 0, y: 0 });
          }}
          className="rounded p-1.5 text-slate-300 hover:bg-slate-800 hover:text-cyan-400 transition-colors"
          title="Reset View"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>

      {/* Selected Indicator Label Overlay */}
      <div className="absolute top-4 right-4 z-20 hidden sm:block rounded-lg border border-slate-800 bg-slate-900/90 px-3 py-2 text-right backdrop-blur-md">
        <div className="text-xs font-semibold text-cyan-400">{indicator.name}</div>
        <div className="text-[11px] text-slate-400">
          Source: {indicator.source} ({latestData.length} countries mapped)
        </div>
      </div>

      {/* Map SVG Canvas */}
      <div
        className="w-full cursor-grab active:cursor-grabbing overflow-hidden"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <svg
          viewBox="0 0 1000 500"
          className="w-full h-[450px] sm:h-[550px] select-none transition-transform duration-75"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: 'center center',
          }}
        >
          {/* Ocean Background */}
          <rect width="1000" height="500" fill="#090d16" />

          {/* Graticules / Grid Lines */}
          <g stroke="#1e293b" strokeWidth="0.5" strokeDasharray="3 3">
            <line x1="0" y1="250" x2="1000" y2="250" />
            <line x1="500" y1="0" x2="500" y2="500" />
          </g>

          {/* Country Paths */}
          <g id="countries-layer">
            {geoFeatures.map((feature, idx) => {
              const props = feature.properties;
              const iso3 = (
                (props.ISO_A3 || props.ADM0_A3 || props.ISO_A3_EH || '') as string
              ).toUpperCase();
              const name = (props.NAME || props.ADMIN || 'Unknown Country') as string;
              const dp = dataMap.get(iso3);
              const fillColor = getCountryColor(iso3);
              const isSelected = selectedIso3 === iso3;
              const pathD = renderPath(feature.geometry);

              if (!pathD) return null;

              return (
                <path
                  key={`${iso3}-${idx}`}
                  d={pathD}
                  fill={fillColor}
                  stroke={isSelected ? '#38bdf8' : '#0f172a'}
                  strokeWidth={isSelected ? '1.5' : '0.5'}
                  className="transition-all duration-150 hover:brightness-125 cursor-pointer"
                  onMouseEnter={(e) => {
                    setHoveredCountry({
                      iso3,
                      name,
                      dataPoint: dp,
                      x: e.clientX,
                      y: e.clientY,
                    });
                  }}
                  onMouseLeave={() => setHoveredCountry(null)}
                  onClick={() => iso3 && handleCountryClick(iso3)}
                />
              );
            })}
          </g>
        </svg>
      </div>

      {/* Map Legend */}
      <div className="mt-2 border-t border-slate-800 bg-slate-900/90 p-3 rounded-b-xl flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-2">
          <span className="text-slate-400 font-medium">Color Scale:</span>
          <div className="flex items-center gap-1">
            <div className="h-3 w-6 rounded bg-[#0e7490]" />
            <div className="h-3 w-6 rounded bg-[#06b6d4]" />
            <div className="h-3 w-6 rounded bg-[#10b981]" />
            <div className="h-3 w-6 rounded bg-[#059669]" />
            <div className="h-3 w-6 rounded bg-[#047857]" />
          </div>
          <span className="text-slate-400 font-mono text-[11px]">
            {formatEconomicValue(minVal, indicator.format, indicator.unit)} → {formatEconomicValue(maxVal, indicator.format, indicator.unit)}
          </span>
        </div>

        <div className="flex items-center gap-4 text-[11px]">
          <div className="flex items-center gap-1.5">
            <div className="h-3 w-3 rounded bg-[#334155]" />
            <span className="text-slate-400">Data unavailable</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="h-3 w-3 rounded bg-[#a855f7]" />
            <span className="text-slate-400">Deflation</span>
          </div>
        </div>
      </div>

      {/* Hover Tooltip */}
      {hoveredCountry && (
        <div
          className="pointer-events-none fixed z-50 rounded-xl border border-slate-700 bg-slate-900/95 p-3 shadow-2xl backdrop-blur-md text-xs space-y-1.5 w-64"
          style={{
            left: `${Math.min(hoveredCountry.x + 15, window.innerWidth - 270)}px`,
            top: `${Math.min(hoveredCountry.y + 15, window.innerHeight - 150)}px`,
          }}
        >
          <div className="flex items-center justify-between border-b border-slate-800 pb-1">
            <span className="font-bold text-white text-sm">{hoveredCountry.name}</span>
            <span className="font-mono text-cyan-400 font-semibold px-1.5 py-0.5 rounded bg-slate-800">
              {hoveredCountry.iso3}
            </span>
          </div>

          {hoveredCountry.dataPoint ? (
            <>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">{indicator.name}:</span>
                <span className="font-bold text-emerald-400 font-mono text-xs">
                  {formatEconomicValue(hoveredCountry.dataPoint.value, indicator.format, indicator.unit)}
                </span>
              </div>

              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-400">Period:</span>
                <span className="text-slate-200 font-medium">
                  {hoveredCountry.dataPoint.period}
                </span>
              </div>

              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-400">Status:</span>
                <span
                  className={`capitalize font-semibold px-1.5 py-0.2 rounded text-[10px] ${
                    hoveredCountry.dataPoint.status === 'forecast'
                      ? 'bg-amber-950 text-amber-400 border border-amber-800'
                      : 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                  }`}
                >
                  {hoveredCountry.dataPoint.status}
                </span>
              </div>

              <div className="text-[10px] text-slate-500 pt-1 border-t border-slate-800 flex items-center justify-between">
                <span>Source: {hoveredCountry.dataPoint.source}</span>
                <span className="text-cyan-400 flex items-center gap-0.5">
                  <Eye className="h-3 w-3" /> Click for details
                </span>
              </div>
            </>
          ) : (
            <div className="py-2 text-slate-400 italic text-center flex items-center justify-center gap-1">
              <AlertCircle className="h-3.5 w-3.5 text-slate-500" /> Data unavailable
            </div>
          )}
        </div>
      )}
    </div>
  );
}
