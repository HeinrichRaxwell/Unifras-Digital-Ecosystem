import { Bell, ShieldCheck, Plus } from 'lucide-react';

export default function AlertsPage() {
  const activeAlertRules = [
    {
      id: 'rule-idn-cpi',
      title: 'BPS Indonesia Inflation Threshold Alert',
      ruleType: 'Indicator Threshold',
      target: 'Indonesia (IDN)',
      condition: 'CPI Inflation > 3.5%',
      delivery: 'Device Only',
      status: 'Active',
    },
    {
      id: 'rule-us-jobless',
      title: 'US Jobless Claims Spike Alert',
      ruleType: 'News & Release Signal',
      target: 'United States (USA)',
      condition: 'Initial Claims > 260K',
      delivery: 'Device Only',
      status: 'Active',
    },
    {
      id: 'rule-deu-orders',
      title: 'Destatis Germany Factory Orders Surprises',
      ruleType: 'Surprise Deviation',
      target: 'Germany (DEU)',
      condition: 'Actual vs Forecast Surprise > 1.5%',
      delivery: 'Device Only',
      status: 'Active',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-cyan-400" />
            <h1 className="text-lg font-bold text-slate-100 font-sans">User Watchlists & Intelligence Alerts</h1>
            <span className="rounded bg-cyan-950 px-2 py-0.5 text-[10px] font-mono font-bold text-cyan-300 border border-cyan-800/60">
              DEVICE ONLY / LOCAL
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Configure local device-only notification watchlists for macroeconomic releases, inflation thresholds, and news signals.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <button className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-600 px-3 py-1.5 font-bold text-white hover:bg-cyan-500 transition-colors">
            <Plus className="h-3.5 w-3.5" /> Create Alert Rule
          </button>
        </div>
      </div>

      {/* Security Protection Notice */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 text-xs text-slate-300 flex items-center gap-3">
        <ShieldCheck className="h-5 w-5 text-emerald-400 shrink-0" />
        <div className="space-y-0.5">
          <p className="font-bold text-slate-200">Webhook Security & SSRF Protection Active</p>
          <p className="text-slate-400 text-[11px]">
            Custom webhook notifications enforce strict URL allowlisting. Target endpoints targeting local loopback addresses (127.0.0.1, localhost) or private RFC1918 networks are automatically blocked.
          </p>
        </div>
      </div>

      {/* Active Rules Grid */}
      <div className="space-y-4">
        <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">
          Configured Notification Watchlists ({activeAlertRules.length})
        </h2>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {activeAlertRules.map((rule) => (
            <div key={rule.id} className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-3 flex flex-col justify-between">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-mono text-cyan-400 font-semibold">{rule.ruleType}</span>
                  <span className="rounded bg-emerald-950 px-2 py-0.5 text-[10px] font-mono text-emerald-300 border border-emerald-800/60">
                    {rule.status}
                  </span>
                </div>
                <h3 className="font-bold text-slate-100 text-sm">{rule.title}</h3>
                <div className="text-xs text-slate-400 font-mono">Target: <strong>{rule.target}</strong></div>
                <div className="text-xs text-slate-300 bg-slate-900 p-2 rounded border border-slate-800 font-mono">
                  Condition: {rule.condition}
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono pt-2 border-t border-slate-800/60">
                <span>Delivery: <strong>{rule.delivery}</strong></span>
                <button className="text-rose-400 hover:underline">Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
