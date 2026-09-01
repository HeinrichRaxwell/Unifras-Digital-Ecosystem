# World Economy Map - Aggregate Entity Classification Audit

Date: August 6, 2026

## Entity Classification Audit Table

| Area | Current behavior | Problem | Evidence | Required fix |
|---|---|---|---|---|
| Countries table | Table stores ISO-3 codes without `entity_type` or `is_aggregate` flag. | Non-country entities like `WLD` (World), `OED` (OECD), `MIC` (Middle income) are mixed with individual countries. | `supabase/migrations/20260806000000_init_schema.sql` | Add columns: `entity_type`, `is_aggregate`, `aggregate_type`, `source_region_code`, `source_income_level_code`, `source_lending_type_code`. |
| World Bank ingestion | Skips items where `region.id === 'NA'` during country sync, but fallback stubs can create unclassified records. | Observations from aggregate codes were inserted with auto-generated stubs (`is_aggregate` default false). | `src/lib/data-sources/world-bank.ts#L43`, `src/scripts/sync-world-bank.ts` | Implement `classifyWorldBankEntity()` and store all entities with explicit metadata-driven classification. |
| Ranking query | `GET /api/observations/latest` queries latest observation per ISO-3 without filtering out aggregates. | Aggregate entries like World (`WLD`) or OECD (`OED`) rank at the top above actual countries (`USA`, `CHN`, `IDN`). | `src/app/api/observations/latest/route.ts#L20` | Add `entityType=country` default filter joined on `countries.is_aggregate = false`. |
| Map query | World map renders features by joining ISO-3 from GeoJSON to observation data. | If an aggregate ISO-3 matched a region feature, or if map count included aggregates, country count was inaccurate. | `src/components/economy-map.tsx#L240` | Filter map inputs to `individual_country` entities only and display *"Displaying X individual countries"*. |
| Country detail | `/countries/[iso3]` requires user to view individual indicators rather than showing a full economic dashboard immediately. | Clicking a country didn't immediately show all 14 primary KPIs, narrative snapshot, and historical charts in one server request. | `src/app/countries/[iso3]/page.tsx#L35` | Create `/api/countries/[iso3]/overview` and redesign `/countries/[iso3]` into a multi-indicator dashboard with distinct aggregate handling. |
