import { describe, it, expect } from 'vitest';
import { validateObservationRecord } from '../lib/validation/economic-data';

describe('Economic Data Validation Rules', () => {
  it('should validate valid GDP observation record', () => {
    const result = validateObservationRecord({
      country_iso3: 'IDN',
      indicator_code: 'NY.GDP.MKTP.CD',
      period: 2025,
      value: 1370000000000,
    });

    expect(result.isValid).toBe(true);
    expect(result.validationStatus).toBe('valid');
    expect(result.isDeflation).toBe(false);
  });

  it('should reject negative values for GDP', () => {
    const result = validateObservationRecord({
      country_iso3: 'IDN',
      indicator_code: 'NY.GDP.MKTP.CD',
      period: 2025,
      value: -500000,
    });

    expect(result.isValid).toBe(false);
    expect(result.validationStatus).toBe('invalid');
  });

  it('should preserve null values and mark as valid missing observation', () => {
    const result = validateObservationRecord({
      country_iso3: 'USA',
      indicator_code: 'NY.GDP.MKTP.CD',
      period: 2025,
      value: null,
    });

    expect(result.isValid).toBe(true);
  });

  it('should flag deflation when inflation is negative', () => {
    const result = validateObservationRecord({
      country_iso3: 'JPN',
      indicator_code: 'FP.CPI.TOTL.ZG',
      period: 2023,
      value: -0.8,
    });

    expect(result.isValid).toBe(true);
    expect(result.isDeflation).toBe(true);
  });

  it('should flag stale observations when older than threshold years', () => {
    const result = validateObservationRecord({
      country_iso3: 'DEU',
      indicator_code: 'NY.GDP.MKTP.CD',
      period: 2018, // > 2 years threshold from 2026
      value: 4000000000000,
    });

    expect(result.isValid).toBe(true);
    expect(result.isStale).toBe(true);
  });
});
