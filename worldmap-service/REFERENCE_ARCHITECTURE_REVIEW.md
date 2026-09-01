# Reference Architecture Review: World Monitor vs Global Economic & Intelligence Monitor

Date: August 11, 2026
Author: Principal Software Architect & Engineering Team
Reference Repository: `https://github.com/koala73/worldmonitor.git`
License of Reference: **GNU AGPL-3.0-only**

---

## 1. Useful Architectural Ideas

1. **Dual Map Visualization Model**: Combining a 3D Interactive Globe (for macro global overview and arc transfers) with a Flat WebGL Map (for precision spatial inspection, heatmaps, and entity polygons).
2. **Unified Intelligence Dashboard**: Categorized feeds across macroeconomics, central bank actions, financial markets, geopolitics, energy, and infrastructure.
3. **Structured Feed Normalization**: Converting heterogenous RSS/Atom XML payloads and API signals into a unified item schema (`id`, `title`, `source_name`, `published_at`, `category`, `country_entities`, `verification_status`).
4. **Source Health & Freshness Tracking**: Real-time tracking of upstream HTTP status, response times, records fetched, and age of last successful update.
5. **Decoupled Client-Side Web Worker Offloading**: Moving heavy clustering, vector embeddings, and sentiment extraction to dedicated Web Workers to maintain 60 FPS UI rendering.
6. **Graceful Fallbacks for Missing Credentials**: Presenting clear configuration notices ("API key required") without breaking the rest of the application.

---

## 2. AGPL Compliance & Non-Copy Restrictions

> [!CAUTION]
> The reference repository is licensed under **GNU AGPL v3 (Affero General Public License v3)**.
> Direct copy-pasting of source code, CSS, or internal TypeScript modules into a non-AGPL proprietary/closed-source deployment violates license terms.

### What CANNOT be copied:
- **Branding & Logos**: World Monitor name, logos, badge icons, domain names, or trademarked assets.
- **Copy & UI Text**: Proprietary website copy, promotional text, or author identity.
- **Source Code**: Direct copying of `.ts`/`.tsx`/`.js` code files or CSS stylesheets from `ref/worldmonitor`.
- **Database / Vector Fixtures**: Proprietary dataset bundles or internal state stores.

### Clean-Room Strategy for Global Economic & Intelligence Monitor:
- Keep `ref/worldmonitor` isolated inside the `ref/` folder as a read-only reference document.
- Write **100% original Next.js/React TypeScript components**, Supabase schema migrations, RSS ingestion pipelines, and map layer controllers.
- Document all open-source dependencies in `LICENSES_AND_ATTRIBUTIONS.md`.

---

## 3. Reference Libraries Analysis

| Component | Reference Library | Global Economic & Intelligence Monitor Stack | Notes |
|---|---|---|---|
| **Framework** | Vite + Preact / SPA | **Next.js 16 (App Router) + React 19** | Retains existing Next.js architecture |
| **Database** | Upstash Redis + Convex | **Supabase PostgreSQL + RLS** | Retains existing Supabase storage |
| **3D Globe** | `globe.gl` + Three.js | `globe.gl` + Three.js | Dynamic client-side lazy loading (`next/dynamic` with `ssr: false`) |
| **Flat Map** | `deck.gl` + `maplibre-gl` | `deck.gl` + `maplibre-gl` + GeoJSON | WebGL layer rendering with fallback to flat GeoJSON canvas |
| **Feed Parser** | `fast-xml-parser` | Native XML / RSS parser | Reliable RSS & Atom XML normalization |
| **Validation** | `zod` | `zod` | Stricter Zod 3 runtime validation |

---

## 4. How the 3D Globe Works

- Built using `globe.gl` backed by Three.js rendering context.
- **Client-Only Lazy Loading**: Must be dynamically imported via `next/dynamic(() => import(...), { ssr: false })` in Next.js to prevent `window` / `WebGLRenderingContext` undefined errors during Server-Side Rendering (SSR).
- **Data Layers**:
  - `arcsData`: Animated transfer lines connecting countries (e.g. trade flows, capital flows).
  - `htmlElementsData`: Custom HTML marker overlays for real-time events.
  - `labelsData`: Country names and ISO-3 codes positioned at latitude/longitude points.
  - `polygonSeries`: Country boundaries rendered over globe texture.

---

## 5. How the Flat WebGL Map Works

- Built using `deck.gl` overlaid on `maplibre-gl` map canvas.
- **Layer Types**:
  - `GeoJsonLayer`: Country fill polygons shaded by GDP growth, inflation, or risk score.
  - `ScatterplotLayer`: Point markers for news events, capital releases, or infrastructure signals.
  - `HeatmapLayer`: Signal intensity overlays generated strictly from verified numeric values.
- Controls include zoom, pan, layer toggles, selected entity highlight, and tooltip hover states.

---

## 6. How Map Layers Are Organized

Every map layer adheres to a strict registry declaration:
```typescript
interface MapLayerConfig {
  id: string;
  name: string;
  category: 'economic' | 'news' | 'markets' | 'risk' | 'infrastructure' | 'conflicts';
  description: string;
  source: string;
  sourceUrl: string;
  freshness: string;
  dataType: 'geojson' | 'scatterplot' | 'heatmap' | 'arc';
  requiresCredentials: boolean;
  isEnabled: boolean;
}
```

---

## 7. Feed Normalization Strategy

- Feeds are fetched from RSS, Atom, or official REST endpoints.
- Raw items pass through `article-normalizer.ts`:
  - Enforces `published_at` timestamp validity.
  - Trims and strips dangerous HTML/script tags from titles and summaries (SSRF & XSS protection).
  - Maps to standardized categories (Economy, Central Banks, Markets, Geopolitics, Energy, Infrastructure).
  - Deduplicates articles using MD5/SHA-256 content hashes of title + canonical URL.

---

## 8. Source Freshness & Health Monitoring

- Tracks:
  - Last HTTP status code (200, 404, 500, 429).
  - Response latency (ms).
  - Age of last successful fetch.
  - Number of valid items parsed vs rejected.
- If a source fails, the system marks the source as `stale` or `unavailable`. It **NEVER** generates synthetic replacement items.

---

## 9. Credentials & Security Policy

- Credentials (API keys for optional providers like Financial Modeling Prep, FRED, OpenSky) are managed strictly via `.env.local` server-side variables.
- Secrets are NEVER passed to client-side JS bundles.
- Missing credentials trigger clean UI notices: *"API Credentials Required — Configurable in .env.local"*.

---

## 10. Appropriate vs Blocked Features for Implementation

### Included Features:
- 3D Globe & Flat WebGL Map dual modes.
- Macroeconomic indicators (World Bank & IMF).
- Verified Economic Calendar with field-level evidence provenance.
- Modular RSS Live News Ingestion (Economy, Geopolitics, Central Banks, Energy, Markets).
- Country Intelligence Page (`/countries/[iso3]`) with comprehensive tabs.
- Transparent Risk Score Engine exposing weights and formulas.
- Source Health Monitoring (`/admin/sources` & `/sources`).
- AI Briefings Generator with deterministic fallback if LLM key is absent.

### Blocked / Deferred Features:
- Synthetic event generation (Strictly prohibited).
- Direct copy of proprietary World Monitor UI themes or branding.
