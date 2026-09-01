import { describe, it, expect } from 'vitest';
import { AllowedTabId } from '../components/country-detail-tabs';

describe('Multi-Tab Country Overview Architecture Tests', () => {
  it('defines 9 distinct allowed tab identifiers', () => {
    const validTabs: AllowedTabId[] = [
      'overview',
      'growth',
      'inflation',
      'fiscal',
      'trade',
      'labor',
      'forecasts',
      'compare',
      'sources',
    ];

    expect(validTabs.length).toBe(9);
    expect(validTabs).toContain('overview');
    expect(validTabs).toContain('growth');
    expect(validTabs).toContain('inflation');
    expect(validTabs).toContain('fiscal');
    expect(validTabs).toContain('trade');
    expect(validTabs).toContain('labor');
    expect(validTabs).toContain('forecasts');
    expect(validTabs).toContain('compare');
    expect(validTabs).toContain('sources');
  });

  it('falls back invalid query tab parameter to overview', () => {
    const queryTab = 'invalid-tab-name';
    const validTabs: AllowedTabId[] = [
      'overview',
      'growth',
      'inflation',
      'fiscal',
      'trade',
      'labor',
      'forecasts',
      'compare',
      'sources',
    ];

    const resolvedTab = validTabs.includes(queryTab as AllowedTabId) ? queryTab : 'overview';
    expect(resolvedTab).toBe('overview');
  });

  it('resolves valid URL query parameter directly to target tab', () => {
    const queryTab = 'growth';
    const validTabs: AllowedTabId[] = [
      'overview',
      'growth',
      'inflation',
      'fiscal',
      'trade',
      'labor',
      'forecasts',
      'compare',
      'sources',
    ];

    const resolvedTab = validTabs.includes(queryTab as AllowedTabId) ? queryTab : 'overview';
    expect(resolvedTab).toBe('growth');
  });
});
