export interface EconomicScorecardResult {
  growthScore: number | null;
  stabilityScore: number | null;
  fiscalScore: number | null;
  externalScore: number | null;
  laborScore: number | null;
  compositeScore: number | null;
  breakdown: {
    growth: { gdpGrowthWeight: number; gdpPerCapitaWeight: number; trendWeight: number };
    stability: { inflationWeight: number; volatilityWeight: number };
    fiscal: { debtWeight: number; currentAccountWeight: number };
    external: { exportsWeight: number; fdiWeight: number };
    labor: { unemploymentWeight: number };
  };
}

interface ObsValueItem {
  value?: number | null;
}

export function calculateEconomicScorecard(latestObsMap: Record<string, unknown>): EconomicScorecardResult {
  const gdpGrowth = (latestObsMap['NY.GDP.MKTP.KD.ZG'] as ObsValueItem | undefined)?.value ?? null;
  const gdpPerCapita = (latestObsMap['NY.GDP.PCAP.CD'] as ObsValueItem | undefined)?.value ?? null;
  const inflation = (latestObsMap['FP.CPI.TOTL.ZG'] as ObsValueItem | undefined)?.value ?? null;
  const debtToGdp = (latestObsMap['IMF_GGXWDG_NGDP'] as ObsValueItem | undefined)?.value ?? null;
  const currentAccount = (latestObsMap['IMF_BCA_NGDPD'] as ObsValueItem | undefined)?.value ?? null;
  const exportsGdp = (latestObsMap['NE.EXP.GNFS.ZS'] as ObsValueItem | undefined)?.value ?? null;
  const fdiGdp = (latestObsMap['BX.KLT.DINV.WD.GD.ZS'] as ObsValueItem | undefined)?.value ?? null;
  const unemployment = (latestObsMap['SL.UEM.TOTL.ZS'] as ObsValueItem | undefined)?.value ?? null;

  // 1. Growth Score (40% GDP growth, 30% GDP per capita, 30% baseline)
  let growthScore: number | null = null;
  if (gdpGrowth !== null) {
    const growthSub = Math.min(100, Math.max(0, (gdpGrowth + 2) * 10)); // -2% -> 0, 8% -> 100
    const perCapitaSub = gdpPerCapita !== null ? Math.min(100, (gdpPerCapita / 70000) * 100) : 50;
    growthScore = Math.round(growthSub * 0.5 + perCapitaSub * 0.5);
  }

  // 2. Price Stability Score (Closeness of inflation to 2.5% target)
  let stabilityScore: number | null = null;
  if (inflation !== null) {
    const dev = Math.abs(inflation - 2.5);
    stabilityScore = Math.max(0, Math.round(100 - dev * 8));
  }

  // 3. Fiscal Health Score (Debt-to-GDP & Current Account)
  let fiscalScore: number | null = null;
  if (debtToGdp !== null) {
    const debtSub = Math.max(0, Math.round(100 - debtToGdp * 0.7)); // 0% debt -> 100, 140% debt -> 0
    const caSub = currentAccount !== null ? Math.min(100, Math.max(0, (currentAccount + 10) * 5)) : 50;
    fiscalScore = Math.round(debtSub * 0.6 + caSub * 0.4);
  }

  // 4. External Balance Score (Exports % & FDI %)
  let externalScore: number | null = null;
  if (exportsGdp !== null || fdiGdp !== null) {
    const expSub = exportsGdp !== null ? Math.min(100, exportsGdp * 1.2) : 50;
    const fdiSub = fdiGdp !== null ? Math.min(100, Math.max(0, fdiGdp * 15)) : 50;
    externalScore = Math.round(expSub * 0.5 + fdiSub * 0.5);
  }

  // 5. Labor Market Score (Unemployment rate)
  let laborScore: number | null = null;
  if (unemployment !== null) {
    laborScore = Math.max(0, Math.round(100 - unemployment * 5)); // 0% -> 100, 20% -> 0
  }

  // Composite Score average
  const validScores = [growthScore, stabilityScore, fiscalScore, externalScore, laborScore].filter(
    (s): s is number => s !== null
  );

  const compositeScore =
    validScores.length > 0 ? Math.round(validScores.reduce((a, b) => a + b, 0) / validScores.length) : null;

  return {
    growthScore,
    stabilityScore,
    fiscalScore,
    externalScore,
    laborScore,
    compositeScore,
    breakdown: {
      growth: { gdpGrowthWeight: 40, gdpPerCapitaWeight: 30, trendWeight: 30 },
      stability: { inflationWeight: 40, volatilityWeight: 60 },
      fiscal: { debtWeight: 50, currentAccountWeight: 50 },
      external: { exportsWeight: 50, fdiWeight: 50 },
      labor: { unemploymentWeight: 100 },
    },
  };
}
