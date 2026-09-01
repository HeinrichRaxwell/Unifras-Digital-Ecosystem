export type SupportedTimezone =
  | 'UTC'
  | 'Asia/Jakarta'
  | 'America/New_York'
  | 'Europe/London'
  | 'Asia/Tokyo'
  | 'local';

export interface FormattedTimezoneResult {
  formattedDate: string; // e.g. "Aug 15, 2026"
  formattedTime: string; // e.g. "11:00"
  timezoneAbbr: string; // e.g. "WIB" or "UTC"
  dateChanged: boolean; // True if local date differs from canonical UTC date
  dateDiffNote?: string;
}

export function formatEventTimezone(
  utcTimestamp: string,
  targetTimezone: SupportedTimezone = 'local'
): FormattedTimezoneResult {
  let tz: string = targetTimezone;
  if (targetTimezone === 'local') {
    try {
      tz = (typeof window !== 'undefined' && Intl.DateTimeFormat().resolvedOptions().timeZone) || 'UTC';
    } catch {
      tz = 'UTC';
    }
  }

  const d = new Date(utcTimestamp);
  if (isNaN(d.getTime())) {
    return {
      formattedDate: 'Invalid Date',
      formattedTime: '00:00',
      timezoneAbbr: 'UTC',
      dateChanged: false,
    };
  }

  const utcDateStr = d.toISOString().split('T')[0];

  const dateFormatter = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const timeFormatter = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const formattedDate = dateFormatter.format(d);
  const formattedTime = timeFormatter.format(d);

  // Timezone abbreviation map
  let tzAbbr = tz;
  if (tz === 'Asia/Jakarta') tzAbbr = 'WIB';
  else if (tz === 'America/New_York') tzAbbr = 'EDT';
  else if (tz === 'Europe/London') tzAbbr = 'BST';
  else if (tz === 'Asia/Tokyo') tzAbbr = 'JST';
  else if (tz === 'UTC') tzAbbr = 'UTC';

  // Check if target local date differs from UTC date
  const targetYear = new Intl.DateTimeFormat('en-US', { timeZone: tz, year: 'numeric' }).format(d);
  const targetMonth = new Intl.DateTimeFormat('en-US', { timeZone: tz, month: '2-digit' }).format(d);
  const targetDay = new Intl.DateTimeFormat('en-US', { timeZone: tz, day: '2-digit' }).format(d);
  const localIsoDate = `${targetYear}-${targetMonth}-${targetDay}`;

  const dateChanged = localIsoDate !== utcDateStr;

  return {
    formattedDate,
    formattedTime,
    timezoneAbbr: tzAbbr,
    dateChanged,
    dateDiffNote: dateChanged ? `(${localIsoDate} in ${tzAbbr})` : undefined,
  };
}

export function calculateSurprise(
  actualNum: number | null | undefined,
  forecastNum: number | null | undefined,
  unit?: string | null
): { surpriseValue: string | null; surpriseNumeric: number | null; surpriseDirection: 'positive' | 'negative' | 'neutral' | null } {
  if (actualNum === null || actualNum === undefined || forecastNum === null || forecastNum === undefined) {
    return { surpriseValue: null, surpriseNumeric: null, surpriseDirection: null };
  }

  const diff = actualNum - forecastNum;
  const surpriseNumeric = Math.round(diff * 100) / 100;
  const unitStr = unit || '';

  const surpriseValue = `${diff > 0 ? '+' : ''}${surpriseNumeric.toFixed(2)}${unitStr}`;
  const surpriseDirection = diff > 0 ? 'positive' : diff < 0 ? 'negative' : 'neutral';

  return { surpriseValue, surpriseNumeric, surpriseDirection };
}
