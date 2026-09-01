# Global Economic & Intelligence Monitor Implementation Audit

Date: August 11, 2026
Role: Principal Software Architect & QA Lead

## Existing Codebase Audit Table

| Module | Status | Evidence | Real Data Verified | Problems | Action |
|---|---|---|---|---|---|
| **World Economy Map Core** | DONE | Next.js 16 App Router codebase in `src/` | Yes (World Bank & IMF API integration) | Legacy scope limited to macro indicators | Evolve into Global Economic & Intelligence Monitor |
| **3D Globe** | PARTIAL | Basic Leaflet/SVG flat map active | Partial | Lacks WebGL 3D interactive globe renderer | Build `GlobeMap` using `globe.gl` + Three.js with client-side dynamic import |
| **Flat WebGL Map** | PARTIAL | Basic map component in `src/components/map-view.tsx` | Partial | Lacks deck.gl multi-layer support | Upgrade to `DeckGLMap` supporting GeoJSON, scatterplots, heatmaps |
| **Economic Data** | DONE | `src/lib/data-sources/world-bank.ts` & `imf.ts` | Yes (Real World Bank & IMF observations in Supabase) | None | Retain & expand indicator set |
| **Economic Calendar** | DONE | `src/lib/calendar-sources/official-source-adapter.ts` | Yes (100% verified official institutional releases) | Lacks live RSS ingestion for calendar alerts | Retain strict verification engine and connect to alerts |
| **News Feeds** | BLOCKED | No RSS news ingestion module currently exists | No | News aggregator absent | Implement modular RSS/Atom ingestion in `src/lib/intelligence/` |
| **Country Intelligence** | PARTIAL | `/countries/[iso3]` overview active | Yes | Lacks dedicated news, risk signals, and market snapshot tabs | Implement multi-tab Country Intelligence Suite |
| **Market Radar** | PARTIAL | Simple indicator cards active | Yes | Lacks live indices, FX, and commodity rates | Implement Market Radar with live provider or clean unconfigured state |
| **Geopolitical Signals** | BLOCKED | Signal registry absent | No | Geopolitical signal layer absent | Implement verified RSS geopolitical signal ingestor |
| **Infrastructure Signals**| BLOCKED | Signal registry absent | No | Infrastructure signal layer absent | Implement verified RSS infrastructure signal ingestor |
| **Alerts** | BLOCKED | Alert UI absent | No | Alert system absent | Implement device-only & Supabase watchlist alerts (`/alerts`) |
| **AI Briefing** | BLOCKED | Briefing UI absent | No | AI briefing generator absent | Implement `/briefings` with structured evidence & deterministic fallback |
| **Source Health** | DONE | `src/lib/calendar-sources/source-health.ts` | Yes | Needs public visualization | Build `/admin/sources` and `/sources` public dashboards |
| **Authentication** | PARTIAL | Supabase Client configured in `src/lib/supabase/client.ts` | Yes | Auth flows optional | Integrate Supabase Auth for cloud watchlists |
| **Billing** | DEFERRED | N/A | N/A | Not required in initial open standard | Defer premium billing integration |
| **Security** | DONE | SSRF checks & environment variable validation | Yes | Needs RSS HTML sanitization guard | Add HTML sanitization & SSRF URL allowlisting |
| **Tests** | DONE | 61 Vitest unit tests passing | Yes | Needs tests for news deduplication & map layers | Expand Vitest test suite |
