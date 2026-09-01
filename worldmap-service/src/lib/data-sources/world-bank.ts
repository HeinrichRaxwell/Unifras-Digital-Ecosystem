import { CountryRecord, EconomicObservationRecord } from './types';
import { validateObservationRecord } from '../validation/economic-data';
import { classifyWorldBankEntity } from './world-bank-classifier';

const WORLD_BANK_API_BASE = process.env.WORLD_BANK_API_BASE || 'https://api.worldbank.org/v2';

interface WBMetadata {
  page: number;
  pages: number;
  per_page: number | string;
  total: number;
}

interface WBCountryResponseItem {
  id: string;
  iso2Code: string;
  name: string;
  region: { id: string; iso2code: string; value: string };
  adminregion: { id: string; iso2code: string; value: string };
  incomeLevel: { id: string; iso2code: string; value: string };
  lendingType: { id: string; iso2code: string; value: string };
  capitalCity: string;
  longitude: string;
  latitude: string;
}

interface WBObservationResponseItem {
  indicator: { id: string; value: string };
  country: { id: string; value: string };
  countryiso3code: string;
  date: string;
  value: number | null;
  unit: string;
  obs_status: string;
  decimal: number;
}

async function fetchWithRetry<T>(url: string, retries = 4, backoffMs = 1500): Promise<T> {
  let attempt = 0;
  while (attempt < retries) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 20000);

      const response = await fetch(url, {
        headers: { Accept: 'application/json', 'User-Agent': 'WorldEconomyMap/1.0' },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP error ${response.status}: ${response.statusText}`);
      }
      const data = await response.json();
      return data as T;
    } catch (err: unknown) {
      attempt++;
      if (attempt >= retries) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, backoffMs * Math.pow(2, attempt - 1)));
    }
  }
  throw new Error(`Failed to fetch ${url} after ${retries} attempts`);
}

export async function fetchWorldBankCountries(): Promise<CountryRecord[]> {
  const url = `${WORLD_BANK_API_BASE}/country?format=json&per_page=400`;
  const rawData = await fetchWithRetry<[WBMetadata, WBCountryResponseItem[]]>(url);

  if (!Array.isArray(rawData) || rawData.length < 2 || !Array.isArray(rawData[1])) {
    throw new Error('Invalid World Bank country list API response format');
  }

  const countries: CountryRecord[] = [];

  for (const item of rawData[1]) {
    if (!item.id || item.id.length !== 3) {
      continue;
    }

    const classification = classifyWorldBankEntity(item);

    const lat = item.latitude ? parseFloat(item.latitude) : null;
    const lng = item.longitude ? parseFloat(item.longitude) : null;

    countries.push({
      iso2: classification.iso2,
      iso3: classification.iso3,
      name: classification.name,
      region: classification.region,
      income_level: classification.incomeLevel,
      latitude: isNaN(lat!) ? null : lat,
      longitude: isNaN(lng!) ? null : lng,
      entity_type: classification.entityType,
      is_aggregate: classification.isAggregate,
      aggregate_type: classification.aggregateType,
      source_region_code: classification.sourceRegionCode,
      source_income_level_code: classification.sourceIncomeLevelCode,
      source_lending_type_code: classification.sourceLendingTypeCode,
    });
  }

  return countries;
}

export async function fetchWorldBankIndicatorObservations(
  indicatorCode: string,
  unit: string
): Promise<EconomicObservationRecord[]> {
  const observations: EconomicObservationRecord[] = [];
  let page = 1;
  let totalPages = 1;

  const fetchedAt = new Date().toISOString();
  const sourceUrl = `${WORLD_BANK_API_BASE}/country/all/indicator/${indicatorCode}?format=json`;

  do {
    const pageUrl = `${sourceUrl}&page=${page}&per_page=20000`;
    const responseData = await fetchWithRetry<[WBMetadata, WBObservationResponseItem[]]>(pageUrl);

    if (!Array.isArray(responseData) || responseData.length < 2) {
      break;
    }

    const metadata = responseData[0];
    const items = responseData[1];

    if (metadata && metadata.pages) {
      totalPages = metadata.pages;
    }

    if (Array.isArray(items)) {
      for (const item of items) {
        if (!item.countryiso3code || item.countryiso3code.length !== 3) {
          continue;
        }

        const period = parseInt(item.date, 10);
        if (isNaN(period)) {
          continue;
        }

        const rawValue = item.value === undefined ? null : item.value;

        const candidateRecord: EconomicObservationRecord = {
          country_iso3: item.countryiso3code.toUpperCase(),
          indicator_code: indicatorCode,
          period,
          value: rawValue,
          unit,
          source: 'World Bank',
          source_url: `${WORLD_BANK_API_BASE}/country/${item.countryiso3code}/indicator/${indicatorCode}?format=json`,
          status: 'actual',
          fetched_at: fetchedAt,
          raw_payload: { ...item },
          validation_status: 'valid',
        };

        const validation = validateObservationRecord(candidateRecord);
        if (validation.isValid) {
          candidateRecord.validation_status = validation.validationStatus;
          observations.push(candidateRecord);
        }
      }
    }

    page++;
  } while (page <= totalPages);

  return observations;
}
