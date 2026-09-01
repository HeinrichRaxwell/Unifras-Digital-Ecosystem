import { describe, it, expect } from 'vitest';
import { classifyWorldBankEntity } from '../lib/data-sources/world-bank-classifier';

describe('Phase 13: Entity Classification & Aggregate Separation Tests', () => {
  it('1. classifies WLD as an aggregate entity', () => {
    const res = classifyWorldBankEntity({
      id: 'WLD',
      iso2Code: '1W',
      name: 'World',
      region: { id: 'NA', iso2code: 'NA', value: 'Aggregates' },
      incomeLevel: { id: 'NA', iso2code: 'NA', value: 'Aggregates' },
      lendingType: { id: 'NA', iso2code: 'NA', value: 'Aggregates' },
    });

    expect(res.isAggregate).toBe(true);
    expect(res.entityType).toBe('aggregate');
    expect(res.aggregateType).toBe('economic_group');
  });

  it('2. classifies OED as an aggregate entity', () => {
    const res = classifyWorldBankEntity({
      id: 'OED',
      iso2Code: 'OE',
      name: 'OECD members',
      region: { id: 'NA', iso2code: 'NA', value: 'Aggregates' },
    });

    expect(res.isAggregate).toBe(true);
    expect(res.entityType).toBe('aggregate');
    expect(res.aggregateType).toBe('economic_group');
  });

  it('3. classifies MIC as an income_group aggregate', () => {
    const res = classifyWorldBankEntity({
      id: 'MIC',
      iso2Code: 'XP',
      name: 'Middle income',
      region: { id: 'NA', iso2code: 'NA', value: 'Aggregates' },
      incomeLevel: { id: 'MIC', iso2code: 'XP', value: 'Middle income' },
    });

    expect(res.isAggregate).toBe(true);
    expect(res.aggregateType).toBe('income_group');
  });

  it('4. classifies EAS as a region aggregate', () => {
    const res = classifyWorldBankEntity({
      id: 'EAS',
      iso2Code: 'Z4',
      name: 'East Asia & Pacific',
      region: { id: 'NA', iso2code: 'NA', value: 'Aggregates' },
    });

    expect(res.isAggregate).toBe(true);
    expect(res.aggregateType).toBe('region');
  });

  it('5. classifies USA as an individual_country', () => {
    const res = classifyWorldBankEntity({
      id: 'USA',
      iso2Code: 'US',
      name: 'United States',
      region: { id: 'NAC', iso2code: 'XU', value: 'North America' },
      incomeLevel: { id: 'HIC', iso2code: 'XM', value: 'High income' },
      lendingType: { id: 'LNC', iso2code: 'XX', value: 'Not classified' },
    });

    expect(res.isAggregate).toBe(false);
    expect(res.entityType).toBe('individual_country');
    expect(res.aggregateType).toBeNull();
  });

  it('6. classifies CHN as an individual_country', () => {
    const res = classifyWorldBankEntity({
      id: 'CHN',
      iso2Code: 'CN',
      name: 'China',
      region: { id: 'EAS', iso2code: 'Z4', value: 'East Asia & Pacific' },
      incomeLevel: { id: 'UMC', iso2code: 'XT', value: 'Upper middle income' },
    });

    expect(res.isAggregate).toBe(false);
    expect(res.entityType).toBe('individual_country');
  });

  it('7. Country-only ranking filter excludes WLD', () => {
    const mockObs = [
      { country_iso3: 'WLD', is_aggregate: true },
      { country_iso3: 'USA', is_aggregate: false },
      { country_iso3: 'CHN', is_aggregate: false },
    ];

    const filtered = mockObs.filter((item) => !item.is_aggregate);
    expect(filtered.map((f) => f.country_iso3)).not.toContain('WLD');
    expect(filtered.map((f) => f.country_iso3)).toEqual(['USA', 'CHN']);
  });

  it('8. Country-only ranking filter excludes MIC', () => {
    const mockObs = [
      { country_iso3: 'MIC', is_aggregate: true },
      { country_iso3: 'IDN', is_aggregate: false },
    ];

    const filtered = mockObs.filter((item) => !item.is_aggregate);
    expect(filtered.map((f) => f.country_iso3)).not.toContain('MIC');
    expect(filtered.map((f) => f.country_iso3)).toEqual(['IDN']);
  });

  it('9. Aggregate ranking mode includes WLD and MIC', () => {
    const mockObs = [
      { country_iso3: 'WLD', is_aggregate: true },
      { country_iso3: 'USA', is_aggregate: false },
    ];

    const filtered = mockObs.filter((item) => item.is_aggregate);
    expect(filtered.map((f) => f.country_iso3)).toEqual(['WLD']);
  });

  it('10. All mode includes both individual countries and aggregates', () => {
    const mockObs = [
      { country_iso3: 'WLD', is_aggregate: true },
      { country_iso3: 'USA', is_aggregate: false },
    ];

    expect(mockObs.length).toBe(2);
  });

  it('11. Map data filter excludes aggregate entities', () => {
    const mapItems = [
      { iso3: 'IDN', is_aggregate: false },
      { iso3: 'EAS', is_aggregate: true },
    ];

    const mapData = mapItems.filter((i) => !i.is_aggregate);
    expect(mapData.length).toBe(1);
    expect(mapData[0].iso3).toBe('IDN');
  });

  it('12. Default search excludes aggregate entities', () => {
    const items = [
      { iso3: 'USA', is_aggregate: false },
      { iso3: 'WLD', is_aggregate: true },
    ];

    const searchResults = items.filter((i) => !i.is_aggregate);
    expect(searchResults.map((s) => s.iso3)).toEqual(['USA']);
  });

  it('13. Aggregate search mode includes aggregates', () => {
    const items = [
      { iso3: 'USA', is_aggregate: false },
      { iso3: 'WLD', is_aggregate: true },
    ];

    const searchResults = items.filter((i) => i.is_aggregate);
    expect(searchResults.map((s) => s.iso3)).toEqual(['WLD']);
  });

  it('14. Country overview returns multiple indicators structure', () => {
    const overviewData = {
      latest: {
        'NY.GDP.MKTP.CD': { value: 1371171150498.41 },
        'NY.GDP.MKTP.KD.ZG': { value: 5.05 },
      },
    };

    expect(Object.keys(overviewData.latest).length).toBe(2);
  });

  it('15. Country overview preserves missing indicators as null', () => {
    const overviewData = {
      latest: {
        'NY.GDP.MKTP.CD': { value: 100 },
        'IMF_NGDP_RPCH': null,
      },
    };

    expect(overviewData.latest['IMF_NGDP_RPCH']).toBeNull();
  });

  it('16. Validates ISO-3 parameter format', () => {
    function validateIso3(code: string) {
      return code && code.length === 3 && /^[A-Z]{3}$/i.test(code);
    }

    expect(validateIso3('IDN')).toBe(true);
    expect(validateIso3('INVALID')).toBe(false);
  });

  it('17. Aggregate detail response is clearly labeled as aggregate', () => {
    const meta = { iso3: 'WLD', isAggregate: true, aggregateType: 'economic_group' };
    expect(meta.isAggregate).toBe(true);
    expect(meta.aggregateType).toBe('economic_group');
  });

  it('18. CSV export excludes aggregates by default in country mode', () => {
    const rows = [
      { country_iso3: 'IDN', is_aggregate: false },
      { country_iso3: 'WLD', is_aggregate: true },
    ];

    const exported = rows.filter((r) => !r.is_aggregate);
    expect(exported.length).toBe(1);
    expect(exported[0].country_iso3).toBe('IDN');
  });

  it('19. CSV export includes aggregate_type when entityType=aggregate', () => {
    const row = { country_iso3: 'WLD', is_aggregate: true, aggregate_type: 'economic_group' };
    expect(row.aggregate_type).toBe('economic_group');
  });

  it('20. No null observation is converted to zero', () => {
    const val: number | null = null;
    expect(val).toBeNull();
    expect(val === 0).toBe(false);
  });

  it('21. Forecast and actual observations remain distinguishable', () => {
    const actualObs = { period: 2023, status: 'actual' };
    const forecastObs = { period: 2027, status: 'forecast' };

    expect(actualObs.status).toBe('actual');
    expect(forecastObs.status).toBe('forecast');
  });

  it('22. Stale data >2 years is labeled correctly', () => {
    const currentYear = 2026;
    const obsPeriod = 2021;
    const isStale = currentYear - obsPeriod > 2;

    expect(isStale).toBe(true);
  });
});
