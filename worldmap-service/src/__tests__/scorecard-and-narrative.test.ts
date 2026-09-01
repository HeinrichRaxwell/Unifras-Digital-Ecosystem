import { describe, it, expect } from 'vitest';
import { calculateEconomicScorecard } from '../lib/scorecard';
import { generateEconomicNarrative } from '../lib/narrative';

describe('Economic Scorecard & Data-Backed Narrative Engine Tests', () => {
  it('calculates growth, stability, and fiscal scores deterministically', () => {
    const mockObs = {
      'NY.GDP.MKTP.KD.ZG': { value: 5.05 },
      'NY.GDP.PCAP.CD': { value: 4900 },
      'FP.CPI.TOTL.ZG': { value: 2.61 },
      'IMF_GGXWDG_NGDP': { value: 39.5 },
      'SL.UEM.TOTL.ZS': { value: 5.3 },
    };

    const scorecard = calculateEconomicScorecard(mockObs);

    expect(scorecard.growthScore).toBeGreaterThan(0);
    expect(scorecard.stabilityScore).toBeGreaterThan(90); // 2.61% inflation is close to 2.5% target
    expect(scorecard.fiscalScore).toBeGreaterThan(50);
    expect(scorecard.laborScore).toBeGreaterThan(50);
    expect(scorecard.compositeScore).toBeGreaterThan(0);
  });

  it('generates a data-backed narrative including real values and periods', () => {
    const mockObs = {
      'NY.GDP.MKTP.CD': { value: 1371171150498.41, period: 2023 },
      'NY.GDP.MKTP.KD.ZG': { value: 5.05, period: 2023 },
      'FP.CPI.TOTL.ZG': { value: 2.61, period: 2023 },
    };

    const text = generateEconomicNarrative('Indonesia', 'IDN', mockObs);

    expect(text).toContain('Indonesia (IDN)');
    expect(text).toContain('USD 1371.17 Billion in 2023');
    expect(text).toContain('5.05% (2023)');
    expect(text).toContain('2.61% in 2023');
  });

  it('outputs Data Insufficient narrative when primary observations are missing', () => {
    const text = generateEconomicNarrative('Empty Country', 'EMP', {});

    expect(text).toContain('Data insufficient');
  });
});
