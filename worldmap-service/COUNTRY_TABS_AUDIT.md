# Country Detail Tabs Audit

Date: August 6, 2026
Role: Senior Product Engineer, Data Visualization Specialist, UX Designer

## Tab Audit Matrix

| Tab | Current Content | Expected Content | Current Problem | Required Fix |
|---|---|---|---|---|
| Overview | Generic 14-card indicator grid + narrative | High-level summary (GDP, growth, inflation, pop, debt, unemployment, CA), GDP trend chart, growth bar chart, narrative, scorecards | Displays raw grid without category grouping or trend charts | Render dedicated `OverviewTab` with summary KPI cards, trend charts, scorecards, and narrative |
| Growth & Output | Reused generic 14-card indicator grid | GDP US$, Real GDP Growth %, GDP per Capita, 5y average growth, GDP line chart, GDP growth bar chart (green/red), per-capita chart, momentum table | Identical to Overview tab | Create `GrowthOutputTab` rendering growth metrics, green/red growth bar chart, per capita trend line, and growth table |
| Inflation & Rates | Reused generic 14-card indicator grid | CPI Inflation %, IMF inflation forecast %, CPI trend line chart, actual vs forecast inflation chart, policy rate status, inflation table | Identical to Overview tab | Create `InflationRatesTab` rendering CPI inflation line chart, actual vs forecast chart, policy rate notice, and inflation table |
| Fiscal & Debt | Reused generic 14-card indicator grid | Govt Gross Debt (% GDP), Net Lending/Borrowing (% GDP), Debt-to-GDP line chart, fiscal balance bar chart, debt vs forecast chart, fiscal table | Identical to Overview tab | Create `FiscalDebtTab` rendering debt-to-GDP line chart, fiscal balance bar chart, forecast debt trajectory, and fiscal table |
| Trade & External | Reused generic 14-card indicator grid | Exports (% GDP), FDI Net Inflows (% GDP), Current Account Balance (% GDP), exports chart, FDI chart, current account trend, trade table | Identical to Overview tab | Create `TradeExternalTab` rendering exports chart, FDI chart, current account trend chart, and external trade table |
| Labor & Population | Reused generic 14-card indicator grid | Total Population, Unemployment Rate %, labor force participation, population line chart, unemployment line chart, demographics table | Identical to Overview tab | Create `LaborPopulationTab` rendering population trend line chart, unemployment line chart, and demographics table |
| IMF Forecasts | Reused generic 14-card indicator grid | Actual vs Estimate vs Forecast timeline, WEO GDP/Inflation/Debt forecasts, solid vs dashed vs dotted styling, forecast boundary marker, WEO forecast table | Identical to Overview tab | Create `ImfForecastsTab` rendering actual vs forecast dual line charts with vertical boundary marker and WEO table |
| Peer Benchmarking | Text-only gap summary box | Peer comparison vs Region & Income peers, country rank, percentile, gap vs peer median, growth/inflation/per capita peer bar charts, scatter plot, peer table | Minimal text only; no peer charts, scatter plot, or peer filter selector | Create `PeerBenchmarkingTab` rendering peer group selectors, peer bar charts, scatter plot, and country ranking table |
| Sources & Methodology | Simple bullet list | Indicator registry data dictionary, indicator definitions, calculation formulas, nominal vs PPP GDP, actual vs forecast rules, stale policy, disclaimer | Lacks searchable indicator catalog, formulas, and revision rules | Create `SourcesMethodologyTab` rendering searchable indicator registry, formulas, data policies, and disclaimer |

---

## Action Plan & Architecture

1. **Tab Query State Sync**: Sync `activeTab` with URL search param `?tab=growth-output` using Next.js `useSearchParams` and `useRouter`.
2. **Modular Tab Components**:
   - `src/components/tabs/overview-tab.tsx`
   - `src/components/tabs/growth-output-tab.tsx`
   - `src/components/tabs/inflation-rates-tab.tsx`
   - `src/components/tabs/fiscal-debt-tab.tsx`
   - `src/components/tabs/trade-external-tab.tsx`
   - `src/components/tabs/labor-population-tab.tsx`
   - `src/components/tabs/imf-forecasts-tab.tsx`
   - `src/components/tabs/peer-benchmarking-tab.tsx`
   - `src/components/tabs/sources-methodology-tab.tsx`
3. **Reusable Chart Library**:
   - `src/components/charts/economic-line-chart.tsx`
   - `src/components/charts/economic-bar-chart.tsx`
   - `src/components/charts/actual-forecast-chart.tsx`
   - `src/components/charts/peer-scatter-chart.tsx`
   - `src/components/charts/chart-card.tsx`
