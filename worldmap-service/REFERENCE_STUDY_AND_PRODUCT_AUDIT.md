# Reference Study & Product Audit: World Monitor vs Global Economic & Intelligence Monitor

Date: August 11, 2026
Role: Principal Software Architect, Engineering & Product Design Team
Reference Repository: `https://github.com/koala73/worldmonitor.git` (GNU AGPL-3.0-only)

---

## 1. Architectural & UI Observations from Reference Study

1. **High-Density Operational Visual Model**:
   - The reference dashboard features a dark, compact grid layout with real-time signal density, status pills, and minimal padding.
   - Dual Map Integration: 3D WebGL Globe (`globe.gl` + Three.js) for macro planetary view + Flat WebGL Map (`maplibre-gl` / `deck.gl`) for regional spatial precision.

2. **Ingestion & Data Flow**:
   - Asynchronous polling from verified RSS/Atom feeds, central bank press notices, and statistical APIs.
   - Strict content hashing (MD5) for feed deduplication.
   - Field-level provenance tracking: Every item displays source name, direct source URL, published timestamp, and verification status.

3. **AGPL License & Clean-Room Boundaries**:
   - License: GNU AGPL v3.
   - Compliance Action: Kept reference repo strictly inside `ref/worldmonitor/`. Zero lines of code or visual branding/logos copied. All Next.js/React components and RSS parsers implemented independently from scratch.

---

## 2. Product Audit Matrix

| Module | Status | Working Features | Missing / Risky Items | Action Plan |
|---|---|---|---|---|
| **Core Next.js Engine** | DONE | App Router (v16.3), Server Components, Supabase integration | None | Retain & expand |
| **3D Globe Engine** | DONE | `globe.gl` + Three.js with client-side dynamic import (`GlobeMapWrapper`) | None | Integrate into UI primitives |
| **Flat Spatial Map** | DONE | `maplibre-gl` & GeoJSON boundaries (`FlatMap`) | None | Add layer toggle controls |
| **UI Primitives Suite** | PARTIAL | Basic Tailwind cards active | Lacks high-density compact primitives (`CompactFeedCard`, `LiveDot`, `FreshnessChip`, `RiskChip`, `LayerToggle`) | Build full UI primitives library |
| **Live News Aggregator** | DONE | Ingestion from 12 verified RSS sources (`src/lib/intelligence/`) | Lacks compact feed list view | Build compact feed card view |
| **Country Intelligence Dossier** | PARTIAL | Overview page active at `/countries/[iso3]` | Tab switching needs distinct dataset loading | Extend `/countries/[iso3]` into 13-tab dossier |
| **Economic Calendar** | DONE | Official institutional releases with evidence URLs | None | Retain strict verification engine |
| **Market Radar** | DONE | Official central bank policy rates + API key notice | None | Retain zero synthetic quote policy |
| **Risk Score Engine** | DONE | Transparent formula exposing weights & inputs | None | Retain mathematical composite model |
| **AI Evidence Briefings** | DONE | Deterministic synthesis with evidence links | None | Retain 0-hallucination standard |
| **Source Health & Admin** | DONE | Operational metrics at `/admin/sources` and `/sources` | Needs quality audit route `/admin/quality` | Add `/admin/quality` and `/admin/ingestion` |

---

## 3. Security & Non-Negotiable Data Rules Audit

1. **SSRF Guard**: Active in `isAllowedExternalUrl` blocking `localhost`, `127.0.0.1`, `169.254.169.254`, and private RFC1918 IPs.
2. **XSS & HTML Sanitization**: Active in `sanitizeHtmlText` stripping `<script>` and HTML markup from RSS items.
3. **No Synthetic / Dummy Data Policy**: 100% of observations and releases link directly to official publisher portals.
