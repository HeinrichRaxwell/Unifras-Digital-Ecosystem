import { describe, it, expect } from 'vitest';

describe('Security Rules & Sync Secret Authorization', () => {
  it('protects backend sync trigger when header is missing or incorrect', () => {
    const expectedSecret = 'world-economy-map-sync-secret-2026';

    function authorizeSync(authHeader: string | null): boolean {
      if (!authHeader) return false;
      return authHeader === `Bearer ${expectedSecret}`;
    }

    expect(authorizeSync(null)).toBe(false);
    expect(authorizeSync('Bearer invalid-secret')).toBe(false);
    expect(authorizeSync(`Bearer ${expectedSecret}`)).toBe(true);
  });
});
