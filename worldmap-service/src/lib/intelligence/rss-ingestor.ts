import { XMLParser } from 'fast-xml-parser';
import { NewsArticleItem, RSSFeedConfig, SourceHealthRecord } from './feed-types';
import { normalizeRawArticle } from './article-normalizer';
import { deduplicateArticles } from './deduplicator';

// SSRF Guard: Deny fetching local/private IP address space
export function isAllowedExternalUrl(urlStr: string): boolean {
  try {
    const url = new URL(urlStr);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return false;

    const hostname = url.hostname.toLowerCase();

    // Prevent localhost, loopback, private RFC1918 IPs, and AWS metadata endpoint
    if (
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname === '::1' ||
      hostname === '169.254.169.254' ||
      hostname.startsWith('10.') ||
      hostname.startsWith('192.168.') ||
      hostname.startsWith('172.16.')
    ) {
      return false;
    }

    return true;
  } catch {
    return false;
  }
}

interface RawXmlObj {
  title?: string | { '#text'?: string };
  description?: string | { '#text'?: string };
  summary?: string;
  content?: string;
  link?: string | { '@_href'?: string; '#text'?: string };
  pubDate?: string;
  published?: string;
  updated?: string;
}

export async function fetchAndIngestFeed(
  feedConfig: RSSFeedConfig
): Promise<{ articles: NewsArticleItem[]; health: SourceHealthRecord }> {
  const startTime = Date.now();
  const fetchedAt = new Date().toISOString();

  if (!isAllowedExternalUrl(feedConfig.feed_url)) {
    return {
      articles: [],
      health: {
        source_id: feedConfig.id,
        source_name: feedConfig.name,
        source_url: feedConfig.source_url,
        feed_url: feedConfig.feed_url,
        last_status: 403,
        last_fetch_at: fetchedAt,
        last_success_at: null,
        latency_ms: 0,
        records_fetched: 0,
        records_rejected: 0,
        error_message: 'SSRF Violation: Target URL blocked',
        is_healthy: false,
      },
    };
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000); // 8-second HTTP timeout

    const res = await fetch(feedConfig.feed_url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Global-Economic-Intelligence-Monitor/1.0 (+https://worldeconomymap.org)',
        Accept: 'application/rss+xml, application/xml, text/xml, application/atom+xml',
      },
    });

    clearTimeout(timeout);

    const latency = Date.now() - startTime;

    if (!res.ok) {
      return {
        articles: [],
        health: {
          source_id: feedConfig.id,
          source_name: feedConfig.name,
          source_url: feedConfig.source_url,
          feed_url: feedConfig.feed_url,
          last_status: res.status,
          last_fetch_at: fetchedAt,
          last_success_at: null,
          latency_ms: latency,
          records_fetched: 0,
          records_rejected: 0,
          error_message: `HTTP Error ${res.status}: ${res.statusText}`,
          is_healthy: false,
        },
      };
    }

    const xmlText = await res.text();
    const parser = new XMLParser({
      ignoreAttributes: false,
      attributeNamePrefix: '@_',
    });

    const parsed = parser.parse(xmlText);

    // Extract item array from RSS 2.0 or Atom payload
    let rawItems: RawXmlObj[] = [];
    if (parsed.rss?.channel?.item) {
      rawItems = Array.isArray(parsed.rss.channel.item) ? parsed.rss.channel.item : [parsed.rss.channel.item];
    } else if (parsed.feed?.entry) {
      rawItems = Array.isArray(parsed.feed.entry) ? parsed.feed.entry : [parsed.feed.entry];
    }

    const normalizedArticles: NewsArticleItem[] = [];
    let rejectedCount = 0;

    for (const raw of rawItems) {
      const title = typeof raw.title === 'string' ? raw.title : raw.title?.['#text'];
      const link = typeof raw.link === 'string' ? raw.link : raw.link?.['@_href'] || raw.link?.['#text'];
      const summary = typeof raw.description === 'string' ? raw.description : raw.description?.['#text'] || raw.summary || raw.content;
      const pubDate = raw.pubDate || raw.published || raw.updated;

      if (title && link) {
        normalizedArticles.push(normalizeRawArticle(title, link, summary, pubDate, feedConfig));
      } else {
        rejectedCount++;
      }
    }

    const deduplicated = deduplicateArticles(normalizedArticles);

    return {
      articles: deduplicated,
      health: {
        source_id: feedConfig.id,
        source_name: feedConfig.name,
        source_url: feedConfig.source_url,
        feed_url: feedConfig.feed_url,
        last_status: 200,
        last_fetch_at: fetchedAt,
        last_success_at: fetchedAt,
        latency_ms: latency,
        records_fetched: deduplicated.length,
        records_rejected: rejectedCount,
        error_message: null,
        is_healthy: true,
      },
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return {
      articles: [],
      health: {
        source_id: feedConfig.id,
        source_name: feedConfig.name,
        source_url: feedConfig.source_url,
        feed_url: feedConfig.feed_url,
        last_status: 500,
        last_fetch_at: fetchedAt,
        last_success_at: null,
        latency_ms: Date.now() - startTime,
        records_fetched: 0,
        records_rejected: 0,
        error_message: msg,
        is_healthy: false,
      },
    };
  }
}
