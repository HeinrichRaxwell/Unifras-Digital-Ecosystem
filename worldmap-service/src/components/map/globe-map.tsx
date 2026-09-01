'use client';

import { useEffect, useRef, useState } from 'react';
import Globe from 'globe.gl';

export interface GlobeMarker {
  id: string;
  lat: number;
  lng: number;
  title: string;
  category: string;
  countryIso3?: string;
  color?: string;
  size?: number;
}

export interface GlobeArc {
  startLat: number;
  startLng: number;
  endLat: number;
  endLng: number;
  color: string;
  label?: string;
}

interface GlobeMapProps {
  markers?: GlobeMarker[];
  arcs?: GlobeArc[];
  onMarkerSelect?: (marker: GlobeMarker) => void;
  height?: number | string;
}

export default function GlobeMap({
  markers = [],
  arcs = [],
  onMarkerSelect,
  height = 500,
}: GlobeMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const globeRef = useRef<any>(null);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    // Initialize Globe.gl instance
    const globeInstance = new Globe(el)
      .globeImageUrl('//unpkg.com/three-globe/example/img/earth-night.jpg')
      .bumpImageUrl('//unpkg.com/three-globe/example/img/earth-topology.png')
      .backgroundImageUrl('//unpkg.com/three-globe/example/img/night-sky.png')
      .showAtmosphere(true)
      .atmosphereColor('#3a86ff')
      .atmosphereAltitude(0.2)
      .width(el.clientWidth)
      .height(typeof height === 'number' ? height : 500);

    // Controls setup
    const controls = globeInstance.controls();
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.6;

    globeRef.current = globeInstance;

    const handleResize = () => {
      if (el && globeRef.current) {
        globeRef.current.width(el.clientWidth);
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (el) {
        el.innerHTML = '';
      }
    };
  }, [height]);

  // Update Points / Markers
  useEffect(() => {
    if (!globeRef.current) return;

    const validMarkers = markers.filter((m) => typeof m.lat === 'number' && typeof m.lng === 'number');

    globeRef.current
      .pointsData(validMarkers)
      .pointLat('lat')
      .pointLng('lng')
      .pointColor((d: object) => (d as GlobeMarker).color || '#38bdf8')
      .pointAltitude(0.04)
      .pointRadius((d: object) => (d as GlobeMarker).size || 0.4)
      .pointLabel((d: object) => {
        const item = d as GlobeMarker;
        return `
          <div style="background: rgba(15, 23, 42, 0.9); padding: 8px 12px; border-radius: 8px; border: 1px solid #334155; color: #f8fafc; font-family: sans-serif; font-size: 12px;">
            <strong style="color: #38bdf8;">${item.category}</strong>: ${item.title}
          </div>
        `;
      })
      .onPointClick((d: object) => {
        if (onMarkerSelect) onMarkerSelect(d as GlobeMarker);
      });
  }, [markers, onMarkerSelect]);

  // Update Arcs
  useEffect(() => {
    if (!globeRef.current) return;

    globeRef.current
      .arcsData(arcs)
      .arcStartLat('startLat')
      .arcStartLng('startLng')
      .arcEndLat('endLat')
      .arcEndLng('endLng')
      .arcColor((d: object) => (d as GlobeArc).color || '#06b6d4')
      .arcAltitude(0.2)
      .arcStroke(0.6)
      .arcDashLength(0.4)
      .arcDashGap(0.2)
      .arcDashAnimateTime(2000);
  }, [arcs]);

  const toggleAutoRotate = () => {
    if (globeRef.current) {
      const controls = globeRef.current.controls();
      controls.autoRotate = !autoRotate;
      setAutoRotate(!autoRotate);
    }
  };

  const resetCamera = () => {
    if (globeRef.current) {
      globeRef.current.pointOfView({ lat: 0, lng: 110, altitude: 2.5 }, 1000);
    }
  };

  return (
    <div className="relative w-full overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
      <div ref={containerRef} style={{ height: typeof height === 'number' ? `${height}px` : height }} />

      {/* Control Overlay Buttons */}
      <div className="absolute bottom-4 right-4 flex items-center gap-2">
        <button
          onClick={toggleAutoRotate}
          className="rounded-lg border border-slate-700 bg-slate-900/90 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800 backdrop-blur-md"
        >
          {autoRotate ? '⏸ Pause Rotate' : '▶ Auto Rotate'}
        </button>
        <button
          onClick={resetCamera}
          className="rounded-lg border border-slate-700 bg-slate-900/90 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800 backdrop-blur-md"
        >
          🎯 Reset Camera
        </button>
      </div>
    </div>
  );
}
