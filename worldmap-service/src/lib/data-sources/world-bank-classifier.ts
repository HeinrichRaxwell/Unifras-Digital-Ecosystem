export interface WBCountryMetadataItem {
  id: string;
  iso2Code: string;
  name: string;
  region?: { id: string; iso2code: string; value: string };
  adminregion?: { id: string; iso2code: string; value: string };
  incomeLevel?: { id: string; iso2code: string; value: string };
  lendingType?: { id: string; iso2code: string; value: string };
  capitalCity?: string;
  longitude?: string;
  latitude?: string;
}

export interface EntityClassificationResult {
  iso2: string;
  iso3: string;
  name: string;
  entityType: 'individual_country' | 'aggregate' | 'unknown';
  isAggregate: boolean;
  aggregateType: 'region' | 'income_group' | 'lending_type' | 'economic_group' | 'demographic_group' | 'other' | null;
  region: string | null;
  incomeLevel: string | null;
  lendingType: string | null;
  sourceRegionCode: string | null;
  sourceIncomeLevelCode: string | null;
  sourceLendingTypeCode: string | null;
}

// Known Aggregate ISO3 Codes allowlist for fallback & explicit safety
export const KNOWN_AGGREGATE_ISO3_CODES = new Set([
  'WLD', 'OED', 'PST', 'IBT', 'IBD', 'LMY', 'MIC', 'EAS', 'NAC', 'ECS',
  'LTE', 'EAP', 'EMU', 'EAR', 'LCN', 'AFE', 'AFR', 'AFW', 'ARB', 'BEA',
  'BEC', 'BHI', 'BLA', 'BMN', 'BSS', 'CAA', 'CEA', 'CLA', 'CME', 'CSA',
  'FCS', 'HIC', 'HPC', 'IDA', 'IDB', 'IDX', 'LAC', 'LDC', 'LIC', 'LMC',
  'MEA', 'MNA', 'NOC', 'OEC', 'OSS', 'PRE', 'PSS', 'SAS', 'SSA', 'SSF',
  'SST', 'SXR', 'TEC', 'TMN', 'TSA', 'TSS', 'UMC'
]);

export function classifyWorldBankEntity(item: WBCountryMetadataItem): EntityClassificationResult {
  const iso3 = (item.id || '').toUpperCase().trim();
  const iso2 = (item.iso2Code || '').toUpperCase().trim();
  const name = (item.name || '').trim();

  const regionId = item.region?.id ? item.region.id.toUpperCase() : 'NA';
  const regionVal = item.region?.value?.trim() || null;

  const incomeId = item.incomeLevel?.id ? item.incomeLevel.id.toUpperCase() : 'NA';
  const incomeVal = item.incomeLevel?.value?.trim() || null;

  const lendingId = item.lendingType?.id ? item.lendingType.id.toUpperCase() : 'NA';
  const lendingVal = item.lendingType?.value?.trim() || null;

  // 1. Explicit NA check or known aggregate code check
  const isRegionNA = regionId === 'NA' || !regionVal || regionVal.toLowerCase().includes('aggregate');
  const isKnownAggregate = KNOWN_AGGREGATE_ISO3_CODES.has(iso3);

  if (isRegionNA || isKnownAggregate) {
    let aggregateType: EntityClassificationResult['aggregateType'] = 'other';

    if (iso3 === 'WLD' || iso3 === 'OED' || iso3 === 'PST' || iso3 === 'FCS') {
      aggregateType = 'economic_group';
    } else if (iso3 === 'EAR' || iso3 === 'LTE' || iso3 === 'PRE') {
      aggregateType = 'demographic_group';
    } else if (incomeId !== 'NA' && (incomeVal?.toLowerCase().includes('income') || incomeId === 'HIC' || incomeId === 'LIC' || incomeId === 'LMC' || incomeId === 'UMC' || incomeId === 'MIC')) {
      aggregateType = 'income_group';
    } else if (lendingId !== 'NA' && (lendingVal?.toLowerCase().includes('ibrd') || lendingVal?.toLowerCase().includes('ida') || lendingId === 'IBD' || lendingId === 'IBT' || lendingId === 'IDA')) {
      aggregateType = 'lending_type';
    } else if (regionId !== 'NA' || name.toLowerCase().includes('asia') || name.toLowerCase().includes('africa') || name.toLowerCase().includes('europe') || name.toLowerCase().includes('america') || name.toLowerCase().includes('caribbean') || name.toLowerCase().includes('world')) {
      aggregateType = 'region';
    }

    return {
      iso2,
      iso3,
      name,
      entityType: 'aggregate',
      isAggregate: true,
      aggregateType,
      region: regionVal,
      incomeLevel: incomeVal,
      lendingType: lendingVal,
      sourceRegionCode: regionId,
      sourceIncomeLevelCode: incomeId,
      sourceLendingTypeCode: lendingId,
    };
  }

  // 2. Individual country check
  if (iso3.length === 3 && iso2.length === 2 && regionId !== 'NA') {
    return {
      iso2,
      iso3,
      name,
      entityType: 'individual_country',
      isAggregate: false,
      aggregateType: null,
      region: regionVal,
      incomeLevel: incomeVal,
      lendingType: lendingVal,
      sourceRegionCode: regionId,
      sourceIncomeLevelCode: incomeId,
      sourceLendingTypeCode: lendingId,
    };
  }

  // 3. Fallback unknown
  return {
    iso2,
    iso3,
    name,
    entityType: 'unknown',
    isAggregate: true,
    aggregateType: 'other',
    region: regionVal,
    incomeLevel: incomeVal,
    lendingType: lendingVal,
    sourceRegionCode: regionId,
    sourceIncomeLevelCode: incomeId,
    sourceLendingTypeCode: lendingId,
  };
}
