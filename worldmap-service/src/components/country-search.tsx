'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Search, X, Layers, Globe2, FileText, Calendar, Database, Sparkles } from 'lucide-react';
import { KNOWN_AGGREGATE_ISO3_CODES } from '@/lib/data-sources/world-bank-classifier';
import { INITIAL_INDICATORS } from '@/lib/indicators/catalog';

export interface SearchCountryItem {
  iso3: string;
  iso2?: string | null;
  name: string;
  region?: string | null;
  income_level?: string | null;
  is_aggregate?: boolean;
  entity_type?: string;
  aggregate_type?: string | null;
}

interface CountrySearchProps {
  countries: SearchCountryItem[];
  onFilterChange?: (filteredIso3s: string[] | null) => void;
}

const SITE_PAGES = [
  { title: 'Interactive World Map', url: '/', icon: Globe2, category: 'Page' },
  { title: 'Multi-Country Comparison', url: '/compare', icon: Layers, category: 'Page' },
  { title: 'Economic Release Calendar', url: '/calendar', icon: Calendar, category: 'Page' },
  { title: 'Official Data Sources', url: '/data-sources', icon: Database, category: 'Page' },
  { title: 'Data Ingestion Changelog', url: '/data-changelog', icon: FileText, category: 'Page' },
  { title: 'Pricing & Commercial API Tiers', url: '/pricing', icon: Sparkles, category: 'Page' },
];

