'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Globe2,
  Calendar as CalendarIcon,
  Newspaper,
  TrendingUp,
  ShieldAlert,
  BarChart3,
  Bell,
  Database,
  Brain,
  Map as MapIcon,
  LayoutDashboard,
} from 'lucide-react';

export function MainNav() {
  const pathname = usePathname();

  const navItems = [
    { href: '/', label: 'Intelligence', icon: Globe2 },
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/map', label: '3D Map', icon: MapIcon },
    { href: '/economy', label: 'Economy', icon: BarChart3 },
    { href: '/calendar', label: 'Calendar', icon: CalendarIcon },
    { href: '/news', label: 'Live News', icon: Newspaper },
    { href: '/markets', label: 'Markets', icon: TrendingUp },
    { href: '/risk', label: 'Risk Monitor', icon: ShieldAlert },
    { href: '/briefings', label: 'AI Briefings', icon: Brain },
    { href: '/compare', label: 'Compare', icon: BarChart3 },
    { href: '/alerts', label: 'Alerts', icon: Bell },
    { href: '/sources', label: 'Sources', icon: Database },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800 bg-slate-950/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        {/* Brand Logo & Name */}
        <Link href="/" className="flex items-center gap-2 text-slate-100 hover:opacity-90">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-600 text-white font-bold shadow-lg shadow-cyan-950">
            <Globe2 className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-sm font-extrabold tracking-tight text-slate-100 font-sans">
              GLOBAL ECONOMIC & INTELLIGENCE MONITOR
            </h1>
            <p className="text-[10px] text-slate-400 font-mono">Verified Macroeconomic & Signal Intelligence</p>
          </div>
        </Link>

        {/* Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || (item.href !== '/' && pathname?.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  isActive
                    ? 'bg-cyan-950 text-cyan-300 border border-cyan-800/60'
                    : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Mobile Scrollable Nav */}
      <div className="lg:hidden flex overflow-x-auto border-t border-slate-800/60 px-4 py-2 gap-1 text-xs no-scrollbar">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || (item.href !== '/' && pathname?.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex shrink-0 items-center gap-1 rounded-md px-2.5 py-1 font-semibold ${
                isActive ? 'bg-cyan-900 text-cyan-200' : 'text-slate-400 hover:bg-slate-900'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </header>
  );
}
