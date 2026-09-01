import { describe, it, expect } from 'vitest';
import { CalendarEventSchema } from '../lib/calendar-sources/types';
import { formatEventTimezone, calculateSurprise } from '../lib/calendar-sources/timezone-utils';

describe('Global Economic Calendar Architecture Tests', () => {
  it('validates a verified institutional event using Zod CalendarEventSchema', () => {
    const validEvent = {
      country_iso3: 'IDN',
      entity_name: 'Indonesia',
      event_title: 'Q2 Real GDP Growth Official Release',
      event_category: 'GDP',
      scheduled_at: '2026-08-15T04:00:00.000Z',
      scheduled_date: '2026-08-15',
      source_timezone: 'Asia/Jakarta',
      event_status: 'scheduled',
      data_classification: 'official_data',
      impact_level: 'high',
      forecast_value: '5.10%',
      forecast_numeric_value: 5.1,
      previous_value: '5.05%',
      previous_numeric_value: 5.05,
      source_name: 'Badan Pusat Statistik (BPS)',
      source_url: 'https://www.bps.go.id',
      source_type: 'official',
      is_official: true,
      is_verified: true,
      is_forecast: false,
    };

    const parsed = CalendarEventSchema.safeParse(validEvent);
    expect(parsed.success).toBe(true);
  });

  it('converts canonical UTC timestamp into Asia/Jakarta WIB timezone correctly', () => {
    const utcTimestamp = '2026-08-15T04:00:00.000Z'; // 04:00 UTC = 11:00 WIB
    const formatted = formatEventTimezone(utcTimestamp, 'Asia/Jakarta');

    expect(formatted.timezoneAbbr).toBe('WIB');
    expect(formatted.formattedTime).toContain('11:00');
  });

  it('calculates surprise value correctly when numeric actual and forecast exist', () => {
    const { surpriseValue, surpriseNumeric, surpriseDirection } = calculateSurprise(5.2, 5.0, '%');

    expect(surpriseNumeric).toBe(0.2);
    expect(surpriseValue).toBe('+0.20%');
    expect(surpriseDirection).toBe('positive');
  });

  it('returns null surprise when actual value is pending or null', () => {
    const { surpriseValue, surpriseNumeric } = calculateSurprise(null, 5.1, '%');

    expect(surpriseValue).toBe(null);
    expect(surpriseNumeric).toBe(null);
  });
});
