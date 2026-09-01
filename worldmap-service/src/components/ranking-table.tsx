'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { ExtendedIndicatorRecord } from '@/lib/indicators/catalog';
import { formatEconomicValue } from '@/lib/formatting';
import { Search, ArrowUpDown, ExternalLink, AlertTriangle, Download, Layers } from 'lucide-react';
import { KNOWN_AGGREGATE_ISO3_CODES } from '@/lib/data-sources/world-bank-classifier';

interface RankingTableItem {
  country_iso3: string;
  period: number;
  value: number | null;
  unit: string;
  source: string;
  source_url: string;
  status: 'actual' | 'estimate' | 'forecast';
  fetched_at: string;
  is_stale: boolean;
  is_aggregate?: boolean;
}

interface CountryMetaItem {
  iso3: string;
  name: string;
  region?: string | null;
  is_aggregate?: boolean;
}

interface RankingTableProps {
  indicator: ExtendedIndicatorRecord;
  data: RankingTableItem[];
  countriesList: CountryMetaItem[];
}

export function RankingTable({ indicator, data, countriesList }: RankingTableProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [entityFilter, setEntityFilter] = useState<'country' | 'aggregate' | 'all'>('country');
  const [sortField, setSortField] = useState<'value' | 'name' | 'period'>('value');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Map ISO-3 to country name & region & aggregate status
  const countryMap = useMemo(() => {
    const map = new Map<string, CountryMetaItem>();
    for (const c of countriesList) {
      map.set(c.iso3, c);
    }
    return map;
  }, [countriesList]);

  // Enrich data items with country names & entity classification
  const enrichedRecords = useMemo(() => {
    return data.map((item) => {
      const meta = countryMap.get(item.country_iso3);
      const isAgg = item.is_aggregate ?? meta?.is_aggregate ?? KNOWN_AGGREGATE_ISO3_CODES.has(item.country_iso3);
      return {
        ...item,
        country_name: meta ? meta.name : item.country_iso3,
        region: meta ? meta.region : null,
        is_aggregate: isAgg,
      };
    });
  }, [data, countryMap]);

  // Filter & Sort processed data
  const processedData = useMemo(() => {
    return enrichedRecords
      .filter((item) => {
        // Entity type filter
        if (entityFilter === 'country' && item.is_aggregate) return false;
        if (entityFilter === 'aggregate' && !item.is_aggregate) return false;

        // Search term filter
        if (searchTerm.trim() !== '') {
          const term = searchTerm.toLowerCase().trim();
          const nameMatch = item.country_name.toLowerCase().includes(term);
          const iso3Match = item.country_iso3.toLowerCase().includes(term);
          const regionMatch = item.region ? item.region.toLowerCase().includes(term) : false;
          return nameMatch || iso3Match || regionMatch;
        }
        return true;
      })
      .sort((a, b) => {
        let valA: string | number = 0;
        let valB: string | number = 0;

        if (sortField === 'value') {
          valA = a.value !== null ? a.value : -Infinity;
          valB = b.value !== null ? b.value : -Infinity;
        } else if (sortField === 'name') {
          valA = a.country_name;
          valB = b.country_name;
        } else if (sortField === 'period') {
          valA = a.period;
          valB = b.period;
        }

        if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
        if (valA > valB) return sortOrder === 'asc' ? 1 : -1;

        return 0;
      });
  }, [enrichedRecords, entityFilter, searchTerm, sortField, sortOrder]);

  const toggleSort = (field: 'value' | 'name' | 'period') => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 backdrop-blur-md space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-3">
        <div>
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            Global Ranking Table
            <span className="text-xs font-normal text-slate-400">
              ({processedData.length} {entityFilter === 'country' ? 'countries' : 'entities'})
            </span>
          </h2>
          <p className="text-xs text-slate-400">
            Latest valid observations for {indicator.name}
          </p>
        </div>

        {/* Controls: Mode Filter, Search & CSV Export */}
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          {/* Entity Filter Selector */}
          <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950 p-1 text-[11px] text-slate-300">
            <button
              onClick={() => setEntityFilter('country')}
              className={`rounded px-2 py-1 font-medium transition-colors ${
                entityFilter === 'country' ? 'bg-cyan-600 text-white font-semibold' : 'hover:text-cyan-300'
              }`}
            >
              Countries
            </button>
            <button
              onClick={() => setEntityFilter('aggregate')}
              className={`rounded px-2 py-1 font-medium transition-colors ${
                entityFilter === 'aggregate' ? 'bg-purple-600 text-white font-semibold' : 'hover:text-purple-300'
              }`}
            >
              Aggregates
            </button>
            <button
              onClick={() => setEntityFilter('all')}
              className={`rounded px-2 py-1 font-medium transition-colors ${
                entityFilter === 'all' ? 'bg-slate-800 text-slate-100 font-semibold' : 'hover:text-slate-200'
              }`}
            >
              All
            </button>
          </div>

          {/* Search Input */}
          <div className="relative flex-1 sm:w-48">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search..."
              className="w-full rounded-lg border border-slate-700 bg-slate-950 pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
            />
          </div>

          {/* CSV Export Link */}
          <a
            href={`/api/export?indicator=${indicator.code}&type=ranking&entityType=${entityFilter}`}
            download
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-500 hover:text-cyan-300 transition-colors shrink-0"
            title="Download ranking data as CSV"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export</span>
          </a>
        </div>
      </div>

      {/* Ranking Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="border-b border-slate-800 bg-slate-950/60 text-slate-400 uppercase tracking-wider text-[11px]">
            <tr>
              <th className="py-3 px-3">#</th>
              <th
                onClick={() => toggleSort('name')}
                className="py-3 px-3 cursor-pointer hover:text-cyan-400 transition-colors"
              >
                <div className="flex items-center gap-1">
                  Country / Entity
                  <ArrowUpDown className="h-3 w-3" />
                </div>
              </th>
              <th
                onClick={() => toggleSort('value')}
                className="py-3 px-3 text-right cursor-pointer hover:text-cyan-400 transition-colors"
              >
                <div className="flex items-center justify-end gap-1">
                  Value ({indicator.unit})
                  <ArrowUpDown className="h-3 w-3" />
                </div>
              </th>
              <th
                onClick={() => toggleSort('period')}
                className="py-3 px-3 text-center cursor-pointer hover:text-cyan-400 transition-colors"
              >
                <div className="flex items-center justify-center gap-1">
                  Period
                  <ArrowUpDown className="h-3 w-3" />
                </div>
              </th>
              <th className="py-3 px-3 text-center">Status</th>
              <th className="py-3 px-3 text-center">Source</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 font-mono">
            {processedData.length > 0 ? (
              processedData.map((item, idx) => (
                <tr key={item.country_iso3} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-3 font-semibold text-slate-500">{idx + 1}</td>
                  <td className="py-3 px-3 font-sans">
                    <Link
                      href={`/countries/${item.country_iso3}`}
                      className="font-semibold text-slate-200 hover:text-cyan-400 transition-colors flex items-center gap-2"
                    >
                      {item.is_aggregate && <Layers className="h-3.5 w-3.5 text-purple-400 shrink-0" />}
                      <span>{item.country_name}</span>
                      <span className="text-[10px] text-slate-500 font-mono bg-slate-950 px-1 rounded">
                        {item.country_iso3}
                      </span>
                      {item.is_aggregate && (
                        <span className="rounded bg-purple-950/80 border border-purple-800 px-1.5 py-0.2 text-[9px] font-semibold text-purple-300">
                          Aggregate
                        </span>
                      )}
                    </Link>
                  </td>
                  <td className="py-3 px-3 text-right font-bold text-slate-100">
                    {item.value !== null ? formatEconomicValue(item.value, item.unit) : 'No data'}
                  </td>
                  <td className="py-3 px-3 text-center text-slate-400">{item.period}</td>
                  <td className="py-3 px-3 text-center font-sans">
                    {item.status === 'forecast' ? (
                      <span className="inline-block rounded bg-purple-950/80 border border-purple-800 px-2 py-0.5 text-[10px] font-semibold text-purple-300">
                        Forecast
                      </span>
                    ) : item.is_stale ? (
                      <span className="inline-flex items-center gap-1 rounded bg-amber-950/80 border border-amber-800 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                        <AlertTriangle className="h-3 w-3" /> Stale
                      </span>
                    ) : (
                      <span className="inline-block text-emerald-400 font-semibold text-[11px]">Actual</span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-center font-sans">
                    <a
                      href={item.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] text-cyan-400 hover:underline"
                    >
                      {item.source}
                      <ExternalLink className="h-2.5 w-2.5 opacity-70" />
                    </a>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-400 font-sans">
                  No records match your search query.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
