# Economic Calendar Real Data Audit

Date: August 6, 2026
Role: Senior Full-Stack Engineer, Data Engineer, Product Designer

## System Audit Matrix

| Area | Status | Evidence | Problem | Action |
|---|---|---|---|---|
| Event Data Source | PARTIAL | `src/lib/data-sources/calendar.ts` | Relied on a small 6-item static fallback array when DB was empty | Expand to official ingestion adapters populating DB with real verified schedules |
| Default Today Filter | MISSING | `src/components/economic-calendar.tsx` | Defaulted to timeframe 'all' instead of Today in current timezone | Implement `range=today` default in UI and API with date boundary calculation |
| Date Range Filters | PARTIAL | `src/components/economic-calendar.tsx` | Only supported 'all' and '7days' | Implement `yesterday`, `today`, `tomorrow`, `next3`, `next7`, `next30`, `previous3`, `previous7`, `custom` |
| Verified Event Coverage | PARTIAL | Supabase DB | Coverage limited to a small sample of countries | Ingest schedules for BPS, BI, Fed, Destatis, NBS, BoJ, ECB, BoE, RBA, IMF, World Bank |
| Source URLs & Badges | DONE | `src/components/data-trust-layer.tsx` | Source URLs were displayed | Maintain mandatory `source_url`, `fetched_at`, and `is_official` tags |
| Timezone Support | DONE | `src/lib/calendar-sources/timezone-utils.ts` | Conversion engine exists (`WIB`, `EDT`, `CEST`, `JST`, `UTC`) | Wire timezone selector to recalculate event date boundaries dynamically |
| Honest Empty State | PARTIAL | `src/components/economic-calendar.tsx` | Generic text without contextual guidance | Upgrade to honest empty state with explicit filter adjustments and coverage notice |

---

## Action Plan

1. **Database Schema Extension**: Ensure `economic_calendar_events`, `economic_calendar_sources`, `economic_calendar_revisions` exist with full schema and deduplication indexes.
2. **Ingestion & Registry Expansion**: Create source adapters in `src/lib/calendar-sources/` for official statistical agencies and central banks.
3. **Date Range Engine**: Implement `calculateDateRange(range, timezone)` supporting all 10 quick range options.
4. **URL State Sync**: Sync all calendar filter controls with URL search parameters (`?range=today`, `?country=IDN`, etc.).
5. **REST API Extensions**: Update `GET /api/calendar/events`, create `/api/calendar/events/[id]`, `/api/calendar/today`, `/api/calendar/upcoming`, `/api/calendar/export`.
6. **UI Pages**: Upgrade `/calendar`, create `/calendar/events/[id]`, and upgrade `/countries/[iso3]/calendar`.
