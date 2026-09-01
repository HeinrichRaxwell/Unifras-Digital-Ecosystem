import Link from 'next/link';
import { VERIFIED_RSS_SOURCES } from '@/lib/intelligence/source-registry';
import { fetchAndIngestFeed } from '@/lib/intelligence/rss-ingestor';
import { NewsArticleItem } from '@/lib/intelligence/feed-types';
import { calculateFreshness } from '@/lib/intelligence/freshness-monitor';
import { Newspaper, ExternalLink, ShieldCheck, Filter, Radio, AlertCircle } from 'lucide-react';

export const revalidate = 60; // Refresh news cache every 60 seconds

export default async function LiveNewsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; search?: string; country?: string }>;
}) {
  const params = await searchParams;
  const categoryFilter = params.category || 'all';
  const searchTerm = (params.search || '').toLowerCase();
  const countryFilter = (params.country || '').toUpperCase();

  // Ingest articles from top active RSS sources
  const feedPromises = VERIFIED_RSS_SOURCES.slice(0, 8).map((feed) => fetchAndIngestFeed(feed));
  const results = await Promise.all(feedPromises);

  const allArticles: NewsArticleItem[] = [];
  const healthList = results.map((r) => r.health);

  results.forEach((r) => {
    allArticles.push(...r.articles);
  });

  // Sort by published_at descending
  allArticles.sort((a, b) => new Date(b.published_at).getTime() - new Date(a.published_at).getTime());

  // Filter articles
  const filtered = allArticles.filter((art) => {
    if (categoryFilter !== 'all' && art.category.toLowerCase() !== categoryFilter.toLowerCase()) {
      return false;
    }
    if (countryFilter && !art.country_entities.includes(countryFilter)) {
      return false;
    }
    if (searchTerm) {
      const matchTitle = art.title.toLowerCase().includes(searchTerm);
      const matchSource = art.source_name.toLowerCase().includes(searchTerm);
      return matchTitle || matchSource;
    }
    return true;
  });

  const categories = [
    'all',
    'Economy',
    'Central Banks',
    'Geopolitics',
    'Markets',
    'Energy',
    'Infrastructure',
  ];

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Newspaper className="h-5 w-5 text-cyan-400" />
            <h1 className="text-lg font-bold text-slate-100 font-sans">Live Verified News & Feed Aggregator</h1>
            <span className="rounded bg-emerald-950 px-2 py-0.5 text-[10px] font-mono font-bold text-emerald-300 border border-emerald-800/60 flex items-center gap-1">
              <Radio className="h-3 w-3 animate-pulse" /> LIVE INGESTION
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Standardized news feed ingested from official central bank press portals, national statistical offices, and international news wire feeds.
          </p>
        </div>

        {/* Health Summary Pill */}
        <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-mono text-slate-300">
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          <span>Active Sources: <strong>{healthList.filter((h) => h.is_healthy).length} / {healthList.length} Healthy</strong></span>
        </div>
      </div>

      {/* Category Navigation Bar */}
      <div className="flex flex-wrap items-center gap-1.5 text-xs border-b border-slate-800/80 pb-3">
        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider font-mono mr-2 flex items-center gap-1">
          <Filter className="h-3 w-3 text-cyan-400" /> Categories:
        </span>
        {categories.map((cat) => (
          <Link
            key={cat}
            href={`/news${cat === 'all' ? '' : `?category=${cat}`}`}
            className={`rounded-lg px-3 py-1.5 font-semibold transition-colors border ${
              categoryFilter.toLowerCase() === cat.toLowerCase()
                ? 'bg-cyan-600 border-cyan-500 text-white shadow'
                : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700 hover:text-slate-200'
            }`}
          >
            {cat === 'all' ? 'All Feeds' : cat}
          </Link>
        ))}
      </div>

      {/* Main Articles List */}
      {filtered.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((art) => {
            const fresh = calculateFreshness(art.published_at);
            return (
              <div key={art.id} className="rounded-xl border border-slate-800 bg-slate-900/90 p-4 space-y-3 flex flex-col justify-between hover:border-slate-700 transition-colors">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="rounded bg-cyan-950 px-2 py-0.5 font-mono font-bold text-cyan-300 border border-cyan-800/60">
                      {art.category}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">{fresh.formattedAge}</span>
                  </div>

                  <h3 className="font-bold text-slate-100 text-sm leading-snug line-clamp-2">{art.title}</h3>
                  {art.summary && <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">{art.summary}</p>}
                </div>

                <div className="pt-3 border-t border-slate-800/80 space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                    <span>{art.source_name}</span>
                    {art.country_entities.length > 0 && (
                      <span className="text-cyan-400">{art.country_entities.join(', ')}</span>
                    )}
                  </div>

                  <a
                    href={art.original_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950 py-1.5 text-xs font-semibold text-slate-200 hover:border-cyan-500 hover:text-cyan-300 transition-colors"
                  >
                    Open Official Source Article <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-800 bg-slate-950/60 p-8 text-center space-y-3">
          <AlertCircle className="h-8 w-8 text-slate-500" />
          <h3 className="text-sm font-bold text-slate-200">No News Items Found</h3>
          <p className="text-xs text-slate-400 max-w-md">
            No active RSS items matched the current filter for <strong>{categoryFilter}</strong>.
          </p>
          <Link href="/news" className="rounded-lg bg-cyan-600 px-4 py-2 text-xs font-bold text-white hover:bg-cyan-500">
            Reset News Filter
          </Link>
        </div>
      )}
    </div>
  );
}
