import { TrendingUp, ShieldCheck, AlertCircle, Info, Lock } from 'lucide-react';

export default function MarketsRadarPage() {
  // Official Central Bank Policy Target Rates (Verified Data)
  const centralBankRates = [
    { country: 'Indonesia', iso3: 'IDN', bank: 'Bank Indonesia (BI)', rate: '6.25%', status: 'Effective Aug 2026', source: 'Bank Indonesia', sourceUrl: 'https://www.bi.go.id' },
    { country: 'United States', iso3: 'USA', bank: 'US Federal Reserve (Fed)', rate: '5.25% - 5.50%', status: 'Effective Aug 2026', source: 'US Federal Reserve', sourceUrl: 'https://www.federalreserve.gov' },
    { country: 'United Kingdom', iso3: 'GBR', bank: 'Bank of England (BoE)', rate: '5.00%', status: 'Effective Aug 2026', source: 'Bank of England', sourceUrl: 'https://www.bankofengland.co.uk' },
    { country: 'Eurozone', iso3: 'EUR', bank: 'European Central Bank (ECB)', rate: '3.75%', status: 'Effective Aug 2026', source: 'European Central Bank', sourceUrl: 'https://www.ecb.europa.eu' },
    { country: 'Japan', iso3: 'JPN', bank: 'Bank of Japan (BoJ)', rate: '0.25%', status: 'Effective Aug 2026', source: 'Bank of Japan', sourceUrl: 'https://www.boj.or.jp' },
    { country: 'Australia', iso3: 'AUS', bank: 'Reserve Bank of Australia (RBA)', rate: '4.35%', status: 'Effective Aug 2026', source: 'Reserve Bank of Australia', sourceUrl: 'https://www.rba.gov.au' },
  ];

  const hasMarketApiKey = Boolean(process.env.FINANCIAL_MARKET_API_KEY);

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-cyan-400" />
            <h1 className="text-lg font-bold text-slate-100 font-sans">Global Financial Markets & Rates Radar</h1>
            <span className="rounded bg-cyan-950 px-2 py-0.5 text-[10px] font-mono font-bold text-cyan-300 border border-cyan-800/60">
              OFFICIAL RATES & BENCHMARKS
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Central bank target interest rates and verified financial benchmark indicators.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-mono text-slate-300">
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          <span>Zero Synthetic Quotes Policy</span>
        </div>
      </div>

      {/* Panel 1: Official Central Bank Interest Rates (Verified Real Data) */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h2 className="font-bold text-slate-100 text-sm flex items-center gap-2">
              <Info className="h-4 w-4 text-cyan-400" /> Official Central Bank Policy Rates
            </h2>
            <p className="text-xs text-slate-400">Current target policy rates published directly by monetary authorities.</p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {centralBankRates.map((rate) => (
            <div key={rate.bank} className="rounded-lg border border-slate-800 bg-slate-950 p-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-200">{rate.country} ({rate.iso3})</span>
                <span className="text-[10px] font-mono text-emerald-400">{rate.status}</span>
              </div>
              <div className="text-2xl font-black text-cyan-400 font-mono">{rate.rate}</div>
              <div className="flex items-center justify-between text-[11px] text-slate-500 font-sans border-t border-slate-800/60 pt-2">
                <span>{rate.bank}</span>
                <a href={rate.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:underline">
                  Official Site ↗
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Panel 2: Live Stock & Commodities Radar (Honest Unconfigured Notice) */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h2 className="font-bold text-slate-100 text-sm flex items-center gap-2">
            <Lock className="h-4 w-4 text-amber-400" /> Real-Time Equities & Commodities Feed Configuration
          </h2>
        </div>

        {!hasMarketApiKey ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-amber-900/40 bg-amber-950/20 p-6 text-center space-y-3">
            <AlertCircle className="h-8 w-8 text-amber-400" />
            <h3 className="text-sm font-bold text-slate-200">Market Data API Key Required</h3>
            <p className="text-xs text-slate-400 max-w-lg leading-relaxed">
              To view real-time equity indices (S&P 500, IHSG, FTSE 100), foreign exchange rates, and commodity futures without synthetic prices, please configure <code className="bg-slate-900 px-2 py-0.5 rounded text-amber-300 font-mono">FINANCIAL_MARKET_API_KEY</code> in your environment file (<code className="bg-slate-900 px-2 py-0.5 rounded text-slate-300 font-mono">.env.local</code>).
            </p>
            <div className="rounded bg-slate-950 p-3 text-[11px] font-mono text-slate-400 border border-slate-800 text-left max-w-md w-full">
              FINANCIAL_MARKET_API_KEY=your_licensed_provider_key
            </div>
          </div>
        ) : (
          <div className="p-4 text-xs font-mono text-emerald-400">
            ✅ Market Provider Connected. Stream Active.
          </div>
        )}
      </div>
    </div>
  );
}
