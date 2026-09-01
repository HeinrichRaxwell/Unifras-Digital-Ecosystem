export function generateEconomicNarrative(
  countryName: string,
  iso3: string,
  latestObsMap: Record<string, unknown>
): string {
  const gdp = latestObsMap['NY.GDP.MKTP.CD'] as { value?: number; period?: number } | undefined;
  const growth = latestObsMap['NY.GDP.MKTP.KD.ZG'] as { value?: number; period?: number } | undefined;
  const inflation = latestObsMap['FP.CPI.TOTL.ZG'] as { value?: number; period?: number } | undefined;
  const debt = latestObsMap['IMF_GGXWDG_NGDP'] as { value?: number; period?: number } | undefined;
  const unemployment = latestObsMap['SL.UEM.TOTL.ZS'] as { value?: number; period?: number } | undefined;

  const parts: string[] = [];

  if (gdp?.value && growth?.value !== undefined) {
    parts.push(
      `${countryName} (${iso3}) recorded a total Gross Domestic Product of USD ${(gdp.value / 1e9).toFixed(
        2
      )} Billion in ${gdp.period}, with an annual real GDP growth rate of ${growth.value.toFixed(2)}% (${growth.period}).`
    );
  } else if (gdp?.value) {
    parts.push(`${countryName} (${iso3}) recorded a total Gross Domestic Product of USD ${(gdp.value / 1e9).toFixed(2)} Billion in ${gdp.period}.`);
  }

  if (inflation?.value !== undefined && inflation?.value !== null) {
    parts.push(`Consumer price inflation stood at ${inflation.value.toFixed(2)}% in ${inflation.period}.`);
  }

  if (debt?.value !== undefined && debt?.value !== null) {
    parts.push(`General government gross debt was recorded at ${debt.value.toFixed(2)}% of GDP (${debt.period}).`);
  }

  if (unemployment?.value !== undefined && unemployment?.value !== null) {
    parts.push(`Unemployment rate was reported at ${unemployment.value.toFixed(2)}% (${unemployment.period}).`);
  }

  if (parts.length === 0) {
    return `Data insufficient: Insufficient primary observations available in the database to generate an economic overview for ${countryName}.`;
  }

  parts.push(
    `Figures are sourced from official World Bank WDI and IMF WEO releases. This summary is generated algorithmically from verified database observations.`
  );

  return parts.join(' ');
}
