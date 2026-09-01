import { z } from 'zod';
import { EconomicObservationRecord } from '../data-sources/types';
import { getIndicatorByCode } from '../indicators/catalog';

export const ObservationSchema = z.object({
  country_iso3: z.string().length(3).transform((val) => val.toUpperCase()),
  indicator_code: z.string().min(1),
  period: z.number().int().min(1900).max(2100),
  value: z.number().nullable(),
  unit: z.string().default(''),
  source: z.enum(['World Bank', 'IMF']),
  source_url: z.string().url(),
  status: z.enum(['actual', 'estimate', 'forecast']),
  fetched_at: z.string(),
  published_at: z.string().nullable().optional(),
  raw_payload: z.record(z.string(), z.unknown()).nullable().optional(),
  validation_status: z.enum(['valid', 'warning', 'invalid']).default('valid'),
});

export interface DataValidationResult {
  isValid: boolean;
  validationStatus: 'valid' | 'warning' | 'invalid';
  isDeflation: boolean;
  isStale: boolean;
  warnings: string[];
}

export function validateObservationRecord(
  record: Partial<EconomicObservationRecord>
): DataValidationResult {
  const warnings: string[] = [];
  const validationStatus: 'valid' | 'warning' | 'invalid' = 'valid';
  let isDeflation = false;
  let isStale = false;

  const currentYear = new Date().getFullYear();

  if (!record.country_iso3 || record.country_iso3.length !== 3) {
    return {
      isValid: false,
      validationStatus: 'invalid',
      isDeflation: false,
      isStale: false,
      warnings: ['Invalid or missing ISO-3 country code'],
    };
  }

  if (!record.period || record.period < 1900 || record.period > currentYear + 10) {
    return {
      isValid: false,
      validationStatus: 'invalid',
      isDeflation: false,
      isStale: false,
      warnings: [`Invalid period year: ${record.period}`],
    };
  }

  const indicatorDef = record.indicator_code ? getIndicatorByCode(record.indicator_code) : undefined;

  // Stale detection
  if (record.period && indicatorDef) {
    if (currentYear - record.period > indicatorDef.staleThresholdYears) {
      isStale = true;
      warnings.push(`Data period (${record.period}) is older than ${indicatorDef.staleThresholdYears} years threshold.`);
    }
  }

  // Value specific checks
  if (record.value !== null && record.value !== undefined) {
    // Non-negative checks for GDP & Population
    if (
      (record.indicator_code === 'NY.GDP.MKTP.CD' ||
        record.indicator_code === 'NY.GDP.PCAP.CD' ||
        record.indicator_code === 'SP.POP.TOTL' ||
        record.indicator_code === 'SL.UEM.TOTL.ZS' ||
        record.indicator_code === 'IMF_LUR' ||
        record.indicator_code === 'IMF_GGXWDG_NGDP') &&
      record.value < 0
    ) {
      warnings.push(`Value ${record.value} cannot be negative for indicator ${record.indicator_code}`);
      return {
        isValid: false,
        validationStatus: 'invalid',
        isDeflation: false,
        isStale,
        warnings,
      };
    }

    // Deflation check for inflation indicators
    if (
      (record.indicator_code === 'FP.CPI.TOTL.ZG' || record.indicator_code === 'IMF_PCPIPCH') &&
      record.value < 0
    ) {
      isDeflation = true;
    }
  }

  return {
    isValid: true,
    validationStatus,
    isDeflation,
    isStale,
    warnings,
  };
}
