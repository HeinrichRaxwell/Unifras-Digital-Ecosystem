'use client';

import { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from 'recharts';
import { INITIAL_INDICATORS } from '@/lib/indicators/catalog';
import { formatEconomicValue } from '@/lib/formatting';
import { IndicatorSelector } from './indicator-selector';
import { GitCompare, X } from 'lucide-react';

interface CountryItem {
  iso3: string;
  name: string;
  is_aggregate?: boolean;
}

interface CountryComparisonProps {
  initialCountries: string[];
  allCountries: CountryItem[];
  allObservations: Array<{
    country_iso3: string;
    indicator_code: string;
    period: number;
    value: number | null;
    status: string;
  }>;
}

const COLOR_PALETTE = ['#06b6d4', '#ec4899', '#eab308', '#10b981', '#a855f7'];

export function CountryComparison({
  initialCountries,
  allCountries,
  allObservations,
}: CountryComparisonProps) {
  const [selectedCountries, setSelectedCountries] = useState<string[]>(
    initialCountries.length >= 2 ? initialCountries : ['IDN', 'USA', 'CHN']
  );
  const [selectedIndicator, setSelectedIndicator] = useState<string>(
    INITIAL_INDICATORS[0].code
  );
  const [newCountryInput, setNewCountryInput] = useState('');

  const activeIndicatorDef =
    INITIAL_INDICATORS.find((i) => i.code === selectedIndicator) ||
    INITIAL_INDICATORS[0];

  const countryMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of allCountries) {
      map.set(c.iso3.toUpperCase(), c.name);
    }
    return map;
  }, [allCountries]);

  const addCountry = (iso3: string) => {
    const code = iso3.trim().toUpperCase();
    if (code && !selectedCountries.includes(code) && selectedCountries.length < 5) {
      setSelectedCountries([...selectedCountries, code]);
    }
    setNewCountryInput('');
  };

  const removeCountry = (iso3: string) => {
    if (selectedCountries.length > 2) {
      setSelectedCountries(selectedCountries.filter((c) => c !== iso3));
    } else {
      alert('Comparison requires at least 2 countries.');
    }
  };

  // Build pivot dataset for Recharts line chart by period year
  const chartData = useMemo(() => {
    const periodMap = new Map<number, Record<string, number | null>>();

    for (const obs of allObservations) {
      if (
        obs.indicator_code === selectedIndicator &&
        selectedCountries.includes(obs.country_iso3) &&
        obs.value !== null
      ) {
        if (!periodMap.has(obs.period)) {
          periodMap.set(obs.period, {});
        }
        periodMap.get(obs.period)![obs.country_iso3] = obs.value;
      }
    }

    const periods = Array.from(periodMap.keys()).sort((a, b) => a - b);
    return periods.map((period) => {
      const entry: Record<string, number | null> = { period };
      for (const iso3 of selectedCountries) {
        entry[iso3] = periodMap.get(period)?.[iso3] ?? null;
      }
      return entry;
    });
  }, [allObservations, selectedIndicator, selectedCountries]);

  // Latest observation per selected country for current indicator
  const latestComparisonTable = useMemo(() => {
    return selectedCountries.map((iso3) => {
      const obsList = allObservations.filter(
        (o) => o.country_iso3 === iso3 && o.indicator_code === selectedIndicator && o.value !== null
      );
      obsList.sort((a, b) => b.period - a.period);
      const latest = obsList[0];

      return {
        iso3,
        name: countryMap.get(iso3) || iso3,
        latestVal: latest ? latest.value : null,
        period: latest ? latest.period : null,
        status: latest ? latest.status : null,
      };
    });
  }, [selectedCountries, selectedIndicator, allObservations, countryMap]);

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-5 backdrop-blur-md space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-3">
          <div>
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              <GitCompare className="h-5 w-5 text-cyan-400" />
              Multi-Country Macroeconomic Comparison
            </h1>
            <p className="text-xs text-slate-400">
              Compare 2 to 5 countries across official World Bank and IMF metrics
            </p>
          </div>

          {/* Add Country Dropdown */}
          <div className="flex items-center gap-2">
            <select
              value={newCountryInput}
              onChange={(e) => addCountry(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
              disabled={selectedCountries.length >= 5}
            >
              <option value="">+ Add Country (Max 5)</option>
              {allCountries
                .filter((c) => !selectedCountries.includes(c.iso3))
                .map((c) => (
                  <option key={c.iso3} value={c.iso3}>
                    {c.name} ({c.iso3})
                  </option>
                ))}
            </select>
          </div>
        </div>

        {/* Selected Countries Chips */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-400">Selected:</span>
          {selectedCountries.map((iso3, idx) => (
            <div
              key={iso3}
              className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1 text-xs font-semibold text-slate-200 shadow-sm"
              style={{ borderLeftColor: COLOR_PALETTE[idx % COLOR_PALETTE.length], borderLeftWidth: '4px' }}
            >
              <span>{countryMap.get(iso3) || iso3}</span>
              <span className="font-mono text-[10px] text-slate-400">({iso3})</span>
              <button
                onClick={() => removeCountry(iso3)}
                className="text-slate-500 hover:text-rose-400 transition-colors ml-1"
                title="Remove from comparison"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Indicator Selector */}
      <IndicatorSelector
        selectedCode={selectedIndicator}
        onSelect={(code) => setSelectedIndicator(code)}
      />

      {/* Multi-Line Recharts Chart */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-5 backdrop-blur-md space-y-4">
        <div className="border-b border-slate-800 pb-3">
          <h2 className="text-base font-bold text-white">
            Comparative Trend: {activeIndicatorDef.name}
          </h2>
          <p className="text-xs text-slate-400">{activeIndicatorDef.description}</p>
        </div>

        <div className="h-80 w-full pt-2">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="period" stroke="#64748b" tick={{ fontSize: 12 }} />
                <YAxis
                  stroke="#64748b"
                  tick={{ fontSize: 12 }}
                  domain={['auto', 'auto']}
                  tickFormatter={(val) =>
                    formatEconomicValue(val, activeIndicatorDef.format, activeIndicatorDef.unit)
                  }
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '8px',
                    color: '#f8fafc',
                    fontSize: '12px',
                  }}
                  formatter={(val: unknown, name: unknown) => [
                    formatEconomicValue(typeof val === 'number' ? val : null, activeIndicatorDef.format, activeIndicatorDef.unit),
                    countryMap.get(String(name)) || String(name),
                  ]}
                  labelFormatter={(label) => `Year: ${label}`}
                />
                <Legend
                  formatter={(value) => countryMap.get(String(value)) || String(value)}
                  wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }}
                />
                {selectedCountries.map((iso3, idx) => (
                  <Line
                    key={iso3}
                    type="monotone"
                    dataKey={iso3}
                    name={iso3}
                    stroke={COLOR_PALETTE[idx % COLOR_PALETTE.length]}
                    strokeWidth={3}
                    connectNulls
                    dot={{ r: 3 }}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-slate-500 italic text-xs">
              No comparison observations available for selected countries and indicator in database.
            </div>
          )}
        </div>
      </div>

      {/* Metric Comparison Table */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-5 backdrop-blur-md">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-3">
          Latest Observation Summary
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="border-b border-slate-800 bg-slate-950 text-slate-400 uppercase text-[11px]">
              <tr>
                <th className="py-2.5 px-3">Country</th>
                <th className="py-2.5 px-3 text-right">Latest Value</th>
                <th className="py-2.5 px-3 text-center">Period</th>
                <th className="py-2.5 px-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {latestComparisonTable.map((item, idx) => (
                <tr key={item.iso3} className="hover:bg-slate-800/40">
                  <td className="py-2.5 px-3 font-sans font-semibold text-white flex items-center gap-2">
                    <div
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: COLOR_PALETTE[idx % COLOR_PALETTE.length] }}
                    />
                    <span>{item.name}</span>
                    <span className="text-[10px] text-slate-500 font-mono">({item.iso3})</span>
                  </td>
                  <td className="py-2.5 px-3 text-right font-bold text-slate-100">
                    {formatEconomicValue(item.latestVal, activeIndicatorDef.format, activeIndicatorDef.unit)}
                  </td>
                  <td className="py-2.5 px-3 text-center text-slate-300">
                    {item.period || 'N/A'}
                  </td>
                  <td className="py-2.5 px-3 text-center font-sans">
                    {item.status ? (
                      <span
                        className={`capitalize font-semibold text-[10px] px-2 py-0.5 rounded border ${
                          item.status === 'forecast'
                            ? 'bg-amber-950/70 text-amber-300 border-amber-800/60'
                            : 'bg-emerald-950/70 text-emerald-300 border-emerald-800/60'
                        }`}
                      >
                        {item.status}
                      </span>
                    ) : (
                      'N/A'
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
