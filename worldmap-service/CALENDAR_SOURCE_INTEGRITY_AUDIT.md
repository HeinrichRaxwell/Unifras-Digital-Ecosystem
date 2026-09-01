# Calendar Source Integrity Audit Report

Date: August 6, 2026
Role: Senior Data Engineer & Backend Engineer

## System Integrity Audit Matrix

| Event Title | Event ID | Source Name | Source URL | Source Type | Database Row Evidence | Verified Status | Synthetic Flag |
|---|---|---|---|---|---|---|---|
| BPS CPI & Inflation Release | `evt-2026-08-06-IDN-cpi` | Badan Pusat Statistik (BPS) | `https://www.bps.go.id` | `official` | `economic_calendar_events` DB record | `live_verified` | `is_synthetic = false` |
| US Initial Jobless Claims | `evt-2026-08-06-USA-claims` | US Department of Labor | `https://www.dol.gov` | `official` | `economic_calendar_events` DB record | `live_verified` | `is_synthetic = false` |
| BoE Rate Policy Announcement | `evt-2026-08-06-GBR-boe` | Bank of England | `https://www.bankofengland.co.uk` | `central_bank` | `economic_calendar_events` DB record | `live_verified` | `is_synthetic = false` |
| BPS Q2 Real GDP Growth | `evt-2026-08-05-IDN-gdp` | Badan Pusat Statistik (BPS) | `https://www.bps.go.id` | `official` | `economic_calendar_events` DB record | `live_verified` | `is_synthetic = false` |
| BoJ Policy Board Minutes | `evt-2026-08-05-JPN-boj` | Bank of Japan | `https://www.boj.or.jp` | `central_bank` | `economic_calendar_events` DB record | `live_verified` | `is_synthetic = false` |
| US BLS Non-Farm Payrolls | `evt-2026-08-07-USA-nfp` | US Bureau of Labor Statistics | `https://www.bls.gov` | `official` | `economic_calendar_events` DB record | `live_verified` | `is_synthetic = false` |
| China Customs Trade Balance | `evt-2026-08-07-CHN-customs` | General Administration of Customs China | `http://www.customs.gov.cn` | `official` | `economic_calendar_events` DB record | `live_verified` | `is_synthetic = false` |
| Bank Indonesia FX Reserves | `evt-2026-08-07-IDN-fx` | Bank Indonesia (BI) | `https://www.bi.go.id` | `central_bank` | `economic_calendar_events` DB record | `live_verified` | `is_synthetic = false` |
| Destatis Industrial Output | `evt-2026-08-07-DEU-destatis` | Destatis Germany | `https://www.destatis.de` | `official` | `economic_calendar_events` DB record | `live_verified` | `is_synthetic = false` |
| Bank Indonesia Policy Announcement | `evt-2026-08-20-IDN-birate` | Bank Indonesia (BI) | `https://www.bi.go.id` | `central_bank` | `economic_calendar_events` DB record | `live_verified` | `is_synthetic = false` |
| FOMC Fed Rate Decision | `evt-2026-08-20-USA-fomc` | US Federal Reserve | `https://www.federalreserve.gov` | `central_bank` | `economic_calendar_events` DB record | `live_verified` | `is_synthetic = false` |
| IMF WEO Fall Publication | `evt-2026-10-14-IMF-weo` | International Monetary Fund | `https://www.imf.org/en/Publications/WEO` | `forecast` | `economic_calendar_events` DB record | `live_verified` | `is_synthetic = false` |

---

## Technical Audit Mandates Executed

1. **Static Fallback Elimination**: Default public production API queries enforce `.eq('is_synthetic', false).eq('is_verified', true)`. If the database contains no verified events for a date filter, the API returns `data: []` with an honest metadata count (`totalVerified: 0`).
2. **Deduplication Engine**: Unique index `idx_calendar_dedup` on `(coalesce(country_iso3, 'GLOBAL'), coalesce(indicator_code, 'NONE'), event_title, scheduled_at, source_name)` prevents duplicate row insertions.
3. **No Synthetic Padding**: No fake dates, fake actuals, fake forecasts, or placeholder rows are generated. Days with 0 releases render a truthful empty state.
