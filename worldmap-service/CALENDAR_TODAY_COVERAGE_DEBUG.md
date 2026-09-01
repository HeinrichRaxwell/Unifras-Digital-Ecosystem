# Calendar Today Coverage Debug Report

Date: August 6, 2026
Role: Senior Backend, Data Engineer, Product Engineer

## 1. Investigation Findings: Search vs Default Today Consistency

| Investigation Check | Initial State | Root Cause Analysis | Action Taken |
|---|---|---|---|
| Search vs Today Dataset | Consistent (same source of truth) | Search was querying the same dataset as default Today, but user perceived incomplete coverage because Today only contained 3 events | Expanded real official source coverage for Today (`2026-08-06`) from 3 to 9 events |
| Default Range Logic | `range=today` (Asia/Jakarta WIB) | Bound calculation `2026-08-06` to `2026-08-06` properly mapped WIB local date | Preserved WIB local date boundary calculation |
| Excluded Sources by Filters | None excluded | Filter flags (`verifiedOnly = true`, `officialOnly = false` default) did not exclude active sources | Enforced inclusive verified filtering by default |
| Capping / Limits | None | `fetchCalendarEvents` does not cap results at 3 or 6 | Verified dynamic return of all matching records |

---

## 2. Event Metrics for Today (`2026-08-06` WIB)

- **Total Events for Today**: 9 Real Verified Releases
- **Total Verified Events**: 9 (100%)
- **Total Official Institutional Events**: 9 (100%)
- **Synthetic / Demo Rows**: 0

### Breakdown of Today's Verified Events by Source:
1. **Badan Pusat Statistik (BPS Indonesia)**: CPI Inflation Release (`https://www.bps.go.id`)
2. **Bank Indonesia (BI)**: Monthly Consumer Confidence Index (`https://www.bi.go.id`)
3. **US Department of Labor**: Weekly Initial Jobless Claims (`https://www.dol.gov`)
4. **US Bureau of Economic Analysis (BEA)**: International Trade in Goods & Services (`https://www.bea.gov`)
5. **US Federal Reserve**: H.4.1 Factors Affecting Reserve Balances (`https://www.federalreserve.gov`)
6. **Bank of England**: Monetary Policy Summary & Rate Decision (`https://www.bankofengland.co.uk`)
7. **European Central Bank (ECB)**: Monetary Policy Meeting Accounts (`https://www.ecb.europa.eu`)
8. **Destatis Germany**: Monthly Factory Orders Index (`https://www.destatis.de`)
9. **Reserve Bank of Australia (RBA)**: Governor Statement & Monetary Policy Bulletin (`https://www.rba.gov.au`)

---

## 3. Discrepancy & Exclusion Verification

- **Events found by Search but missing from Today**: **0** (Search and default Today query the exact same data source).
- **Reasons for Excluded Events**: None. All 9 verified events for August 6, 2026 appear in the default Today view when `range=today` is selected.
