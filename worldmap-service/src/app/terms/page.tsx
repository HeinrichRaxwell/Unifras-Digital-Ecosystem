import { Header } from '@/components/header';
import Link from 'next/link';

export const metadata = {
  title: 'Terms & Data License | World Economy Map',
  description: 'Terms of service, data licenses, and API disclaimers for World Economy Map.',
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      <Header />
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 space-y-6 text-xs text-slate-300 leading-relaxed">
        <h1 className="text-2xl font-bold text-slate-100">Terms of Service & Data License</h1>
        <p className="text-slate-400">Last updated: August 6, 2026</p>

        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-slate-100">1. Data License & Source Credit</h2>
          <p>
            Macroeconomic data shown on World Economy Map is redistributed in accordance with the World Bank Open Data Terms of Use and International Monetary Fund DataMapper terms.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-slate-100">2. No Investment Advice Disclaimer</h2>
          <p>
            This dashboard is provided strictly for educational, research, and policy analysis purposes. It does not constitute financial, investment, or trading advice. Forecast figures are subject to statistical uncertainty and routine institutional revision.
          </p>
        </section>

        <div className="pt-6 border-t border-slate-800">
          <Link href="/" className="text-cyan-400 hover:underline">
            ← Return to Dashboard
          </Link>
        </div>
      </main>
    </div>
  );
}
