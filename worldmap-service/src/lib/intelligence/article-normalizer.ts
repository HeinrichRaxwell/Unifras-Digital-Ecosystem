import { NewsArticleItem, RSSFeedConfig } from './feed-types';
import { computeContentHash } from './deduplicator';

// Comprehensive Country Keyword Mapping for Entity Extraction
const COUNTRY_KEYWORD_MAP: Record<string, string[]> = {
  IDN: ['indonesia', 'jakarta', 'bank indonesia', 'bps', 'rupiah', 'jokowi', 'prabowo'],
  USA: ['united states', 'u.s.', 'usa', 'washington', 'federal reserve', 'fed', 'dollar', 'biden', 'trump', 'wall street'],
  GBR: ['united kingdom', 'uk', 'britain', 'london', 'bank of england', 'pound', 'sterling'],
  DEU: ['germany', 'german', 'berlin', 'destatis', 'bundesbank', 'euro'],
  JPN: ['japan', 'japanese', 'tokyo', 'bank of japan', 'boj', 'yen'],
  CHN: ['china', 'chinese', 'beijing', 'pboc', 'yuan', 'renminbi', 'xi jinping'],
  SGP: ['singapore', 'mas', 'singapore dollar'],
  AUS: ['australia', 'australian', 'canberra', 'reserve bank of australia', 'rba', 'aud'],
  FRA: ['france', 'french', 'paris', 'macron'],
  DEU_EUR: ['eurozone', 'ecb', 'european central bank', 'brussels', 'european union', 'eu'],
};

export function sanitizeHtmlText(raw: string): string {
  if (!raw) return '';
  return raw
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

export function extractCountryEntities(text: string, defaultIso3?: string): string[] {
  const normalizedText = text.toLowerCase();
  const matched = new Set<string>();

  if (defaultIso3) {
    matched.add(defaultIso3);
  }

  for (const [iso3, keywords] of Object.entries(COUNTRY_KEYWORD_MAP)) {
    for (const kw of keywords) {
      if (normalizedText.includes(kw)) {
        matched.add(iso3.split('_')[0]); // Clean composite keys
        break;
      }
    }
  }

  return Array.from(matched);
}

export function normalizeRawArticle(
  rawTitle: string,
  rawLink: string,
  rawSummary: string | null | undefined,
  rawPubDate: string | null | undefined,
  feedConfig: RSSFeedConfig
): NewsArticleItem {
  const title = sanitizeHtmlText(rawTitle);
  const canonicalUrl = rawLink.trim();
  const summary = rawSummary ? sanitizeHtmlText(rawSummary).slice(0, 300) : null;
  const publishedAt = rawPubDate ? new Date(rawPubDate).toISOString() : new Date().toISOString();
  const fetchedAt = new Date().toISOString();

  const combinedText = `${title} ${summary || ''}`;
  const countryEntities = extractCountryEntities(combinedText, feedConfig.default_country_iso3);
  const contentHash = computeContentHash(title, canonicalUrl);

  const id = `art-${contentHash.slice(0, 12)}`;

  return {
    id,
    title,
    original_url: canonicalUrl,
    source_name: feedConfig.name,
    source_url: feedConfig.source_url,
    published_at: publishedAt,
    fetched_at: fetchedAt,
    language: 'en',
    summary,
    category: feedConfig.category,
    country_entities: countryEntities,
    region_entities: [],
    topic_entities: [],
    sentiment: null,
    importance: 'medium',
    verification_status: 'verified',
    content_hash: contentHash,
    canonical_url: canonicalUrl,
    is_synthetic: false,
  };
}
