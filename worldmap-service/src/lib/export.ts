export interface ExportRow {
  country_name: string;
  country_iso3: string;
  indicator_code: string;
  indicator_name: string;
  value: number | null;
  unit: string;
  period: number;
  status: string;
  source: string;
  source_url: string;
  fetched_at: string;
}

export function escapeCSVCell(val: string | number | null | undefined): string {
  if (val === null || val === undefined) return '""';
  const str = String(val);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return `"${str}"`;
}

export function generateCSV(headers: string[], rows: Array<Array<string | number | null | undefined>>): string {
  const headerLine = headers.map(escapeCSVCell).join(',');
  const rowLines = rows.map((row) => row.map(escapeCSVCell).join(','));
  return [headerLine, ...rowLines].join('\n');
}

export function generateRankingCSV(
  rows: Array<{
    country_name: string;
    country_iso3: string;
    indicator_code: string;
    indicator_name: string;
    value: number | null;
    unit: string;
    period: number;
    status: string;
    source: string;
    source_url: string;
    fetched_at: string;
  }>
): string {
  const headers = [
    'Country Name',
    'ISO-3 Code',
    'Indicator Code',
    'Indicator Name',
    'Value',
    'Unit',
    'Period (Year)',
    'Status',
    'Source Name',
    'Source URL',
    'Fetched Timestamp',
  ];

  const dataRows = rows.map((r) => [
    r.country_name,
    r.country_iso3,
    r.indicator_code,
    r.indicator_name,
    r.value !== null ? r.value : '',
    r.unit,
    r.period,
    r.status,
    r.source,
    r.source_url,
    r.fetched_at,
  ]);

  return generateCSV(headers, dataRows);
}
