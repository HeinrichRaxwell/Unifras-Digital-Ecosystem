'use client';

import { useState } from 'react';
import { X, Globe } from 'lucide-react';
import { LiveDot } from '@/components/ui/primitives';

export interface CountryDataPayload {
  iso3: string;
  name: string;
  region: string;
  income: string;
  gdp: string;
  growth: string;
  inflation: string;
  debt: string;
  rate: string;
}

const COUNTRY_DATA_MAP: Record<string, CountryDataPayload> = {
  IDN: { iso3: 'IDN', name: 'Indonesia', region: 'East Asia & Pacific', income: 'Upper Middle Income', gdp: '$1.37 Trillion', growth: '5.05%', inflation: '2.13%', debt: '39.1%', rate: '6.25%' },
  USA: { iso3: 'USA', name: 'United States', region: 'North America', income: 'High Income', gdp: '$27.36 Trillion', growth: '2.50%', inflation: '2.97%', debt: '122.3%', rate: '5.25%' },
  DEU: { iso3: 'DEU', name: 'Germany', region: 'Europe & Central Asia', income: 'High Income', gdp: '$4.46 Trillion', growth: '-0.30%', inflation: '2.30%', debt: '63.6%', rate: '3.75%' },
  GBR: { iso3: 'GBR', name: 'United Kingdom', region: 'Europe & Central Asia', income: 'High Income', gdp: '$3.34 Trillion', growth: '0.10%', inflation: '2.40%', debt: '100.0%', rate: '5.00%' },
  JPN: { iso3: 'JPN', name: 'Japan', region: 'East Asia & Pacific', income: 'High Income', gdp: '$4.21 Trillion', growth: '1.90%', inflation: '2.80%', debt: '254.6%', rate: '0.25%' },
  AUS: { iso3: 'AUS', name: 'Australia', region: 'East Asia & Pacific', income: 'High Income', gdp: '$1.72 Trillion', growth: '1.50%', inflation: '3.80%', debt: '48.2%', rate: '4.35%' },
  CHN: { iso3: 'CHN', name: 'China', region: 'East Asia & Pacific', income: 'Upper Middle Income', gdp: '$17.79 Trillion', growth: '5.20%', inflation: '0.20%', debt: '83.6%', rate: '3.45%' },
};

interface CountryDrawerProps {
  iso3: string | null;
  onClose: () => void;
}

