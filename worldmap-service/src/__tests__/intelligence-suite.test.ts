import { describe, it, expect } from 'vitest';
import { isAllowedExternalUrl } from '../lib/intelligence/rss-ingestor';
import { computeContentHash, deduplicateArticles } from '../lib/intelligence/deduplicator';
import { extractCountryEntities, sanitizeHtmlText } from '../lib/intelligence/article-normalizer';
import { calculateFreshness } from '../lib/intelligence/freshness-monitor';
import { MAP_LAYER_REGISTRY } from '../lib/map/layer-registry';

describe('Global Economic & Intelligence Suite Tests', () => {
  it('prevents SSRF attacks by blocking localhost, private IPs, and loopback URLs', () => {
    expect(isAllowedExternalUrl('http://localhost:3000/rss')).toBe(false);
    expect(isAllowedExternalUrl('http://127.0.0.1/feed.xml')).toBe(false);
    expect(isAllowedExternalUrl('http://169.254.169.254/latest/meta-data/')).toBe(false);
    expect(isAllowedExternalUrl('http://192.168.1.1/feed')).toBe(false);
    expect(isAllowedExternalUrl('http://10.0.0.1/rss')).toBe(false);
    expect(isAllowedExternalUrl('https://www.bps.go.id/id/pressrelease/rss.xml')).toBe(true);
    expect(isAllowedExternalUrl('https://www.federalreserve.gov/feeds/press_all.xml')).toBe(true);
  });

  it('correctly hashes and deduplicates syndicated news articles', () => {
    const hash1 = computeContentHash('Bank Indonesia Keeps Policy Rate at 6.25%', 'https://www.bi.go.id/news1');
    const hash2 = computeContentHash('Bank Indonesia Keeps Policy Rate at 6.25%', 'https://www.bi.go.id/news1');
    const hash3 = computeContentHash('Federal Reserve Rate Decision', 'https://www.federalreserve.gov/news2');

    expect(hash1).toBe(hash2);
    expect(hash1).not.toBe(hash3);

    const articles = [
      { id: '1', content_hash: hash1, title: 'Item 1' },
      { id: '2', content_hash: hash2, title: 'Item 1 Duplicate' },
      { id: '3', content_hash: hash3, title: 'Item 2 Unique' },
    ];

    const deduplicated = deduplicateArticles(articles);
    expect(deduplicated.length).toBe(2);
    expect(deduplicated[0].id).toBe('1');
    expect(deduplicated[1].id).toBe('3');
  });

  it('strips dangerous HTML tags to prevent XSS attacks in titles and summaries', () => {
    const raw = '<script>alert("XSS")</script><h1>Bank Indonesia</h1> <style>.body{color:red}</style> Inflation Report &amp; Analysis';
    const sanitized = sanitizeHtmlText(raw);
    expect(sanitized).not.toContain('<script>');
    expect(sanitized).not.toContain('<h1>');
    expect(sanitized).toContain('Bank Indonesia');
    expect(sanitized).toContain('Inflation Report & Analysis');
  });

  it('extracts country entities cleanly from article text', () => {
    const text = 'Bank Indonesia and Badan Pusat Statistik released CPI inflation metrics in Jakarta.';
    const entities = extractCountryEntities(text);
    expect(entities).toContain('IDN');
  });

  it('calculates freshness status and relative age correctly', () => {
    const nowISO = new Date().toISOString();
    const fresh = calculateFreshness(nowISO);
    expect(fresh.formattedAge).toBe('Just now');
    expect(fresh.isStale).toBe(false);
    expect(fresh.freshnessBadge).toBe('live');

    const twoHoursAgoISO = new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString();
    const stale = calculateFreshness(twoHoursAgoISO, 120); // 120 min max
    expect(stale.isStale).toBe(true);
    expect(stale.freshnessBadge).toBe('stale');
  });

  it('verifies 100% of spatial map layers carry valid source attribution and data types', () => {
    MAP_LAYER_REGISTRY.forEach((layer) => {
      expect(layer.id).toBeDefined();
      expect(layer.name).toBeDefined();
      expect(layer.sourceUrl).toMatch(/^https?:\/\//);
      expect(['geojson', 'scatterplot', 'heatmap', 'arc']).toContain(layer.dataType);
    });
  });
});
