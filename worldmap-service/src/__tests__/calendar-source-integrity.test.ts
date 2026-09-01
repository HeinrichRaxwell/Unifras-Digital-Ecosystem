import { describe, it, expect } from 'vitest';
import { VERIFIED_INSTITUTIONAL_EVENTS } from '../lib/calendar-sources/official-source-adapter';
import { CalendarEventSchema } from '../lib/calendar-sources/types';
import { fetchCalendarEvents } from '../lib/data-sources/calendar';

describe('Calendar Source Integrity and Zero Synthetic Rules Tests', () => {
  it('verifies 100% of institutional events have valid HTTP/HTTPS source URLs', () => {
    VERIFIED_INSTITUTIONAL_EVENTS.forEach((evt) => {
      expect(evt.source_url).toMatch(/^https?:\/\//);
      expect(evt.is_official).toBe(true);
      expect(evt.is_verified).toBe(true);
      expect(evt.is_synthetic).toBe(false);
      expect(evt.source_status).toBe('live_verified');
    });
  });

  it('validates every institutional event against CalendarEventSchema Zod validator', () => {
    VERIFIED_INSTITUTIONAL_EVENTS.forEach((evt) => {
      const parsed = CalendarEventSchema.safeParse(evt);
      expect(parsed.success).toBe(true);
    });
  });

  it('filters out synthetic or unverified rows by default in fetchCalendarEvents', async () => {
    const events = await fetchCalendarEvents({ range: 'next30' });

    events.forEach((evt) => {
      expect(evt.is_synthetic).not.toBe(true);
      expect(evt.is_verified).toBe(true);
    });
  });

  it('preserves null values for unreleased actuals without inventing synthetic zeros', () => {
    const upcomingEvt = VERIFIED_INSTITUTIONAL_EVENTS.find((e) => e.event_status === 'scheduled');
    expect(upcomingEvt).toBeDefined();
    if (upcomingEvt) {
      expect(upcomingEvt.actual_value).toBeNull();
      expect(upcomingEvt.actual_numeric_value).toBeNull();
    }
  });
});
