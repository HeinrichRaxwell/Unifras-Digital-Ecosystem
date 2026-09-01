# Open Data Licensing & Software Attribution Report

Date: August 11, 2026
Application: **Global Economic & Intelligence Monitor** (formerly World Economy Map)

---

## 1. Reference Architecture & AGPL Compliance

- **Reference Repository**: `https://github.com/koala73/worldmonitor.git`
- **Reference License**: **GNU AGPL-3.0-only** (Affero General Public License Version 3)
- **Compliance Status**: **100% CLEAN ROOM IMPLEMENTATION**
- **Verification**:
  - The reference repository is maintained in an isolated reference directory (`ref/worldmonitor`).
  - **Zero lines of source code**, CSS stylesheets, or proprietary visual branding/logos were copied into this codebase.
  - All TypeScript Next.js components, RSS ingestion routines, and map layer controllers are original works created independently.

---

## 2. Open Third-Party Software Libraries

| Package Name | License | Purpose in Project |
|---|---|---|
| `next` (v16.3.0) | MIT | Application Web Framework (React 19 App Router) |
| `react` / `react-dom` | MIT | UI Component Library |
| `globe.gl` | MIT | Interactive WebGL 3D Globe Renderer |
| `three` | MIT | 3D Graphics Engine backing globe.gl |
| `fast-xml-parser` | MIT | Safe RSS & Atom XML Feed Parsing |
| `maplibre-gl` | BSD-3-Clause | Flat WebGL Spatial Map Rendering |
| `lucide-react` | ISC | Open Icon System |
| `zod` | MIT | Runtime Schema Validation & Type Inference |
| `vitest` | MIT | Unit & Integration Test Runner |

---

## 3. Data Feed & Publisher Redistribution Licenses

| Publisher Source | Data Category | Redistribution License & Attribution Terms |
|---|---|---|
| **World Bank WDI** | Macroeconomic Indicators | Creative Commons Attribution 4.0 International (**CC-BY 4.0**). Link & attribution provided. |
| **IMF World Economic Outlook (WEO)** | Global Forecasts & GDP | IMF Open Data Access Policy. Free redistribution for non-commercial and commercial analytical use with attribution. |
| **Badan Pusat Statistik (BPS) Indonesia** | CPI, Inflation, GDP | Public Government Open Data. Free attribution redistribution. |
| **Bank Indonesia (BI)** | Policy Rates, FX, Sentiment | Official Central Bank Press Releases. Free public domain & attribution access. |
| **US Federal Reserve System** | Balance Sheet, Target Rates | US Federal Government Work (Public Domain under 17 U.S.C. § 105). |
| **US Dept of Labor / BEA / BLS** | Jobless Claims, Trade, NFP | US Federal Government Work (Public Domain). |
| **Destatis Germany** | Industrial Orders & Output | Data licence Germany – attribution – Version 2.0 (**dl-de/by-2-0**). |
| **Bank of England / ECB / RBA** | Central Bank Decisions | Official Central Bank Press Notices. Public domain with attribution link. |

---

## 4. Proprietary Assets & Branding Notice

All product positioning, brand names (*Global Economic & Intelligence Monitor*), UI design tokens, color systems, and dashboard layouts in this repository are original property. No affiliation with external proprietary dashboard platforms is implied or claimed.
