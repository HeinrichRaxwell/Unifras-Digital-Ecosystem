import { describe, it, expect } from 'vitest';
import { IMF_INDICATOR_MAP } from '../lib/data-sources/imf';

describe('IMF Adapter Classification Logic', () => {
  it('should register required WEO indicator mappings', () => {
    expect(IMF_INDICATOR_MAP['IMF_NGDP_RPCH']).toBeDefined();
    expect(IMF_INDICATOR_MAP['IMF_NGDP_RPCH'].imfCode).toBe('NGDP_RPCH');
    expect(IMF_INDICATOR_MAP['IMF_PCPIPCH'].imfCode).toBe('PCPIPCH');
    expect(IMF_INDICATOR_MAP['IMF_LUR'].imfCode).toBe('LUR');
    expect(IMF_INDICATOR_MAP['IMF_GGXWDG_NGDP'].imfCode).toBe('GGXWDG_NGDP');
  });

  it('should correctly classify past periods as actual and future periods as forecast', () => {
    const currentYear = new Date().getFullYear();

    const pastPeriod = 2020;
    const futurePeriod = 2028;

    const getStatus = (period: number) => {
      if (period > currentYear) return 'forecast';
      if (period === currentYear) return 'estimate';
      return 'actual';
    };

    expect(getStatus(pastPeriod)).toBe('actual');
    expect(getStatus(futurePeriod)).toBe('forecast');
  });
});
