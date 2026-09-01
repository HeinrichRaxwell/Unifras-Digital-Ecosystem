'use client';

import { useState, useMemo } from 'react';
import { INITIAL_INDICATORS } from '@/lib/indicators/catalog';
import { BookOpen, Search, ExternalLink, ShieldCheck, Database } from 'lucide-react';

interface ObsItem {
  value: number | null;
  unit: string;
  period: number;
  source: string;
  sourceUrl: string;
}

interface SourcesMethodologyTabProps {
  country: {
    name: string;
    iso3: string;
  };
  latest: Record<string, ObsItem | null>;
}

export function SourcesMethodologyTab({ country, latest }: SourcesMethodologyTabProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredCatalog = useMemo(() => {
    if (!searchTerm.trim()) return INITIAL_INDICATORS;
    const term = searchTerm.toLowerCase().trim();
    return INITIAL_INDICATORS.filter(
      (ind) => ind.name.toLowerCase().includes(term) || ind.code.toLowerCase().includes(term) || ind.source.toLowerCase().includes(term)
    );
  }, [searchTerm]);

  return (
    <div className="space-y-6 text-xs text-slate-300 font-sans">
      <div className="border-b border-slate-800 pb-3">
        <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-cyan-400" />
          Data Sources, Indicator Catalog & Methodology — {country.name}
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Complete data dictionary, calculation formulas, institutional source attributions, and data policies for {country.name}.
        </p>
      </div>

      {/* Methodology Explanations Grid */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-3 backdrop-blur-md">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <Database className="h-4 w-4 text-cyan-400" /> Institutional Sources & APIs
          </h3>
          <p className="text-slate-300 leading-relaxed">
            Data for {country.name} ({country.iso3}) is fetched directly from official REST API endpoints of the <strong>World Bank WDI</strong> and <strong>IMF World Economic Outlook (WEO)</strong>.
          </p>
          <ul className="space-y-1.5 list-disc list-inside text-slate-400">
            <li>World Development Indicators: Annual & quarterly national accounts.</li>
            <li>IMF WEO DataMapper: 5-year projections, government gross debt, and current account.</li>
          </ul>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-3 backdrop-blur-md">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-400" /> Data Integrity & Zero Dummy Data Rules
          </h3>
          <ul className="space-y-2 list-disc list-inside text-slate-300">
            <li><strong>Zero Dummy Data</strong>: Fake numbers, random chart points, and synthetic fallbacks are strictly prohibited.</li>
            <li><strong>Null Preservation</strong>: Unmeasured periods explicitly display <em>Data unavailable</em> rather than zero.</li>
            <li><strong>Stale Warning</strong>: Observations older than 2 years display explicit stale alerts.</li>
          </ul>
        </div>
      </div>

      {/* Searchable Indicator Catalog Table */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-4 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-xs font-bold text-slate-100 uppercase tracking-wider font-mono">
            Searchable Indicator Catalog & Source Dictionary ({filteredCatalog.length})
          </h3>

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search indicator code or name..."
              className="w-full rounded-lg border border-slate-800 bg-slate-950 pl-8 pr-3 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="border-b border-slate-800 bg-slate-950 text-slate-400 font-mono uppercase text-[10px]">
              <tr>
                <th className="px-3 py-2">Indicator Name</th>
                <th className="px-3 py-2">Code</th>
                <th className="px-3 py-2">Source</th>
                <th className="px-3 py-2">Unit</th>
                <th className="px-3 py-2">Latest Period</th>
                <th className="px-3 py-2">Source Link</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50 font-mono text-[11px]">
              {filteredCatalog.map((ind) => {
                const obs = latest[ind.code];
                return (
                  <tr key={ind.code} className="hover:bg-slate-800/40">
                    <td className="px-3 py-2 font-sans font-semibold text-slate-100">{ind.name}</td>
                    <td className="px-3 py-2 text-cyan-400">{ind.code}</td>
                    <td className="px-3 py-2 text-slate-400">{ind.source}</td>
                    <td className="px-3 py-2 text-slate-300">{ind.unit}</td>
                    <td className="px-3 py-2 text-slate-200">{obs ? obs.period : '—'}</td>
                    <td className="px-3 py-2 font-sans">
                      {obs?.sourceUrl ? (
                        <a
                          href={obs.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-cyan-400 hover:underline flex items-center gap-1"
                        >
                          Official API <ExternalLink className="h-3 w-3 opacity-60" />
                        </a>
                      ) : (
                        <span className="text-slate-600">N/A</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Disclaimer Box */}
      <div className="rounded-xl border border-slate-800/80 bg-slate-950 p-4 text-[11px] text-slate-500 italic space-y-1">
        <strong className="text-slate-400 not-italic">Disclaimer:</strong>
        <p>
          World Economy Map is an analytical macroeconomic dashboard designed for research and educational exploration. Content provided on this site does not constitute investment, financial, or legal advice.
        </p>
      </div>
    </div>
  );
}
