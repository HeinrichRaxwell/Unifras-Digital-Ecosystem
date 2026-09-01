export function formatEconomicValue(
  value: number | null | undefined,
  formatTypeOrUnit?: 'currency' | 'percent' | 'number' | string,
  unit?: string
): string {
  if (value === null || value === undefined) {
    return 'Data unavailable';
  }

  let formatType: 'currency' | 'percent' | 'number' = 'number';
  const unitStr = unit || (typeof formatTypeOrUnit === 'string' ? formatTypeOrUnit : '');

  if (formatTypeOrUnit === 'currency' || formatTypeOrUnit === 'percent' || formatTypeOrUnit === 'number') {
    formatType = formatTypeOrUnit;
  } else if (unitStr.toLowerCase().includes('usd') || unitStr.includes('$')) {
    formatType = 'currency';
  } else if (unitStr.includes('%')) {
    formatType = 'percent';
  }

  if (formatType === 'currency') {
    if (Math.abs(value) >= 1e12) {
      return `$${(value / 1e12).toFixed(2)} Trillion`;
    }
    if (Math.abs(value) >= 1e9) {
      return `$${(value / 1e9).toFixed(2)} Billion`;
    }
    if (Math.abs(value) >= 1e6) {
      return `$${(value / 1e6).toFixed(2)} Million`;
    }
    return `$${value.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
  }

  if (formatType === 'percent') {
    const formatted = `${value.toFixed(2)}%`;
    if (unitStr && unitStr.includes('% of GDP')) {
      return `${formatted} of GDP`;
    }
    return formatted;
  }

  // Large whole numbers like population
  if (Math.abs(value) >= 1e9) {
    return `${(value / 1e9).toFixed(2)} Billion`;
  }
  if (Math.abs(value) >= 1e6) {
    return `${(value / 1e6).toFixed(2)} Million`;
  }

  return value.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

export function formatDate(dateString?: string | null): string {
  if (!dateString) return 'N/A';
  try {
    const d = new Date(dateString);
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return dateString;
  }
}
