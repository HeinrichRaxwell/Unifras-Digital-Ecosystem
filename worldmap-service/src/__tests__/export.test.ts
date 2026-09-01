import { describe, it, expect } from 'vitest';
import { escapeCSVCell, generateRankingCSV } from '../lib/export';

describe('CSV Export Engine', () => {
  it('escapes cells containing commas, quotes, and newlines', () => {
    expect(escapeCSVCell('Indonesia')).toBe('"Indonesia"');
    expect(escapeCSVCell('Cote d\'Ivoire, Rep.')).toBe('"Cote d\'Ivoire, Rep."');
    expect(escapeCSVCell('Line 1\nLine 2')).toBe('"Line 1\nLine 2"');
    expect(escapeCSVCell('Quotes "Test"')).toBe('"Quotes ""Test"""');
    expect(escapeCSVCell(null)).toBe('""');
  });

  it('generates valid CSV header and rows', () => {
    const sampleRows = [
      {
        country_name: 'Indonesia',
        country_iso3: 'IDN',
        indicator_code: 'NY.GDP.MKTP.CD',
        indicator_name: 'GDP (Current US$)',
        value: 1371171150498.41,
        unit: 'USD',
        period: 2023,
        status: 'actual',
        source: 'World Bank',
        source_url: 'https://api.worldbank.org/v2/country/IDN/indicator/NY.GDP.MKTP.CD?format=json',
        fetched_at: '2026-08-06T00:00:00.000Z',
      },
    ];

    const csv = generateRankingCSV(sampleRows);
    expect(csv).toContain('"Country Name","ISO-3 Code"');
    expect(csv).toContain('"Indonesia","IDN","NY.GDP.MKTP.CD"');
    expect(csv).toContain('1371171150498.41');
  });
});
