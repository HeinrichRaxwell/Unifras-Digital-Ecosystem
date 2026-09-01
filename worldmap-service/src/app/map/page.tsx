import { MapViewController } from '@/components/map/map-view-controller';
import { VERIFIED_INSTITUTIONAL_EVENTS } from '@/lib/calendar-sources/official-source-adapter';

export default function DedicatedMapPage() {
  const mapMarkers = VERIFIED_INSTITUTIONAL_EVENTS.map((evt, idx) => {
    let lat = 0;
    let lng = 0;

    if (evt.country_iso3 === 'IDN') { lat = -6.2; lng = 106.81; }
    else if (evt.country_iso3 === 'USA') { lat = 38.9; lng = -77.03; }
    else if (evt.country_iso3 === 'GBR') { lat = 51.5; lng = -0.12; }
    else if (evt.country_iso3 === 'DEU') { lat = 52.52; lng = 13.4; }
    else if (evt.country_iso3 === 'JPN') { lat = 35.67; lng = 139.65; }
    else if (evt.country_iso3 === 'AUS') { lat = -35.28; lng = 149.13; }
    else if (evt.country_iso3 === 'CHN') { lat = 39.9; lng = 116.4; }

    return {
      id: evt.id || `marker-${idx}`,
      title: evt.event_title,
      lat,
      lng,
      category: evt.event_category,
      countryIso3: evt.country_iso3 || undefined,
      sourceName: evt.source_name,
      sourceUrl: evt.source_url,
      timestamp: evt.scheduled_at,
    };
  });

  return (
    <div className="space-y-4">
      <div className="border-b border-slate-800 pb-3">
        <h1 className="text-lg font-bold text-slate-100 font-sans">Interactive 3D Globe & Flat WebGL Map Studio</h1>
        <p className="text-xs text-slate-400 mt-0.5">
          Dual spatial visualization engine with dynamic layer switching, vector markers, and evidence links.
        </p>
      </div>

      <MapViewController markers={mapMarkers} />
    </div>
  );
}
