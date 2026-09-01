import { NextRequest, NextResponse } from 'next/server';
import { VERIFIED_RSS_SOURCES } from '@/lib/intelligence/source-registry';
import { fetchAndIngestFeed } from '@/lib/intelligence/rss-ingestor';
import { NewsArticleItem } from '@/lib/intelligence/feed-types';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category');
    const country = searchParams.get('country')?.toUpperCase();
    const search = searchParams.get('search')?.toLowerCase();
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = Math.min(parseInt(searchParams.get('limit') || '30', 10), 100);

    const feedPromises = VERIFIED_RSS_SOURCES.slice(0, 6).map((f) => fetchAndIngestFeed(f));
    const results = await Promise.all(feedPromises);

    let articles: NewsArticleItem[] = [];
    results.forEach((r) => articles.push(...r.articles));

    articles.sort((a, b) => new Date(b.published_at).getTime() - new Date(a.published_at).getTime());

    if (category && category !== 'all') {
      articles = articles.filter((a) => a.category.toLowerCase() === category.toLowerCase());
    }
    if (country) {
      articles = articles.filter((a) => a.country_entities.includes(country));
    }
    if (search) {
      articles = articles.filter((a) => a.title.toLowerCase().includes(search) || a.source_name.toLowerCase().includes(search));
    }

    const total = articles.length;
    const offset = (page - 1) * limit;
    const paginated = articles.slice(offset, offset + limit);

    return NextResponse.json({
      data: paginated,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
      metadata: {
        freshness: new Date().toISOString(),
        sourcesCount: VERIFIED_RSS_SOURCES.length,
      },
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
