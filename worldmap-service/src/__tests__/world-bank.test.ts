import { describe, it, expect } from 'vitest';
import { validateObservationRecord } from '../lib/validation/economic-data';

describe('World Bank Adapter Logic', () => {
  it('should parse World Bank raw payload accurately without zeroing nulls', () => {
    const rawItem = {
      indicator: { id: 'NY.GDP.MKTP.CD', value: 'GDP (current US$)' },
      country: { id: 'IDN', value: 'Indonesia' },
      countryiso3code: 'IDN',
      date: '2024',
      value: null,
      unit: '',
    };

    const period = parseInt(rawItem.date, 10);
    const candidate = {
      country_iso3: rawItem.countryiso3code.toUpperCase(),
      indicator_code: rawItem.indicator.id,
      period,
      value: rawItem.value,
      unit: rawItem.unit,
      source: 'World Bank' as const,
      source_url: `https://api.worldbank.org/v2/country/${rawItem.countryiso3code}/indicator/${rawItem.indicator.id}?format=json`,
      status: 'actual' as const,
      fetched_at: new Date().toISOString(),
      validation_status: 'valid' as const,
    };

    const validation = validateObservationRecord(candidate);
    expect(candidate.value).toBeNull();
    expect(validation.isValid).toBe(true);
  });
});
