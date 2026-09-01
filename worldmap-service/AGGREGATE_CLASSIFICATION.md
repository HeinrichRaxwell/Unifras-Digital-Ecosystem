# Aggregate Entity Classification & Country Separation Specification

Date: August 6, 2026

## 1. Overview & Core Distinction

The World Economy Map explicitly distinguishes individual sovereign countries (e.g. `USA`, `China`, `Indonesia`) from World Bank regional, income group, lending type, and global aggregates (e.g. `WLD` World, `OED` OECD, `MIC` Middle income, `EAS` East Asia & Pacific).

| Entity | ISO-3 | Entity Type (`entity_type`) | Is Aggregate (`is_aggregate`) | Aggregate Type (`aggregate_type`) | Default Ranking | Default Map |
|---|---|---|---|---|---|---|
| United States | `USA` | `individual_country` | `false` | `null` | Included | Included |
| China | `CHN` | `individual_country` | `false` | `null` | Included | Included |
| Indonesia | `IDN` | `individual_country` | `false` | `null` | Included | Included |
| World Aggregate | `WLD` | `aggregate` | `true` | `economic_group` | Excluded | Excluded |
| OECD Members | `OED` | `aggregate` | `true` | `economic_group` | Excluded | Excluded |
| Middle Income | `MIC` | `aggregate` | `true` | `income_group` | Excluded | Excluded |
| East Asia & Pacific | `EAS` | `aggregate` | `true` | `region` | Excluded | Excluded |

---

## 2. World Bank Metadata Classification Logic

The `classifyWorldBankEntity()` function in [`src/lib/data-sources/world-bank-classifier.ts`](file:///D:/vscode/world-economy-map/src/lib/data-sources/world-bank-classifier.ts) evaluates API response fields:

1. **`region.id === 'NA'` or Known Code List**:
   Entities where `region.id` is `'NA'` (or matching `KNOWN_AGGREGATE_ISO3_CODES`) are classified as `is_aggregate: true`.
2. **Aggregate Type Mapping**:
   - `WLD`, `OED`, `PST`, `FCS` -> `economic_group`
   - `MIC`, `HIC`, `LIC`, `LMC`, `UMC` -> `income_group`
   - `IBD`, `IBT`, `IDA`, `IDB` -> `lending_type`
   - `EAS`, `ECS`, `LCN`, `MEA`, `NAC`, `SAS`, `SSF` -> `region`
   - `EAR`, `LTE`, `PRE` -> `demographic_group`
3. **Country Qualification**:
   Entities with `region.id !== 'NA'`, valid 2-letter `iso2Code`, and 3-letter `id` are classified as `individual_country`.

---

## 3. Country Overview Data Engine

When accessing `/countries/[iso3]`, a single server-side query loads the country metadata and all 14 primary indicator observations:

1. **Latest Valid Observation**: Selects the most recent valid observation per indicator.
2. **Missing Indicators**: Preserved as `null` with explicit *"No valid observation available"* labels. Null values are **never converted to zero**.
3. **Forecast & Stale Badges**:
   - Observations with `period > currentYear` are tagged as `Forecast`.
   - Observations with `currentYear - period > staleThresholdYears` (default >2 years) display `Stale` warnings.

---

## 4. API Endpoints

### Latest Ranking Endpoint
```http
GET /api/observations/latest?indicator=NY.GDP.MKTP.CD&entityType=country
```
Query parameters:
- `entityType=country` (default): Excludes all aggregate entities (`is_aggregate = false`).
- `entityType=aggregate`: Returns aggregate group entities only.
- `entityType=all`: Returns all registered entities with `is_aggregate` and `aggregate_type` fields.

### Country Overview Endpoint
```http
GET /api/countries/IDN/overview
```
Returns country metadata, latest observations across all 14 indicators, historical time-series, and data quality coverage.

### CSV Export Endpoint
```http
GET /api/export?indicator=NY.GDP.MKTP.CD&type=ranking&entityType=country
```
Exports ranking data in UTF-8 CSV format with entity classification columns.

---

## 5. Migration & Testing

### Database Migration File
Execute [`supabase/migrations/20260806010000_entity_classification.sql`](file:///D:/vscode/world-economy-map/supabase/migrations/20260806010000_entity_classification.sql) in your Supabase SQL Editor.

### Run Entity Backfill Script
```bash
npx tsx src/scripts/backfill-entity-classification.ts
```

### Run Test Suite
```bash
npm run test
```
Runs 33 Vitest unit tests verifying classification rules, aggregate exclusion, CSV formatting, and API queries.
