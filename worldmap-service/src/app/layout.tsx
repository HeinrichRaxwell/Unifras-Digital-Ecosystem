import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { MainNav } from '@/components/layout/main-nav';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Global Economic & Intelligence Monitor',
  description: 'Real-time verified macroeconomic data, institutional calendar, spatial signals, live news ingestion, and 3D globe analytics.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full dark antialiased`}>
      <body className="min-h-full flex flex-col bg-slate-950 text-slate-100 font-sans selection:bg-cyan-500 selection:text-white">
        <MainNav />
        <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6">{children}</main>
        <footer className="border-t border-slate-800 bg-slate-950 py-6 text-center text-xs text-slate-500 font-mono">
          <p>Global Economic & Intelligence Monitor • Verified Open Data Standard</p>
          <p className="mt-1">Data Sources: World Bank WDI, IMF WEO, Badan Pusat Statistik, Bank Indonesia, US Federal Reserve, Destatis Germany, Bank of England, ECB, RBA</p>
        </footer>
      </body>
    </html>
  );
}