export function CountrySearch({ countries, onFilterChange }: CountrySearchProps) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [entityFilter, setEntityFilter] = useState<'country' | 'aggregate' | 'all'>('country');
  const [isOpen, setIsOpen] = useState(false);

  // Search Results Grouped
  const searchResults = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return { countries: [], indicators: [], pages: [] };

    const matchedCountries = countries.filter((c) => {
      const isAgg = c.is_aggregate ?? KNOWN_AGGREGATE_ISO3_CODES.has(c.iso3);
      if (entityFilter === 'country' && isAgg) return false;
      if (entityFilter === 'aggregate' && !isAgg) return false;

      return (
        c.name.toLowerCase().includes(term) ||
        c.iso3.toLowerCase().includes(term) ||
        (c.iso2 && c.iso2.toLowerCase().includes(term))
      );
    });

    const matchedIndicators = INITIAL_INDICATORS.filter(
      (ind) => ind.name.toLowerCase().includes(term) || ind.code.toLowerCase().includes(term)
    );

    const matchedPages = SITE_PAGES.filter((p) => p.title.toLowerCase().includes(term));

    return {
      countries: matchedCountries.slice(0, 10),
      indicators: matchedIndicators.slice(0, 5),
      pages: matchedPages,
    };
  }, [countries, entityFilter, searchTerm]);

  const handleSelectCountry = (iso3: string) => {
    setIsOpen(false);
    setSearchTerm('');
    router.push(`/countries/${iso3}`);
  };

  const handleSelectPage = (url: string) => {
    setIsOpen(false);
    setSearchTerm('');
    router.push(url);
  };

  const handleApplyFilter = (mode: 'country' | 'aggregate' | 'all') => {
    setEntityFilter(mode);
    if (onFilterChange) {
      if (mode === 'country' && !searchTerm) {
        onFilterChange(null);
      } else {
        const nextFiltered = countries.filter((c) => {
          const isAgg = c.is_aggregate ?? KNOWN_AGGREGATE_ISO3_CODES.has(c.iso3);
          if (mode === 'country' && isAgg) return false;
          if (mode === 'aggregate' && !isAgg) return false;
          return true;
        });
        onFilterChange(nextFiltered.map((c) => c.iso3));
      }
    }
  };

  return (
    <div className="relative w-full space-y-2">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
        {/* Search Bar Input */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setIsOpen(true);
            }}
            onFocus={() => setIsOpen(true)}
            placeholder="Universal search across countries, indicators, release calendar, data sources, and pages..."
            className="w-full rounded-xl border border-slate-800 bg-slate-900/80 pl-10 pr-10 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:border-cyan-500 focus:outline-none backdrop-blur-md shadow-lg"
          />
          {searchTerm && (
            <button
              onClick={() => {
                setSearchTerm('');
                setIsOpen(false);
              }}
              className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-200"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Entity Type Selector (Country / Aggregate / All) */}
        <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-900/80 p-1 text-xs text-slate-300">
          <button
            onClick={() => handleApplyFilter('country')}
            className={`rounded-lg px-2.5 py-1.5 font-medium transition-colors ${
              entityFilter === 'country' ? 'bg-cyan-600 text-white font-bold' : 'hover:text-cyan-300'
            }`}
          >
            Countries Only
          </button>
          <button
            onClick={() => handleApplyFilter('aggregate')}
            className={`rounded-lg px-2.5 py-1.5 font-medium transition-colors ${
              entityFilter === 'aggregate' ? 'bg-purple-600 text-white font-bold' : 'hover:text-purple-300'
            }`}
          >
            Aggregates
          </button>
          <button
            onClick={() => handleApplyFilter('all')}
            className={`rounded-lg px-2.5 py-1.5 font-medium transition-colors ${
              entityFilter === 'all' ? 'bg-slate-800 text-slate-100 font-bold' : 'hover:text-slate-200'
            }`}
          >
            All
          </button>
        </div>
      </div>

      {/* Autocomplete Dropdown List */}
      {isOpen && searchTerm.trim().length > 0 && (
        <div className="absolute left-0 right-0 top-full z-50 mt-1 max-h-80 overflow-y-auto rounded-xl border border-slate-800 bg-slate-950 p-3 shadow-2xl backdrop-blur-md space-y-3">
          {/* Countries Section */}
          {searchResults.countries.length > 0 && (
            <div className="space-y-1">
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2">Countries & Entities</div>
              {searchResults.countries.map((c) => {
                const isAgg = c.is_aggregate ?? KNOWN_AGGREGATE_ISO3_CODES.has(c.iso3);
                return (
                  <div
                    key={c.iso3}
                    onClick={() => handleSelectCountry(c.iso3)}
                    className="flex items-center justify-between rounded-lg px-3 py-1.5 text-xs hover:bg-slate-900 cursor-pointer transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      {isAgg ? (
                        <Layers className="h-3.5 w-3.5 text-purple-400" />
                      ) : (
                        <Globe2 className="h-3.5 w-3.5 text-cyan-400" />
                      )}
                      <span className="font-semibold text-slate-100">{c.name}</span>
                      <span className="font-mono text-[10px] text-slate-400 font-semibold bg-slate-900 border border-slate-800 rounded px-1.5 py-0.5">
                        {c.iso3}
                      </span>
                    </div>

                    <div>
                      {isAgg ? (
                        <span className="rounded bg-purple-950 border border-purple-800 px-2 py-0.5 text-[10px] font-semibold text-purple-300">
                          Aggregate
                        </span>
                      ) : (
                        <span className="text-[11px] text-slate-400">{c.region || 'Country'}</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Indicators Section */}
          {searchResults.indicators.length > 0 && (
            <div className="space-y-1 border-t border-slate-800/80 pt-2">
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2">Indicators</div>
              {searchResults.indicators.map((ind) => (
                <div
                  key={ind.code}
                  onClick={() => {
                    setIsOpen(false);
                    setSearchTerm('');
                    router.push(`/?indicator=${ind.code}`);
                  }}
                  className="flex items-center justify-between rounded-lg px-3 py-1.5 text-xs hover:bg-slate-900 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-2 font-semibold text-cyan-300">
                    <FileText className="h-3.5 w-3.5 text-cyan-400" />
                    <span>{ind.name}</span>
                  </div>
                  <span className="font-mono text-[10px] text-slate-400">{ind.code}</span>
                </div>
              ))}
            </div>
          )}

          {/* Pages Section */}
          {searchResults.pages.length > 0 && (
            <div className="space-y-1 border-t border-slate-800/80 pt-2">
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2">Pages & Apps</div>
              {searchResults.pages.map((p) => {
                const Icon = p.icon;
                return (
                  <div
                    key={p.url}
                    onClick={() => handleSelectPage(p.url)}
                    className="flex items-center justify-between rounded-lg px-3 py-1.5 text-xs hover:bg-slate-900 cursor-pointer transition-colors"
                  >
                    <div className="flex items-center gap-2 font-semibold text-slate-200">
                      <Icon className="h-3.5 w-3.5 text-purple-400" />
                      <span>{p.title}</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono">{p.url}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
