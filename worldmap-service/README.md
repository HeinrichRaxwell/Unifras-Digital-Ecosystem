# 🌍 World Economy Map

An interactive, production-grade global macroeconomic dashboard powered by real data from the **World Bank WDI** and **IMF World Economic Outlook (WEO)** APIs.

---

## 🌟 Key Features

- 🗺️ **Interactive World Map**: Visualizes macroeconomic indicators using quantile color scaling, deflation purple highlighting, tooltips, and Mercator SVG projection.
- 📊 **Real Data Pipeline**: Integrates live World Bank API and IMF DataMapper API with Zod validation, retry backoff, and pagination.
- 🔍 **Global Search & Multi-Filters**: Keyboard-accessible search by Country Name, ISO-2, and ISO-3 with Region and Income Level filtering.
- 📈 **Country Detail & Trend Charts**: KPI cards, YoY percentage calculations, Recharts line charts, and source attribution badges.
- ⚔️ **Multi-Country Comparison Tool**: Compare 2 to 5 countries side-by-side with multi-line charts and structured metric tables (`/compare`).
- 📁 **CSV Export Engine**: Real CSV data exporter for indicator rankings, country historical series, and comparison matrices (`/api/export`).
- 🔖 **Watchlist & Alert Foundation**: Local device persistence for pinned countries and custom indicator threshold alerts.
- ⚙️ **Admin Sync Monitor**: Ingestion history dashboard tracking execution status, records upserted/failed, and error logs (`/admin/sync`).
- 📜 **Methodology & Data Trust**: Comprehensive methodology documentation (`/methodology`), actual/estimate/forecast tags, and stale-data warnings (>2 years).
- 🛡️ **Zero Dummy Data Policy**: Null values remain null; missing observations display explicit *"Data unavailable"* labels.

---

## 🚀 Quick Start

### 1. Installation

```bash
# Clone project and install dependencies
npm install
```

### 2. Environment Setup

Create `.env.local` based on `.env.example`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-secret-key

WORLD_BANK_API_BASE=https://api.worldbank.org/v2
IMF_API_BASE=https://www.imf.org/external/datamapper/api/v1

SYNC_SECRET=your-secret-sync-token
```

### 3. Database Migration

Run the contents of [`supabase/migrations/20260806000000_init_schema.sql`](supabase/migrations/20260806000000_init_schema.sql) in your Supabase SQL Editor.

### 4. Run Application & Sync Data

```bash
# Sync 180,000+ real records from World Bank & IMF into Supabase and launch Next.js dev server:
npm run dev

# Or run manual CLI sync:
npm run sync:data
```

---

## 🧪 Testing & Code Quality

```bash
# Run Vitest test suite (11 unit tests)
npm run test

# Run ESLint check
npm run lint

# Build Next.js production bundle (18 static/dynamic routes)
npm run build
```

---

## 📜 License & API Attribution

- **World Bank Data**: [World Bank Open Data Terms of Use](https://datatopics.worldbank.org/world-development-indicators/)
- **IMF Data**: [IMF WEO DataMapper Terms](https://www.imf.org/en/Publications/WEO)
