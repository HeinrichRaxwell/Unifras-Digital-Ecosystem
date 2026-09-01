export type QuickRangeOption =
  | 'today'
  | 'yesterday'
  | 'tomorrow'
  | 'next3'
  | 'next7'
  | 'next30'
  | 'previous3'
  | 'previous7'
  | 'custom';

export interface DateRangeBounds {
  from: string; // YYYY-MM-DD
  to: string; // YYYY-MM-DD
  label: string;
}

export function calculateDateRange(
  range: QuickRangeOption,
  customFrom?: string | null,
  customTo?: string | null,
  timezone: string = 'Asia/Jakarta'
): DateRangeBounds {
  const now = new Date();

  // Get current date string in target timezone
  let tz = timezone;
  if (timezone === 'local') {
    try {
      tz = (typeof window !== 'undefined' && Intl.DateTimeFormat().resolvedOptions().timeZone) || 'Asia/Jakarta';
    } catch {
      tz = 'Asia/Jakarta';
    }
  }

  const formatter = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' });
  const todayStr = formatter.format(now); // "YYYY-MM-DD"

  const parseLocalDate = (dateStr: string): Date => {
    const [y, m, d] = dateStr.split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  };

  const formatDateStr = (d: Date): string => {
    const y = d.getUTCFullYear();
    const m = String(d.getUTCMonth() + 1).padStart(2, '0');
    const day = String(d.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const baseDate = parseLocalDate(todayStr);

  switch (range) {
    case 'today':
      return { from: todayStr, to: todayStr, label: 'Today' };

    case 'yesterday': {
      const y = new Date(baseDate);
      y.setUTCDate(y.getUTCDate() - 1);
      const str = formatDateStr(y);
      return { from: str, to: str, label: 'Yesterday' };
    }

    case 'tomorrow': {
      const t = new Date(baseDate);
      t.setUTCDate(t.getUTCDate() + 1);
      const str = formatDateStr(t);
      return { from: str, to: str, label: 'Tomorrow' };
    }

    case 'next3': {
      const end = new Date(baseDate);
      end.setUTCDate(end.getUTCDate() + 2);
      return { from: todayStr, to: formatDateStr(end), label: 'Next 3 Days' };
    }

    case 'next7': {
      const end = new Date(baseDate);
      end.setUTCDate(end.getUTCDate() + 6);
      return { from: todayStr, to: formatDateStr(end), label: 'Next 7 Days' };
    }

    case 'next30': {
      const end = new Date(baseDate);
      end.setUTCDate(end.getUTCDate() + 29);
      return { from: todayStr, to: formatDateStr(end), label: 'Next 30 Days' };
    }

    case 'previous3': {
      const start = new Date(baseDate);
      start.setUTCDate(start.getUTCDate() - 2);
      return { from: formatDateStr(start), to: todayStr, label: 'Previous 3 Days' };
    }

    case 'previous7': {
      const start = new Date(baseDate);
      start.setUTCDate(start.getUTCDate() - 6);
      return { from: formatDateStr(start), to: todayStr, label: 'Previous 7 Days' };
    }

    case 'custom':
      return {
        from: customFrom || todayStr,
        to: customTo || customFrom || todayStr,
        label: 'Custom Range',
      };

    default:
      return { from: todayStr, to: todayStr, label: 'Today' };
  }
}
