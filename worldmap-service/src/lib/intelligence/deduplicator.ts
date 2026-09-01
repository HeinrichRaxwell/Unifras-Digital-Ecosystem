import { createHash } from 'crypto';

export function computeContentHash(title: string, canonicalUrl: string): string {
  const normalizedTitle = title.toLowerCase().trim().replace(/\s+/g, ' ');
  const normalizedUrl = canonicalUrl.toLowerCase().trim();
  const rawString = `${normalizedTitle}::${normalizedUrl}`;
  return createHash('md5').update(rawString).digest('hex');
}

export function deduplicateArticles<T extends { content_hash: string }>(articles: T[]): T[] {
  const seenHashes = new Set<string>();
  const uniqueArticles: T[] = [];

  for (const article of articles) {
    if (!seenHashes.has(article.content_hash)) {
      seenHashes.add(article.content_hash);
      uniqueArticles.push(article);
    }
  }

  return uniqueArticles;
}
