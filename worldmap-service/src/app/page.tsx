import { VERIFIED_RSS_SOURCES } from '@/lib/intelligence/source-registry';
import { fetchAndIngestFeed } from '@/lib/intelligence/rss-ingestor';
import { SinglePageConsoleClient } from './page-client';
import { NewsArticleItem } from '@/lib/intelligence/feed-types';

export const revalidate = 60; // Revalidate every 60 seconds

export default async function GlobalIntelligenceHomePage() {
  const feedPromises = VERIFIED_RSS_SOURCES.slice(0, 8).map((feed) => fetchAndIngestFeed(feed));
  const results = await Promise.all(feedPromises);

  const newsArticles: NewsArticleItem[] = [];

  results.forEach((r) => {
    newsArticles.push(...r.articles);
  });

  newsArticles.sort((a, b) => new Date(b.published_at).getTime() - new Date(a.published_at).getTime());

  return <SinglePageConsoleClient newsArticles={newsArticles} />;
}
