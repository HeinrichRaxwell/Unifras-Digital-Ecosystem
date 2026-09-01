import { IndicatorRecord } from '../data-sources/types';

export interface ExtendedIndicatorRecord extends IndicatorRecord {
  category: 'Macroeconomic' | 'Trade & Investment' | 'Labor & Social' | 'Fiscal & Debt';
  format: 'currency' | 'percent' | 'number';
  staleThresholdYears: number;
  minVal?: number;
  maxVal?: number;
}

export const INITIAL_INDICATORS: ExtendedIndicatorRecord[] = [
  // World Bank Indicators
  {
    code: 'NY.GDP.MKTP.CD',
    name: 'GDP (Current US$)',
    unit: 'US$',
    source: 'World Bank',
    category: 'Macroeconomic',
    format: 'currency',
    description: 'Gross Domestic Product at purchaser prices in current US dollars.',
    staleThresholdYears: 2,
    minVal: 0,
  },
  {
    code: 'NY.GDP.MKTP.KD.ZG',
    name: 'GDP Growth (Annual %)',
    unit: '%',
    source: 'World Bank',
    category: 'Macroeconomic',
    format: 'percent',
    description: 'Annual percentage growth rate of GDP at market prices based on constant local currency.',
    staleThresholdYears: 2,
  },
  {
    code: 'NY.GDP.PCAP.CD',
    name: 'GDP per Capita (Current US$)',
    unit: 'US$',
    source: 'World Bank',
    category: 'Macroeconomic',
    format: 'currency',
    description: 'Gross Domestic Product divided by midyear population in current US dollars.',
    staleThresholdYears: 2,
    minVal: 0,
  },
  {
    code: 'FP.CPI.TOTL.ZG',
    name: 'Inflation Rate (CPI %)',
    unit: '%',
    source: 'World Bank',
    category: 'Macroeconomic',
    format: 'percent',
    description: 'Inflation measured by the consumer price index (annual percentage change). Negative values indicate deflation.',
    staleThresholdYears: 2,
  },
  {
    code: 'SP.POP.TOTL',
    name: 'Total Population',
    unit: 'people',
    source: 'World Bank',
    category: 'Labor & Social',
    format: 'number',
    description: 'Total midyear population based on de facto definition of population.',
    staleThresholdYears: 2,
    minVal: 0,
  },
  {
    code: 'SL.UEM.TOTL.ZS',
    name: 'Unemployment Rate (% labor force)',
    unit: '%',
    source: 'World Bank',
    category: 'Labor & Social',
    format: 'percent',
    description: 'Share of the labor force that is without work but available for and seeking employment.',
    staleThresholdYears: 2,
    minVal: 0,
    maxVal: 100,
  },
  {
    code: 'NE.EXP.GNFS.ZS',
    name: 'Exports of Goods and Services (% of GDP)',
    unit: '% of GDP',
    source: 'World Bank',
    category: 'Trade & Investment',
    format: 'percent',
    description: 'Value of all goods and other market services provided to the rest of the world as a percentage of GDP.',
    staleThresholdYears: 2,
    minVal: 0,
  },
  {
    code: 'BX.KLT.DINV.WD.GD.ZS',
    name: 'Foreign Direct Investment, Net Inflows (% of GDP)',
    unit: '% of GDP',
    source: 'World Bank',
    category: 'Trade & Investment',
    format: 'percent',
    description: 'Net inflows of investment to acquire a lasting management interest in an enterprise operating in an economy other than that of the investor.',
    staleThresholdYears: 2,
  },

  // IMF Indicators
  {
    code: 'IMF_NGDP_RPCH',
    name: 'Real GDP Growth (IMF WEO)',
    unit: '%',
    source: 'IMF',
    category: 'Macroeconomic',
    format: 'percent',
    description: 'Real Gross Domestic Product growth rate from IMF World Economic Outlook (includes historical and forecasts).',
    staleThresholdYears: 2,
  },
  {
    code: 'IMF_PCPIPCH',
    name: 'Inflation Rate, Consumer Prices (IMF WEO)',
    unit: '%',
    source: 'IMF',
    category: 'Macroeconomic',
    format: 'percent',
    description: 'Annual percentage change in average consumer prices from IMF WEO.',
    staleThresholdYears: 2,
  },
  {
    code: 'IMF_LUR',
    name: 'Unemployment Rate (IMF WEO)',
    unit: '%',
    source: 'IMF',
    category: 'Labor & Social',
    format: 'percent',
    description: 'Unemployment rate as percentage of total labor force from IMF WEO.',
    staleThresholdYears: 2,
    minVal: 0,
    maxVal: 100,
  },
  {
    code: 'IMF_GGXWDG_NGDP',
    name: 'General Government Gross Debt (% of GDP)',
    unit: '% of GDP',
    source: 'IMF',
    category: 'Fiscal & Debt',
    format: 'percent',
    description: 'Gross debt consists of all liabilities that require payment or payments of interest and/or principal by the debtor to the creditor.',
    staleThresholdYears: 2,
    minVal: 0,
  },
  {
    code: 'IMF_BCA_NGDPD',
    name: 'Current Account Balance (% of GDP)',
    unit: '% of GDP',
    source: 'IMF',
    category: 'Trade & Investment',
    format: 'percent',
    description: 'Record of international transactions covering exports/imports of goods and services, income payments, and current transfers as share of GDP.',
    staleThresholdYears: 2,
  },
  {
    code: 'IMF_GGXCNL_NGDP',
    name: 'General Government Net Lending/Borrowing (% of GDP)',
    unit: '% of GDP',
    source: 'IMF',
    category: 'Fiscal & Debt',
    format: 'percent',
    description: 'Net lending (+) / net borrowing (-) calculated as revenue minus total expenditure.',
    staleThresholdYears: 2,
  },
];

export function getIndicatorByCode(code: string): ExtendedIndicatorRecord | undefined {
  return INITIAL_INDICATORS.find((ind) => ind.code === code);
}
