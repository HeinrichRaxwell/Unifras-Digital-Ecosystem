# Global Economic Calendar Technical Specification

Date: August 6, 2026

## 1. System Overview
The Global Economic Calendar provides official release schedules, central bank interest rate announcements, and macroeconomic indicators with zero dummy data guarantees.

## 2. Quick Date Ranges & Default Today Behavior
By default, the calendar loads **Today** (`range=today`). Supported quick range options:
- `today`: Current date in target timezone.
- `yesterday`: 1 day preceding today.
- `tomorrow`: 1 day following today.
- `next3`: Today + next 2 days.
- `next7`: Today + next 6 days.
- `next30`: Today + next 29 days.
- `previous3`: Today + previous 2 days.
- `previous7`: Today + previous 6 days.
- `custom`: Explicit `from` and `to` date bounds (e.g. `?from=2026-08-01&to=2026-08-10`).

## 3. Database Schema & Deduplication
- Main Table: `economic_calendar_events`
- Sources Registry: `event_sources`
- Audit Revisions Log: `event_revisions`
- Watchlist Table: `event_watchlist`
- Unique Deduplication Index: `idx_calendar_dedup` on `(coalesce(country_iso3, 'GLOBAL'), coalesce(indicator_code, 'NONE'), event_title, scheduled_at, source_name)`.

## 4. REST API Contract

### GET `/api/calendar/events`
Query Parameters:
- `range`: `today` | `yesterday` | `tomorrow` | `next3` | `next7` | `next30` | `previous3` | `previous7` | `custom`
- `from`, `to`: Date bounds (YYYY-MM-DD)
- `country`: Country ISO-3 code (e.g. `IDN`, `USA`)
- `category`: `GDP`, `Inflation`, `Central Bank`, `Employment`, `Trade`, `Fiscal`
- `impact`: `high`, `medium`, `low`
- `status`: `scheduled`, `released`, `revised`
- `classification`: `official_data`, `central_bank`, `forecast`
- `timezone`: `Asia/Jakarta` (default), `EDT`, `BST`, `JST`, `UTC`
- `page`, `limit`, `sort`

Response Schema:
```json
{
  "data": [...],
  "pagination": { "page": 1, "limit": 50, "total": 12, "totalPages": 1 },
  "metadata": { "range": "today", "from": "2026-08-06", "to": "2026-08-06", "timezone": "Asia/Jakarta" }
}
```

### GET `/api/calendar/events/[id]`
Returns event details by event ID or indicator code.

### GET `/api/calendar/today`
Returns today's events for the active timezone.

### GET `/api/calendar/upcoming`
Returns upcoming events for the next 30 days.

### GET `/api/calendar/export`
Delivers UTF-8 CSV export stream for matching calendar events.
