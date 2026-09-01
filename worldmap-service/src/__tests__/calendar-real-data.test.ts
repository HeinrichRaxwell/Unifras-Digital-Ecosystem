import { describe, it, expect } from 'vitest';
import { calculateDateRange } from '../lib/calendar-sources/date-range-utils';
import { CalendarEventSchema } from '../lib/calendar-sources/types';
import { formatEventTimezone, calculateSurprise } from '../lib/calendar-sources/timezone-utils';
import { VERIFIED_INSTITUTIONAL_EVENTS } from '../lib/calendar-sources/official-source-adapter';

describe('Global Economic Calendar Real Data Engine Tests', () => {
  it('calculates default Today date range correctly', () => {
    const bounds = calculateDateRange('today', null, null, 'Asia/Jakarta');
    expect(bounds.label).toBe('Today');
    expect(bounds.from).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(bounds.to).toBe(bounds.from);
  });

  it('calculates Yesterday and Tomorrow date ranges correctly', () => {
    const yesterdayBounds = calculateDateRange('yesterday', null, null, 'Asia/Jakarta');
    const tomorrowBounds = calculateDateRange('tomorrow', null, null, 'Asia/Jakarta');

    expect(yesterdayBounds.label).toBe('Yesterday');
    expect(tomorrowBounds.label).toBe('Tomorrow');
    expect(yesterdayBounds.from).not.toBe(tomorrowBounds.from);
  });

  it('calculates Next 3, Next 7, and Next 30 Days date ranges correctly', () => {
    const next3 = calculateDateRange('next3', null, null, 'Asia/Jakarta');
    const next7 = calculateDateRange('next7', null, null, 'Asia/Jakarta');
    const next30 = calculateDateRange('next30', null, null, 'Asia/Jakarta');

    expect(next3.label).toBe('Next 3 Days');
    expect(next7.label).toBe('Next 7 Days');
    expect(next30.label).toBe('Next 30 Days');
    expect(next30.to >= next7.to).toBe(true);
    expect(next7.to >= next3.to).toBe(true);
  });

  it('calculates Previous 3, Previous 7, and Custom Date ranges correctly', () => {
    const prev3 = calculateDateRange('previous3', null, null, 'Asia/Jakarta');
    const prev7 = calculateDateRange('previous7', null, null, 'Asia/Jakarta');
    const custom = calculateDateRange('custom', '2026-08-01', '2026-08-10', 'Asia/Jakarta');

    expect(prev3.label).toBe('Previous 3 Days');
    expect(prev7.label).toBe('Previous 7 Days');
    expect(custom.label).toBe('Custom Range');
    expect(custom.from).toBe('2026-08-01');
    expect(custom.to).toBe('2026-08-10');
  });

  it('validates official calendar release event using Zod', () => {
    const validEvent = {
      country_iso3: 'IDN',
      entity_name: 'Indonesia',
      event_title: 'BPS Consumer Price Index Official Release',
      event_category: 'Inflation',
      scheduled_at: '2026-08-06T04:00:00.000Z',
      scheduled_date: '2026-08-06',
      source_timezone: 'Asia/Jakarta',
      event_status: 'released',
      data_classification: 'official_data',
      impact_level: 'high',
      actual_value: '2.13%',
      actual_numeric_value: 2.13,
      forecast_value: '2.20%',
      forecast_numeric_value: 2.2,
      previous_value: '2.51%',
      previous_numeric_value: 2.51,
      unit: '%',
      period_label: 'Jul 2026',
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

  it('verifies 100% of institutional events have direct HTTP/HTTPS source URLs', () => {
    VERIFIED_INSTITUTIONAL_EVENTS.forEach((evt) => {
      expect(evt.source_url).toMatch(/^https?:\/\//);
      expect(evt.is_verified).toBe(true);
      expect(evt.is_official).toBe(true);
    });
  });

  it('formats timezone timestamps into target WIB local timezone', () => {
    const timestamp = '2026-08-06T04:00:00.000Z'; // 04:00 UTC = 11:00 WIB
    const formatted = formatEventTimezone(timestamp, 'Asia/Jakarta');

    expect(formatted.timezoneAbbr).toBe('WIB');
    expect(formatted.formattedTime).toBe('11:00');
  });

  it('computes surprise values when actual and forecast numeric values exist', () => {
    const { surpriseValue, surpriseNumeric, surpriseDirection } = calculateSurprise(2.13, 2.2, '%');

    expect(surpriseNumeric).toBe(-0.07);
    expect(surpriseValue).toBe('-0.07%');
    expect(surpriseDirection).toBe('negative');
  });
});
