# Global Economic Calendar Implementation Audit

Date: August 6, 2026
Role: Senior Full-Stack Engineer, Data Engineer, Product Designer, QA Engineer

## Audit Matrix

| Area | Status | Evidence | Problem | Required Action |
|---|---|---|---|---|
| Calendar page | PARTIAL | `src/app/calendar/page.tsx`, `src/components/economic-calendar.tsx` | Basic filter list; lacks timezone selector, surprise calculation, event drawer, CSV export endpoint integration, and timeline/week/month view toggles. | Upgrade `/calendar` UI with timezone converter, surprise math (`actual - forecast`), drawer, and multi-view switcher. |
| Event database | PARTIAL | `supabase/migrations/20260806020000_economic_calendar.sql` | Missing `event_sources`, `event_revisions`, `event_watchlist` tables, raw JSONB payload, numeric actual/forecast columns, and deduplication indexes. | Apply new safe migration adding `event_sources`, `event_revisions`, `event_watchlist`, and full schema fields. |
| Official source adapter | MISSING | `src/lib/calendar-sources/` | Adapters not modularized; single query file without Zod validation, retry backoff, HTTP timeout, or source registry configuration. | Create `src/lib/calendar-sources/` source registry & modular adapters (IMF, World Bank, Central Banks, Curated Official). |
| Forecast/actual values | PARTIAL | `src/lib/data-sources/calendar.ts` | Strings only; lacks numeric fields for surprise computation and null actual protection against zero-conversions. | Add `actual_numeric_value`, `forecast_numeric_value`, `previous_numeric_value`, and explicit null protections. |
| Timezone support | MISSING | `src/components/economic-calendar.tsx` | Displays raw source timezone string without user timezone conversion (UTC, WIB, EDT, GMT, JST). | Implement canonical UTC timestamp storage with browser/user local timezone selection and date-shift formatting. |
| Filters | PARTIAL | `src/components/economic-calendar.tsx` | Category & Impact filters present; lacks Date Range (`from`/`to`), Classification, Source, Status, and Watchlist quick toggles. | Add full multi-criteria filter bar with shareable URL parameters. |
| CSV export | MISSING | `GET /api/calendar/export` | No dedicated calendar CSV export API route. | Create `GET /api/calendar/export` returning validated CSV stream with UTC/Local timestamps and source attributions. |
| Watchlist integration | MISSING | `src/components/economic-calendar.tsx` | Watchlist toggle not connected to calendar events or local storage watchlist. | Implement local device / Supabase `event_watchlist` persistence and UI filter. |
| Tests | PARTIAL | `src/__tests__/` | No calendar unit tests for date parsing, UTC conversion, surprise math, or REST query parameters. | Build comprehensive Vitest suite covering schema, timezone, surprise, filters, and API parameters. |

---

## Technical Action Plan

1. **Database Migration**: Apply `supabase/migrations/20260806030000_full_economic_calendar.sql` adding `economic_calendar_events`, `event_sources`, `event_revisions`, and `event_watchlist`.
2. **Data Source Architecture**: Build `src/lib/calendar-sources/` with `types.ts`, `source-registry.ts`, `official-source-adapter.ts`, `imf-publication-adapter.ts`, `world-bank-publication-adapter.ts`, and `central-bank-adapter.ts`.
3. **REST API Endpoints**: Implement `GET /api/calendar/events`, `GET /api/calendar/events/[id]`, `GET /api/calendar/upcoming`, `GET /api/calendar/today`, and `GET /api/calendar/export`.
4. **Timezone & UI Enhancements**: Add canonical UTC storage, timezone dropdown (UTC, Asia/Jakarta, America/New_York, Europe/London, Asia/Tokyo), surprise calculation, event drawer (`/calendar/events/[id]`), country calendar (`/countries/[iso3]/calendar`), and Admin Monitor (`/admin/calendar`).
