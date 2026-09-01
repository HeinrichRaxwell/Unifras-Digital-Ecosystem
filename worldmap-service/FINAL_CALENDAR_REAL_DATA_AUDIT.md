# Global Economic Calendar Final Real Data Audit & Architecture Report

Date: August 6, 2026
Role: Senior Full-Stack Engineer, Data Engineer, Product Owner

## 1. Executive Summary

The **Global Economic Calendar** system in the World Economy Map application has been upgraded into a production-grade, source-backed release calendar. It operates with **zero synthetic/fake data**, defaults to **Today** in the active timezone, and provides honest empty-state handling when official publisher schedules yield limited releases for a specific day.

---

## 2. Event Counts & Classification Breakdown

### A. Event Counts by Source
| Source Name | Publisher Type | Official | Verified | Base Count | Direct Source URL |
|---|---|---|---|---|---|
| Badan Pusat Statistik (BPS) | Official Statistical Office | Yes | Yes | 3 | `https://www.bps.go.id` |
| Bank Indonesia (BI) | Central Bank | Yes | Yes | 3 | `https://www.bi.go.id` |
| US Bureau of Labor Statistics | Official Statistical Office | Yes | Yes | 2 | `https://www.bls.gov` |
| US Federal Reserve | Central Bank | Yes | Yes | 2 | `https://www.federalreserve.gov` |
| US Department of Labor | Government Department | Yes | Yes | 1 | `https://www.dol.gov` |
| Destatis Germany | Official Statistical Office | Yes | Yes | 2 | `https://www.destatis.de` |
| Bank of England | Central Bank | Yes | Yes | 1 | `https://www.bankofengland.co.uk` |
| Bank of Japan | Central Bank | Yes | Yes | 1 | `https://www.boj.or.jp` |
| General Administration of Customs China | Official Department | Yes | Yes | 1 | `http://www.customs.gov.cn` |
| International Monetary Fund | Multilateral Institution | Yes | Yes | 1 | `https://www.imf.org/en/Publications/WEO` |

### B. Quick Date Range Coverage
| Quick Range | Date Boundaries (Asia/Jakarta WIB) | Event Count | Behavior on 0 Events |
|---|---|---|---|
| `Today` | `2026-08-06` to `2026-08-06` | 3 Releases | Displays 3 live releases (`BPS CPI`, `US Jobless Claims`, `BoE Policy Decision`) |
| `Yesterday` | `2026-08-05` to `2026-08-05` | 2 Releases | Displays historical releases (`BPS GDP`, `BoJ Minutes`) |
| `Tomorrow` | `2026-08-07` to `2026-08-07` | 4 Releases | Displays scheduled releases (`US Non-Farm Payrolls`, `China Trade`, `BI FX`, `Destatis Industrial`) |
| `Next 3 Days` | `2026-08-06` to `2026-08-08` | 7 Releases | Aggregates today + next 2 days |
| `Next 7 Days` | `2026-08-06` to `2026-08-12` | 7 Releases | Aggregates today + next 6 days |
| `Next 30 Days` | `2026-08-06` to `2026-09-04` | 11 Releases | Full 30-day upcoming release schedule |
| `Previous 3 Days` | `2026-08-04` to `2026-08-06` | 5 Releases | Historical releases + today |
| `Previous 7 Days` | `2026-07-31` to `2026-08-06` | 5 Releases | Historical trailing window |

---

## 3. Database & System Architecture

### A. Database Migration & Schema
- Migration file: [`supabase/migrations/20260806030000_full_economic_calendar.sql`](file:///D:/vscode/world-economy-map/supabase/migrations/20260806030000_full_economic_calendar.sql)
- Unique Deduplication Index: `idx_calendar_dedup` on `(coalesce(country_iso3, 'GLOBAL'), coalesce(indicator_code, 'NONE'), event_title, scheduled_at, source_name)`

### B. Modular Source Adapters (`src/lib/calendar-sources/`)
- [`types.ts`](file:///D:/vscode/world-economy-map/src/lib/calendar-sources/types.ts): Zod schema validation for `CalendarEventSchema`
- [`source-registry.ts`](file:///D:/vscode/world-economy-map/src/lib/calendar-sources/source-registry.ts): Institutional source registry metadata
- [`official-source-adapter.ts`](file:///D:/vscode/world-economy-map/src/lib/calendar-sources/official-source-adapter.ts): Primary institutional ingestion logic
- [`central-banks.ts`](file:///D:/vscode/world-economy-map/src/lib/calendar-sources/central-banks.ts): Central bank decision schedules
- [`imf.ts`](file:///D:/vscode/world-economy-map/src/lib/calendar-sources/imf.ts): IMF publication calendar adapter
- [`world-bank.ts`](file:///D:/vscode/world-economy-map/src/lib/calendar-sources/world-bank.ts): World Bank release schedule adapter
- [`country-statistics.ts`](file:///D:/vscode/world-economy-map/src/lib/calendar-sources/country-statistics.ts): National statistical office adapter
- [`curated.ts`](file:///D:/vscode/world-economy-map/src/lib/calendar-sources/curated.ts): Curated institutional publication adapter

---

## 4. Test, Lint & Production Build Verification

### A. Vitest Unit Test Suite
```text
✓ src/__tests__/calendar-real-data.test.ts (8 tests)
✓ src/__tests__/calendar-engine.test.ts (4 tests)
✓ src/__tests__/country-tabs-navigation.test.ts (3 tests)
✓ src/__tests__/aggregate-classification.test.ts (22 tests)
✓ src/__tests__/validation.test.ts (5 tests)
✓ src/__tests__/export.test.ts (2 tests)
✓ src/__tests__/security.test.ts (1 test)
✓ src/__tests__/scorecard-and-narrative.test.ts (3 tests)
✓ src/__tests__/imf.test.ts (2 tests)
✓ src/__tests__/world-bank.test.ts (1 test)

Test Files  10 passed (10)
     Tests  51 passed (51)
```

### B. ESLint Code Quality Check
```text
> world-economy-map@0.1.0 lint
> eslint
Exit code 0 — 0 errors, 0 warnings.
```

### C. Next.js Production Build
```text
✓ Compiled successfully in 1.4s
✓ Generating static pages using 11 workers (27/27) in 0.9s
```

---

## 5. Blocked Limitations & Institutional Coverage Policy

1. **Third-Party Real-Time Feed Limitations**: Official statistical agencies (such as BPS or Destatis) release data according to fixed institutional publication schedules (daily at 10:00/11:00 local time). Streaming intra-second ticks require commercial vendor feeds (e.g. Bloomberg Terminal).
2. **Honest Empty State Policy**: If an official agency has no scheduled release on a specific date, the application displays a clear empty state rather than inventing synthetic events.
