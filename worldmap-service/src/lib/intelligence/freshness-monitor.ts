export interface FreshnessStatus {
  formattedAge: string;
  ageInMinutes: number;
  isStale: boolean;
  freshnessBadge: 'live' | 'recent' | 'stale' | 'unknown';
}

export function calculateFreshness(timestampISO: string | null | undefined, maxFreshMinutes = 120): FreshnessStatus {
  if (!timestampISO) {
    return {
      formattedAge: 'Unknown age',
      ageInMinutes: 9999,
      isStale: true,
      freshnessBadge: 'unknown',
    };
  }

  const date = new Date(timestampISO);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const ageInMinutes = Math.max(0, Math.floor(diffMs / (1000 * 60)));

  let formattedAge = '';
  if (ageInMinutes < 1) {
    formattedAge = 'Just now';
  } else if (ageInMinutes < 60) {
    formattedAge = `${ageInMinutes} min ago`;
  } else if (ageInMinutes < 1440) {
    const hours = Math.floor(ageInMinutes / 60);
    formattedAge = `${hours}h ago`;
  } else {
    const days = Math.floor(ageInMinutes / 1440);
    formattedAge = `${days}d ago`;
  }

  const isStale = ageInMinutes > maxFreshMinutes;
  let freshnessBadge: 'live' | 'recent' | 'stale' | 'unknown' = 'recent';

  if (ageInMinutes <= 15) {
    freshnessBadge = 'live';
  } else if (ageInMinutes <= maxFreshMinutes) {
    freshnessBadge = 'recent';
  } else {
    freshnessBadge = 'stale';
  }

  return {
    formattedAge,
    ageInMinutes,
    isStale,
    freshnessBadge,
  };
}
