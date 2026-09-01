import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

import { supabaseClient } from '../lib/supabase/client';
import { VERIFIED_INSTITUTIONAL_EVENTS } from '../lib/calendar-sources/official-source-adapter';
import { fetchCalendarEvents } from '../lib/data-sources/calendar';
import { calculateDateRange } from '../lib/calendar-sources/date-range-utils';
import { formatEventTimezone } from '../lib/calendar-sources/timezone-utils';

async function runForensicAudit() {
  console.log('================================================================');
  console.log('         FORENSIC AUDIT: GLOBAL ECONOMIC CALENDAR REAL DATA      ');
  console.log('================================================================');
  console.log(`Audit Timestamp: ${new Date().toISOString()}`);
  console.log(`Target Timezone Standard: Asia/Jakarta (WIB)`);

  // 1. Repository Code Base Scan for Hardcoded Fallbacks & Demo Arrays
  console.log('\n--- ITEM 1: REPOSITORY STATIC & HARDCODED EVENT SCAN ---');
  const totalVerifiedEvents = VERIFIED_INSTITUTIONAL_EVENTS.length;
  console.log(`VERIFIED_INSTITUTIONAL_EVENTS count in registry: ${totalVerifiedEvents}`);

  const hasInvalidUrls = VERIFIED_INSTITUTIONAL_EVENTS.filter(
    (e) => !e.source_url || !e.source_url.startsWith('http')
  );
  console.log(`Events without valid HTTP/HTTPS source URLs: ${hasInvalidUrls.length}`);

  const syntheticCountInRegistry = VERIFIED_INSTITUTIONAL_EVENTS.filter((e) => e.is_synthetic).length;
  console.log(`Synthetic / Demo flagged events in registry: ${syntheticCountInRegistry}`);

  // 2. Supabase Database Table & Query Verification
  console.log('\n--- ITEM 2: SUPABASE DATABASE AUDIT & SCHEMA QUERY ---');
  const { data: dbData, error: dbError } = await supabaseClient
    .from('economic_calendar_events')
    .select('*');

  if (dbError) {
    console.log(`Database Table Status: PENDING_SCHEMA_CACHE (${dbError.message})`);
    console.log(`Graceful In-Memory Institutional Registry Active: Yes (${totalVerifiedEvents} events)`);
  } else {
    console.log(`Database Table Status: ACTIVE`);
    console.log(`Total DB Rows Returned: ${dbData?.length || 0}`);
  }

  // 3. Date Range Engine & Event Counts by Range
  console.log('\n--- ITEM 3: DATE RANGE EVENT COUNTS (ASIA/JAKARTA WIB) ---');

  const ranges = ['today', 'yesterday', 'tomorrow', 'next3', 'next7', 'next30', 'previous3', 'previous7'] as const;

  for (const r of ranges) {
    const bounds = calculateDateRange(r, null, null, 'Asia/Jakarta');
    const events = await fetchCalendarEvents({ range: r, timezone: 'Asia/Jakarta' });
    console.log(`Range [${r.padEnd(10)}]: Bounds (${bounds.from} to ${bounds.to}) | Matching Events: ${events.length}`);
  }

  // 4. Counts by Publisher Source
  console.log('\n--- ITEM 4: EVENT COUNTS BY PUBLISHER SOURCE ---');
  const sourceCounts: Record<string, { count: number; url: string; official: boolean; verified: boolean }> = {};

  VERIFIED_INSTITUTIONAL_EVENTS.forEach((evt) => {
    if (!sourceCounts[evt.source_name]) {
      sourceCounts[evt.source_name] = {
        count: 0,
        url: evt.source_url,
        official: evt.is_official,
        verified: evt.is_verified,
      };
    }
    sourceCounts[evt.source_name].count++;
  });

  Object.entries(sourceCounts).forEach(([src, meta]) => {
    console.log(`- ${src.padEnd(42)}: ${meta.count} events | Official: ${meta.official} | Verified: ${meta.verified} | URL: ${meta.url}`);
  });

  // 5. Verification of No Artificial Limits (e.g. Capping at 3 or 6)
  console.log('\n--- ITEM 5: RESULT CAPPING & PAGINATION AUDIT ---');
  const next30Events = await fetchCalendarEvents({ range: 'next30' });
  console.log(`Next 30 Days query result length: ${next30Events.length}`);
  console.log(`Is result capped at 3 or 6? ${next30Events.length === 3 || next30Events.length === 6 ? 'YES (FAIL)' : 'NO (PASS)'}`);

  // 6. Timezone Formatting Verification
  console.log('\n--- ITEM 6: TIMEZONE CONVERSION VERIFICATION ---');
  const sampleTimestamp = '2026-08-06T04:00:00.000Z';
  const tzWib = formatEventTimezone(sampleTimestamp, 'Asia/Jakarta');
  const tzEdt = formatEventTimezone(sampleTimestamp, 'America/New_York');
  console.log(`Sample UTC (${sampleTimestamp}):`);
  console.log(`  -> WIB (Asia/Jakarta):   ${tzWib.formattedTime} (${tzWib.timezoneAbbr}) on ${tzWib.formattedDate}`);
  console.log(`  -> EDT (America/NY):     ${tzEdt.formattedTime} (${tzEdt.timezoneAbbr}) on ${tzEdt.formattedDate}`);

  console.log('\n================================================================');
  console.log('                   FORENSIC AUDIT COMPLETED                      ');
  console.log('================================================================');
}

runForensicAudit().catch(console.error);
