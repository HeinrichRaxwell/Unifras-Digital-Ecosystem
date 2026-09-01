import { EconomicObservationRecord } from './types';
import { validateObservationRecord } from '../validation/economic-data';

const IMF_API_BASE = process.env.IMF_API_BASE || 'https://www.imf.org/external/datamapper/api/v1';

export const IMF_INDICATOR_MAP: Record<string, { imfCode: string; name: string; unit: string }> = {
  IMF_NGDP_RPCH: { imfCode: 'NGDP_RPCH', name: 'Real GDP Growth', unit: '%' },
  IMF_PCPIPCH: { imfCode: 'PCPIPCH', name: 'Inflation Rate, Average Consumer Prices', unit: '%' },
  IMF_LUR: { imfCode: 'LUR', name: 'Unemployment Rate', unit: '%' },
  IMF_GGXWDG_NGDP: { imfCode: 'GGXWDG_NGDP', name: 'General Government Gross Debt', unit: '% of GDP' },
  IMF_BCA_NGDPD: { imfCode: 'BCA_NGDPD', name: 'Current Account Balance', unit: '% of GDP' },
  IMF_GGXCNL_NGDP: { imfCode: 'GGXCNL_NGDP', name: 'General Government Net Lending/Borrowing', unit: '% of GDP' },
};

interface IMFDataResponse {
  values?: Record<string, Record<string, Record<string, number | null>>>;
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

export async function fetchIMFIndicatorObservations(
  appIndicatorCode: string
): Promise<EconomicObservationRecord[]> {
  const config = IMF_INDICATOR_MAP[appIndicatorCode];
  if (!config) {
    throw new Error(`Unknown IMF app indicator code: ${appIndicatorCode}`);
  }

  const url = `${IMF_API_BASE}/${config.imfCode}`;
  const responseData = await fetchWithRetry<IMFDataResponse>(url);

  if (!responseData.values || !responseData.values[config.imfCode]) {
    return [];
  }

  const indicatorData = responseData.values[config.imfCode];
  const observations: EconomicObservationRecord[] = [];
  const fetchedAt = new Date().toISOString();
  const currentYear = new Date().getFullYear();

  for (const [countryKey, yearObject] of Object.entries(indicatorData)) {
    if (!countryKey || countryKey.length !== 3) {
      continue;
    }

    const iso3 = countryKey.toUpperCase();

    for (const [yearStr, rawVal] of Object.entries(yearObject)) {
      const period = parseInt(yearStr, 10);
      if (isNaN(period)) {
        continue;
      }

      const val = rawVal === undefined ? null : rawVal;

      let status: 'actual' | 'estimate' | 'forecast' = 'actual';
      if (period > currentYear) {
        status = 'forecast';
      } else if (period === currentYear) {
        status = 'estimate';
      }

      const candidateRecord: EconomicObservationRecord = {
        country_iso3: iso3,
        indicator_code: appIndicatorCode,
        period,
        value: val,
        unit: config.unit,
        source: 'IMF',
        source_url: url,
        status,
        fetched_at: fetchedAt,
        raw_payload: { imfCode: config.imfCode, iso3, period, rawValue: val },
        validation_status: 'valid',
      };

      const validation = validateObservationRecord(candidateRecord);
      if (validation.isValid) {
        candidateRecord.validation_status = validation.validationStatus;
        observations.push(candidateRecord);
      }
    }
  }

  return observations;
}