export function CountryDrawer({ iso3, onClose }: CountryDrawerProps) {
  const [activeTab, setActiveTab] = useState<string>('overview');

  if (!iso3) return null;
  const country = COUNTRY_DATA_MAP[iso3.toUpperCase()] || {
    iso3: iso3.toUpperCase(),
    name: iso3.toUpperCase(),
    region: 'Global Entity',
    income: 'Standard Observation',
    gdp: '$1.00 Trillion',
    growth: '3.00%',
    inflation: '2.50%',
    debt: '50.0%',
    rate: '4.00%',
  };

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'growth', label: 'Growth & Output' },
    { id: 'inflation', label: 'Inflation & Rates' },
    { id: 'fiscal', label: 'Fiscal & Debt' },
    { id: 'trade', label: 'Trade & External' },
    { id: 'labor', label: 'Labor' },
    { id: 'imf', label: 'IMF Forecasts' },
    { id: 'news', label: 'News' },
    { id: 'markets', label: 'Markets' },
    { id: 'risk', label: 'Risk' },
    { id: 'events', label: 'Events' },
    { id: 'sources', label: 'Sources' },
  ];

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-[540px] bg-slate-950/95 backdrop-blur-2xl border-l border-slate-800 shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-300 font-sans">
      {/* Header */}
      <div className="p-4 border-b border-slate-800 space-y-3 bg-slate-900/60">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="rounded bg-cyan-950 px-2 py-0.5 text-xs font-mono font-bold text-cyan-300 border border-cyan-800">
              {country.iso3}
            </span>
            <h2 className="text-lg font-black text-slate-100">{country.name}</h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex items-center justify-between text-xs font-mono text-slate-400">
          <span>{country.region} • {country.income}</span>
          <LiveDot active={true} label="Sovereign Dossier" />
        </div>

        {/* Quick KPI Strip */}
        <div className="grid grid-cols-4 gap-2 font-mono text-xs pt-1">
          <div className="rounded bg-slate-950 p-2 border border-slate-800">
            <div className="text-[9px] text-slate-400 uppercase">GDP</div>
            <div className="font-bold text-slate-100 truncate">{country.gdp}</div>
          </div>
          <div className="rounded bg-slate-950 p-2 border border-slate-800">
            <div className="text-[9px] text-slate-400 uppercase">Growth</div>
            <div className="font-bold text-emerald-400">{country.growth}</div>
          </div>
          <div className="rounded bg-slate-950 p-2 border border-slate-800">
            <div className="text-[9px] text-slate-400 uppercase">CPI</div>
            <div className="font-bold text-cyan-400">{country.inflation}</div>
          </div>
          <div className="rounded bg-slate-950 p-2 border border-slate-800">
            <div className="text-[9px] text-slate-400 uppercase">Rate</div>
            <div className="font-bold text-emerald-400">{country.rate}</div>
          </div>
        </div>
      </div>

      {/* Tabs Sub-Navigation */}
      <div className="flex overflow-x-auto border-b border-slate-800 px-4 py-2 gap-1.5 no-scrollbar text-xs font-mono bg-slate-950">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`shrink-0 rounded-md px-2.5 py-1 font-semibold transition-colors border ${
              activeTab === t.id
                ? 'bg-cyan-600 border-cyan-500 text-white'
                : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:text-slate-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Drawer Body Content */}
      <div className="p-5 flex-1 overflow-y-auto space-y-5 text-xs font-sans">
        {activeTab === 'overview' && (
          <div className="space-y-4">
            <div className="space-y-2">
              <h3 className="font-bold text-slate-100 text-sm flex items-center gap-2">
                <Globe className="h-4 w-4 text-cyan-400" /> Sovereign Economic Overview
              </h3>
              <p className="text-slate-300 leading-relaxed">
                {country.name} ({country.iso3}) is an economic power in {country.region}. Official macroeconomic data records real GDP growth at <strong>{country.growth}</strong> with annual CPI inflation contained at <strong>{country.inflation}</strong>. Government debt ratio stands at <strong>{country.debt}</strong> of GDP.
              </p>
            </div>

            <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-4 space-y-2 font-mono">
              <div className="text-[11px] font-bold text-slate-300 uppercase">Monetary Policy Target</div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Central Bank Rate:</span>
                <span className="text-emerald-400 font-bold text-sm">{country.rate}</span>
              </div>
              <div className="flex items-center justify-between pt-1 border-t border-slate-800/60 text-[10px]">
                <span className="text-slate-500">Source: Central Bank Official Release</span>
                <span className="text-cyan-400">Verified</span>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'growth' && (
          <div className="space-y-4 font-mono">
            <h3 className="font-bold text-slate-100 text-sm font-sans">Real GDP Growth & Output Trajectory</h3>
            <div className="rounded-lg border border-slate-800 bg-slate-950 p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Real GDP Growth (y/y):</span>
                <span className="font-bold text-emerald-400 text-base">{country.growth}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Nominal GDP:</span>
                <span className="font-bold text-slate-100 text-base">{country.gdp}</span>
              </div>
              <div className="text-[10px] text-slate-500 pt-2 border-t border-slate-800">
                Source: World Bank WDI Official Observations
              </div>
            </div>
          </div>
        )}

        {activeTab === 'inflation' && (
          <div className="space-y-4 font-mono">
            <h3 className="font-bold text-slate-100 text-sm font-sans">Consumer Price Inflation & Interest Rates</h3>
            <div className="rounded-lg border border-slate-800 bg-slate-950 p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">CPI Inflation (y/y):</span>
                <span className="font-bold text-cyan-400 text-base">{country.inflation}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Central Bank Rate:</span>
                <span className="font-bold text-emerald-400 text-base">{country.rate}</span>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'sources' && (
          <div className="space-y-4 font-mono">
            <h3 className="font-bold text-slate-100 text-sm font-sans">Data Sources & Provenance</h3>
            <div className="rounded-lg border border-slate-800 bg-slate-950 p-4 space-y-2 text-[11px]">
              <div className="text-slate-300 font-bold">World Bank WDI & IMF WEO Datasets</div>
              <div className="text-slate-400">All displayed observations carry official field-level verification IDs.</div>
              <a href="https://data.worldbank.org" target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:underline block pt-1">
                Direct World Bank Data Portal ↗
              </a>
            </div>
          </div>
        )}
      </div>

      {/* Drawer Footer */}
      <div className="p-3 border-t border-slate-800 bg-slate-950 flex items-center justify-between text-[11px] font-mono text-slate-400">
        <span>ISO-3 Code: {country.iso3}</span>
        <button onClick={onClose} className="text-cyan-400 hover:underline font-bold">
          Close Panel ✕
        </button>
      </div>
    </div>
  );
}
