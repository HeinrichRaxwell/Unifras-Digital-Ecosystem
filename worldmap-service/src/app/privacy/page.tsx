import { Header } from '@/components/header';
import Link from 'next/link';

export const metadata = {
  title: 'Privacy Policy | World Economy Map',
  description: 'Privacy Policy and data practices for World Economy Map.',
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      <Header />
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 space-y-6 text-xs text-slate-300 leading-relaxed">
        <h1 className="text-2xl font-bold text-slate-100">Privacy Policy</h1>
        <p className="text-slate-400">Last updated: August 6, 2026</p>
        <p>
          World Economy Map respects your privacy. We do not collect or track personal user data, cookies, or financial credentials. All user watchlists and alert preferences are stored exclusively on your local device via standard browser `localStorage`.
        </p>
        <h2 className="text-sm font-semibold text-slate-100 pt-2">External API Attribution</h2>
        <p>
          Public macroeconomic indicators displayed on this dashboard are fetched directly from World Bank and IMF public open APIs. No user activity is transmitted to external providers.
        </p>
        <div className="pt-6 border-t border-slate-800">
          <Link href="/" className="text-cyan-400 hover:underline">
            ← Return to Dashboard
          </Link>
        </div>
      </main>
    </div>
  );
}
