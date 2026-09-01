'use client';

import { useState, useEffect, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { Bookmark, Star, Bell, Trash2, Plus, ArrowUpRight, Shield } from 'lucide-react';
import { INITIAL_INDICATORS } from '@/lib/indicators/catalog';

interface WatchlistItem {
  iso3: string;
  name: string;
  addedAt: string;
}

interface AlertRule {
  id: string;
  iso3: string;
  countryName: string;
  indicatorCode: string;
  indicatorName: string;
  direction: 'greater_than' | 'less_than';
  threshold: number;
}

const emptySubscribe = () => () => {};

export function WatchlistAlertPanel() {
  const isMounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([
    { iso3: 'IDN', name: 'Indonesia', addedAt: '2026-08-06T00:00:00.000Z' },
    { iso3: 'USA', name: 'United States', addedAt: '2026-08-06T00:00:00.000Z' },
    { iso3: 'CHN', name: 'China', addedAt: '2026-08-06T00:00:00.000Z' },
  ]);
  const [alerts, setAlerts] = useState<AlertRule[]>([]);
  const [newIso3, setNewIso3] = useState('IDN');
  const [newCountryName, setNewCountryName] = useState('Indonesia');
  const [selectedInd, setSelectedInd] = useState(INITIAL_INDICATORS[0].code);
  const [direction, setDirection] = useState<'greater_than' | 'less_than'>('greater_than');
  const [threshold, setThreshold] = useState<number>(5.0);
  const [isAlertModalOpen, setIsAlertModalOpen] = useState(false);

  // Load from localStorage after mounting on next microtask
  useEffect(() => {
    queueMicrotask(() => {
      try {
        const savedWatchlist = localStorage.getItem('world_economy_watchlist');
        if (savedWatchlist) {
          setWatchlist(JSON.parse(savedWatchlist));
        }
        const savedAlerts = localStorage.getItem('world_economy_alerts');
        if (savedAlerts) {
          setAlerts(JSON.parse(savedAlerts));
        }
      } catch (err) {
        console.warn('LocalStorage load error:', err);
      }
    });
  }, []);

  const saveWatchlist = (items: WatchlistItem[]) => {
    setWatchlist(items);
    if (typeof window !== 'undefined') {
      localStorage.setItem('world_economy_watchlist', JSON.stringify(items));
    }
  };

  const saveAlerts = (rules: AlertRule[]) => {
    setAlerts(rules);
    if (typeof window !== 'undefined') {
      localStorage.setItem('world_economy_alerts', JSON.stringify(rules));
    }
  };

  const removeCountry = (iso3: string) => {
    const next = watchlist.filter((w) => w.iso3 !== iso3);
    saveWatchlist(next);
  };

  const handleAddAlert = () => {
    const indDef = INITIAL_INDICATORS.find((i) => i.code === selectedInd);
    const newRule: AlertRule = {
      id: Date.now().toString(),
      iso3: newIso3,
      countryName: newCountryName,
      indicatorCode: selectedInd,
      indicatorName: indDef ? indDef.name : selectedInd,
      direction,
      threshold,
    };

    saveAlerts([...alerts, newRule]);
    setIsAlertModalOpen(false);
  };

  const removeAlert = (id: string) => {
    saveAlerts(alerts.filter((a) => a.id !== id));
  };

  if (!isMounted) {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-4 backdrop-blur-md">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Bookmark className="h-4 w-4 text-cyan-400" />
            <h3 className="text-sm font-bold text-slate-100">Watchlist & Indicator Alerts</h3>
          </div>
        </div>
        <div className="h-12 animate-pulse rounded bg-slate-800/40" />
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-4 backdrop-blur-md">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Bookmark className="h-4 w-4 text-cyan-400" />
          <h3 className="text-sm font-bold text-slate-100">Watchlist & Indicator Alerts</h3>
          <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-mono text-slate-400 border border-slate-700">
            Device Only
          </span>
        </div>
        <button
          onClick={() => setIsAlertModalOpen(!isAlertModalOpen)}
          className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/30 bg-cyan-950/40 px-2.5 py-1 text-xs font-medium text-cyan-300 hover:bg-cyan-900/50 transition-colors"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Alert Rule</span>
        </button>
      </div>

      {/* Watchlist Pinned Countries */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="font-semibold text-slate-300 flex items-center gap-1">
            <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
            Pinned Countries ({watchlist.length})
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {watchlist.map((item) => (
            <div
              key={item.iso3}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs text-slate-200"
            >
              <Link href={`/countries/${item.iso3}`} className="font-semibold hover:text-cyan-400 flex items-center gap-1">
                {item.name} ({item.iso3})
                <ArrowUpRight className="h-3 w-3 opacity-60" />
              </Link>
              <button
                onClick={() => removeCountry(item.iso3)}
                className="text-slate-500 hover:text-red-400 transition-colors"
                title="Remove from watchlist"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Active Threshold Alert Rules */}
      {alerts.length > 0 && (
        <div className="space-y-2 pt-2 border-t border-slate-800/60">
          <span className="text-xs font-semibold text-slate-300 flex items-center gap-1">
            <Bell className="h-3.5 w-3.5 text-purple-400" />
            Active Alert Thresholds ({alerts.length})
          </span>

          <div className="grid gap-2 sm:grid-cols-2">
            {alerts.map((rule) => (
              <div
                key={rule.id}
                className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950 p-2.5 text-xs"
              >
                <div>
                  <div className="font-semibold text-slate-200">
                    {rule.countryName} ({rule.iso3})
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {rule.indicatorName} {rule.direction === 'greater_than' ? '>' : '<'} {rule.threshold}
                  </div>
                </div>
                <button
                  onClick={() => removeAlert(rule.id)}
                  className="text-slate-500 hover:text-red-400 p-1"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add Alert Modal Form */}
      {isAlertModalOpen && (
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-3 mt-3">
          <h4 className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
            <Shield className="h-3.5 w-3.5" /> Configure Threshold Alert Rule
          </h4>
          <div className="grid gap-2 sm:grid-cols-2 text-xs">
            <div>
              <label className="text-[11px] text-slate-400">Country ISO-3</label>
              <input
                type="text"
                value={newIso3}
                onChange={(e) => {
                  setNewIso3(e.target.value.toUpperCase());
                  setNewCountryName(e.target.value.toUpperCase());
                }}
                className="w-full rounded border border-slate-800 bg-slate-900 p-1.5 text-slate-100"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-400">Indicator</label>
              <select
                value={selectedInd}
                onChange={(e) => setSelectedInd(e.target.value)}
                className="w-full rounded border border-slate-800 bg-slate-900 p-1.5 text-slate-100"
              >
                {INITIAL_INDICATORS.map((ind) => (
                  <option key={ind.code} value={ind.code}>
                    {ind.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[11px] text-slate-400">Condition</label>
              <select
                value={direction}
                onChange={(e) => setDirection(e.target.value as 'greater_than' | 'less_than')}
                className="w-full rounded border border-slate-800 bg-slate-900 p-1.5 text-slate-100"
              >
                <option value="greater_than">Greater than (&gt;)</option>
                <option value="less_than">Less than (&lt;)</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] text-slate-400">Threshold Value</label>
              <input
                type="number"
                step="any"
                value={threshold}
                onChange={(e) => setThreshold(parseFloat(e.target.value) || 0)}
                className="w-full rounded border border-slate-800 bg-slate-900 p-1.5 text-slate-100"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button
              onClick={() => setIsAlertModalOpen(false)}
              className="rounded px-2.5 py-1 text-xs text-slate-400 hover:text-slate-200"
            >
              Cancel
            </button>
            <button
              onClick={handleAddAlert}
              className="rounded bg-cyan-600 px-3 py-1 text-xs font-semibold text-white hover:bg-cyan-500"
            >
              Save Rule
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
