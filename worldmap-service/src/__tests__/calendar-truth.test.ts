import { describe, it, expect } from 'vitest';
import { VERIFIED_INSTITUTIONAL_EVENTS } from '../lib/calendar-sources/official-source-adapter';
import { CalendarEventSchema } from '../lib/calendar-sources/types';
import { fetchCalendarEvents } from '../lib/data-sources/calendar';

describe('Calendar Forensic Truth and Evidence Verification Tests', () => {
  it('ensures no future event shows an actual value before its scheduled release time', () => {
    const now = new Date('2026-08-06T07:58:00.000Z');

    VERIFIED_INSTITUTIONAL_EVENTS.forEach((evt) => {
      const scheduledTime = new Date(evt.scheduled_at);
      if (scheduledTime > now) {
        expect(evt.actual_value).toBeNull();
        expect(evt.actual_numeric_value).toBeNull();
        expect(evt.event_status).toBe('scheduled');
      }
    });
  });

  it('verifies RBA Statement on Monetary Policy is scheduled for August 11, 2026', () => {
    const rbaEvent = VERIFIED_INSTITUTIONAL_EVENTS.find((e) => e.indicator_code === 'RBA_SOMP');
    expect(rbaEvent).toBeDefined();
    if (rbaEvent) {
      expect(rbaEvent.scheduled_date).toBe('2026-08-11');
      expect(rbaEvent.schedule_source_url).toBe('https://www.rba.gov.au/monetary-policy/calendar.html');
      expect(rbaEvent.actual_value).toBeNull();
    }
  });

  it('verifies German Factory Orders Destatis official release metrics (3.10% Actual, 0.30% Forecast)', () => {
    const destatisOrders = VERIFIED_INSTITUTIONAL_EVENTS.find((e) => e.indicator_code === 'DEU_FACTORY_ORDERS');
    expect(destatisOrders).toBeDefined();
    if (destatisOrders) {
      expect(destatisOrders.actual_value).toBe('3.10%');
      expect(destatisOrders.forecast_value).toBe('0.30%');
      expect(destatisOrders.previous_value).toBe('0.30%');
      expect(destatisOrders.actual_source_url).toBe('https://www.destatis.de/EN/Press/2026/08/PE26_301_421.html');
    }
  });

  it('verifies ECB Economic Bulletin Accounts contains official ECB schedule URL', () => {
    const ecbEvent = VERIFIED_INSTITUTIONAL_EVENTS.find((e) => e.indicator_code === 'ECB_ACCOUNTS');
    expect(ecbEvent).toBeDefined();
    if (ecbEvent) {
      expect(ecbEvent.schedule_source_url).toBe('https://www.ecb.europa.eu/press/govcdec/mpo/2026/html/index.en.html');
    }
  });

  it('validates every event against CalendarEventSchema Zod validator with field evidence URLs', () => {
    VERIFIED_INSTITUTIONAL_EVENTS.forEach((evt) => {
      const parsed = CalendarEventSchema.safeParse(evt);
      expect(parsed.success).toBe(true);
    });
  });

  it('excludes unverified or synthetic events by default in fetchCalendarEvents', async () => {
    const events = await fetchCalendarEvents({ range: 'next30' });
    events.forEach((evt) => {
      expect(evt.is_synthetic).not.toBe(true);
      expect(evt.is_verified).toBe(true);
    });
  });
});
