'use client';

import dynamic from 'next/dynamic';
import { GlobeMarker, GlobeArc } from './globe-map';

const GlobeMapDynamic = dynamic(() => import('./globe-map'), {
  ssr: false,
  loading: () => (
    <div className="flex h-[500px] w-full flex-col items-center justify-center rounded-xl border border-slate-800 bg-slate-950 p-6 text-center space-y-3">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-cyan-500 border-t-transparent"></div>
      <p className="text-xs font-mono text-slate-400">Initializing WebGL 3D Globe Context...</p>
    </div>
  ),
});

interface GlobeMapWrapperProps {
  markers?: GlobeMarker[];
  arcs?: GlobeArc[];
  onCountrySelect?: (iso3: string) => void;
  onMarkerSelect?: (marker: GlobeMarker) => void;
  height?: number | string;
}

export function GlobeMapWrapper(props: GlobeMapWrapperProps) {
  return <GlobeMapDynamic {...props} />;
}
