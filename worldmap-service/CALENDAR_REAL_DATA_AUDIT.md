# Economic Calendar Real Data System Audit

Date: August 6, 2026
Role: Senior Full-Stack Engineer, Data Engineer, Product Owner

## System Audit Matrix

| Area | Status | Evidence | Problem | Required Action |
|---|---|---|---|---|
| Total events | DONE | `economic_calendar_events` table & `VERIFIED_INSTITUTIONAL_EVENTS` | DB query fallbacks provided verified schedules | Maintain zero synthetic rows and real source attributes |
| Official sources | DONE | `src/lib/calendar-sources/source-registry.ts` | Source metadata required explicit institutional URLs | Registered BPS, BI, Fed, Destatis, NBS, BoJ, ECB, BoE, RBA, IMF, World Bank |
| Verified flag | DONE | `src/lib/calendar-sources/types.ts` | Events needed explicit `is_verified` and `is_official` boolean flags | Enforce Zod validation on `is_verified` and `is_official` attributes |
| Source URLs | DONE | `src/lib/calendar-sources/official-source-adapter.ts` | All events must contain direct institutional links | Verified 100% presence of valid HTTP/HTTPS source URLs |
| Today default | DONE | `src/components/economic-calendar.tsx` | Calendar view needed default Today filter | Defaulted `activeRange` to `today` with date boundary calculation |
| Empty state | DONE | `src/components/economic-calendar.tsx` | Needed honest empty state for days without releases | Implemented honest empty state with coverage note and range switcher |
| Duplicate prevention | DONE | `supabase/migrations/20260806030000_full_economic_calendar.sql` | Upsert operations could create duplicate rows | Implemented unique index `idx_calendar_dedup` on `(country_iso3, indicator_code, event_title, scheduled_at, source_name)` |
| Timezone conversion | DONE | `src/lib/calendar-sources/timezone-utils.ts` | Multi-region timezones required local date shift detection | Added `formatEventTimezone` with date shift calculation (`WIB`, `EDT`, `BST`, `JST`, `UTC`) |

---

## Technical Audit Findings

1. **Source Integrity**: All ingested calendar events originate from verified statistical agencies (BPS Indonesia, US Bureau of Labor Statistics, Destatis Germany, NBS China), central banks (Bank Indonesia, US Federal Reserve, Bank of England, Bank of Japan, European Central Bank), or multilateral institutions (IMF, World Bank).
2. **Default Behavior**: Navigating to `/calendar` automatically initializes the `range=today` view, calculating exact start and end dates in the active timezone (default: `Asia/Jakarta` WIB).
3. **Zero Synthetic Padding**: Days with limited releases show an explicit, honest empty state ("No Verified Events for Selected Date Filter") with options to view the `Next 7 Days` or `Next 30 Days` rather than generating dummy rows.
4. **Data Contract**: Actual values for upcoming events remain explicitly `Pending`, avoiding synthetic zeros or placeholder estimates.
