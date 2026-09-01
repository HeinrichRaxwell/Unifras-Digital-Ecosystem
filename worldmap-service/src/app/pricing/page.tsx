import { Header } from '@/components/header';
import { Check, Sparkles } from 'lucide-react';

export const metadata = {
  title: 'Pricing & API Access Tiers | World Economy Map',
  description: 'Plans and API access tiers for students, researchers, financial analysts, and enterprise platforms.',
};

export default function PricingPage() {
  const tiers = [
    {
      name: 'Free',
      price: '$0',
      period: 'forever',
      description: 'Public macroeconomic dashboard & interactive map.',
      features: ['Interactive World Map', '8 Primary World Bank indicators', 'Ranking table & country search', 'Device-only watchlist'],
      buttonText: 'Current Plan',
      buttonVariant: 'secondary',
    },
    {
      name: 'Student',
      price: '$9',
      period: 'per month',
      description: 'Ideal for academic researchers and university students.',
      features: [
        'All Free features',
        '25-year historical time-series charts',
        'Multi-country comparison tool (5 countries)',
        'Methodology & data dictionary access',
      ],
      buttonText: 'Start Student Access',
      buttonVariant: 'outline',
    },
    {
      name: 'Pro',
      price: '$29',
      period: 'per month',
      popular: true,
      description: 'For economists, policy analysts, and financial consultants.',
      features: [
        'All Student features',
        'Unlimited CSV & Excel (.xlsx) exports',
        'Economic Scorecard analytical models',
        'Data-backed automated narrative engine',
        'Threshold alert rules & notification feeds',
      ],
      buttonText: 'Upgrade to Pro',
      buttonVariant: 'primary',
    },
    {
      name: 'Business',
      price: '$99',
      period: 'per month',
      description: 'For corporate strategy teams, fintech apps, and media.',
      features: [
        'All Pro features',
        'Dedicated REST API Key (100k requests/mo)',
        'Data update Webhooks (real-time payload)',
        'Bulk database export streams',
        'Commercial data redistribution license',
      ],
      buttonText: 'Get Business API',
      buttonVariant: 'outline',
    },
    {
      name: 'Enterprise',
      price: 'Custom',
      period: 'tailored SLA',
      description: 'Custom infrastructure for central banks and global platforms.',
      features: [
        'All Business features',
        'Unlimited API rate limits & 99.99% SLA',
        'Custom indicator integration & private DB',
        'Dedicated account manager & 24/7 support',
      ],
      buttonText: 'Contact Sales',
      buttonVariant: 'outline',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      <Header />

      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-950/40 px-3 py-1 text-xs font-semibold text-cyan-300">
            <Sparkles className="h-3.5 w-3.5" /> Tiered Platform Access
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-100 sm:text-4xl">
            Flexible Plans for Every Analyst
          </h1>
          <p className="text-xs text-slate-400">
            From free public macroeconomic exploration to high-throughput REST API streams and enterprise analytics.
          </p>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid gap-6 md:grid-cols-3 lg:grid-cols-5">
          {tiers.map((tier) => (
            <div
              key={tier.name}
              className={`relative flex flex-col justify-between rounded-xl border p-5 transition-all backdrop-blur-md ${
                tier.popular
                  ? 'border-cyan-500 bg-slate-900/90 shadow-2xl shadow-cyan-950/50 ring-1 ring-cyan-500'
                  : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
              }`}
            >
              {tier.popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-cyan-600 px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white shadow">
                  Most Popular
                </span>
              )}

              <div className="space-y-4">
                <div>
                  <h3 className="text-base font-bold text-slate-100">{tier.name}</h3>
                  <p className="text-[11px] text-slate-400 mt-1 min-h-[32px]">{tier.description}</p>
                </div>

                <div className="border-t border-b border-slate-800/80 py-3">
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-extrabold text-slate-100">{tier.price}</span>
                    <span className="text-[11px] text-slate-400">/{tier.period}</span>
                  </div>
                </div>

                <ul className="space-y-2 text-xs text-slate-300">
                  {tier.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <Check className="h-3.5 w-3.5 text-cyan-400 shrink-0 mt-0.5" />
                      <span className="text-[11px] leading-snug">{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-6">
                <button
                  className={`w-full rounded-lg py-2 text-xs font-semibold transition-colors ${
                    tier.buttonVariant === 'primary'
                      ? 'bg-cyan-600 text-white hover:bg-cyan-500'
                      : 'border border-slate-700 bg-slate-800 text-slate-200 hover:border-cyan-500 hover:text-cyan-300'
                  }`}
                >
                  {tier.buttonText}
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
