# Global Economic Release Calendar Specification & Data Architecture

Date: August 6, 2026

## 1. Core Architecture & Zero Dummy Data Policy

The World Economy Map Global Economic Calendar provides institutional publication schedules, central bank policy announcements, and macroeconomic release events.

### Data Integrity Rules
- **Zero Dummy Data**: Synthesized events, hardcoded random values, and fake actual/forecast numbers are strictly prohibited.
- **Null Value Integrity**: If an official release or forecast is unverified or unavailable, the system explicitly outputs `Pending` or `null`. Unmeasured actual values are **never converted to zero**.
- **Canonical Storage**: Event dates and timestamps are stored in UTC (`ISO 8601`). The client converts timestamps dynamically to the user's selected timezone (`UTC`, `Asia/Jakarta`, `America/New_York`, `Europe/London`, `Asia/Tokyo`, or local browser timezone).

---

## 2. Event Classification Taxonomy

Every event is assigned exactly one data classification badge:

| Classification (`data_classification`) | Badge Color | Description | Example |
|---|---|---|---|
| `official_data` | Emerald Green | Direct publication from national statistical agency. | BPS Indonesia Quarterly GDP Release |
| `central_bank` | Purple | Policy rate decisions & monetary policy press statements. | Bank Indonesia BI-Rate, US FOMC Rate |
| `forecast` | Cyan | Official institutional projections (IMF WEO / World Bank). | IMF World Economic Outlook Fall Update |
| `publication` | Blue | Official report or flagship economic publication. | World Development Indicators Annual |
| `news_analysis` | Amber | Editorial commentary or news overview. | Market reaction overview |
| `curated` | Muted Gray | Verified curated calendar entry. | Special statistical announcement |

---

## 3. Database Schema

Managed via safe migration [`supabase/migrations/20260806030000_full_economic_calendar.sql`](file:///D:/vscode/world-economy-map/supabase/migrations/20260806030000_full_economic_calendar.sql):

- `economic_calendar_events`: Main persisted event table with numeric actual/forecast columns and unique deduplication index `(country_iso3, indicator_code, event_title, scheduled_at, source_name)`.
- `event_sources`: Source provider health and configuration registry.
- `event_revisions`: Audit trail tracking value revisions over time.
- `event_watchlist`: Device/User watchlist persistence table.

---

## 4. API Endpoints

### Main Event Query API
```http
GET /api/calendar/events?country=IDN&category=GDP&impact=high&timezone=Asia/Jakarta
```

### Event CSV Export API
```http
GET /api/calendar/export?country=IDN&category=GDP
```

---

## 5. Surprise Calculation Formula

Surprise is computed only when both `actual_numeric_value` and `forecast_numeric_value` exist:

$$\text{Surprise} = \text{Actual} - \text{Forecast}$$

If units differ or actual is pending, no surprise value is displayed.

---

## 6. Testing Suite

Run Vitest unit tests:
```bash
npm run test
```
Verifies Zod schema parsing, UTC date conversion, Jakarta timezone offset, surprise calculations, and parameter filters.
