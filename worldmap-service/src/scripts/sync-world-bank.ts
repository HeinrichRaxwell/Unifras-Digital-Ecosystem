import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

import { getSupabaseAdmin } from '../lib/supabase/server';
import { fetchWorldBankCountries, fetchWorldBankIndicatorObservations } from '../lib/data-sources/world-bank';
import { STANDARD_WORLD_COUNTRIES } from '../lib/data-sources/countries-registry';
import { INITIAL_INDICATORS } from '../lib/indicators/catalog';

export async function runWorldBankSync(): Promise<{ upserted: number; failed: number }> {
  console.log('🚀 Starting World Bank Data Synchronization...');
  const supabase = getSupabaseAdmin();
  const startTime = new Date().toISOString();

  let totalUpserted = 0;
  let totalFailed = 0;
  let syncStatus: 'success' | 'failed' | 'partial' = 'success';
  let errorMessage: string | null = null;

  try {
    // 1. Sync Indicators
    const wbIndicators = INITIAL_INDICATORS.filter((ind) => ind.source === 'World Bank');
    for (const ind of wbIndicators) {
      await supabase.from('indicators').upsert(
        {
          code: ind.code,
          name: ind.name,
          unit: ind.unit,
          source: ind.source,
          description: ind.description,
          frequency: ind.frequency || 'annual',
        },
        { onConflict: 'code' }
      );
    }
    console.log(`✅ Upserted ${wbIndicators.length} World Bank indicator definitions.`);

    // 2. Ensure Standard Countries exist in database first (Foreign Key Safety)
    const cleanStandardCountries = STANDARD_WORLD_COUNTRIES.map((c) => ({
      iso2: c.iso2,
      iso3: c.iso3,
      name: c.name,
      region: c.region,
      income_level: c.income_level,
      latitude: c.latitude,
      longitude: c.longitude,
    }));
    const { error: seedError } = await supabase.from('countries').upsert(cleanStandardCountries, { onConflict: 'iso3' });
    if (seedError) {
      console.warn('Warning seeding standard countries registry:', seedError.message);
    } else {
      console.log(`✅ Pre-seeded ${cleanStandardCountries.length} standard country records.`);
    }

    // 3. Enrich with World Bank Country API data
    try {
      console.log('Fetching World Bank countries...');
      const countries = await fetchWorldBankCountries();
      if (countries.length > 0) {
        const cleanEnriched = countries.map((c) => ({
          iso2: c.iso2,
          iso3: c.iso3,
          name: c.name,
          region: c.region,
          income_level: c.income_level,
          latitude: c.latitude,
          longitude: c.longitude,
        }));
        const { error } = await supabase.from('countries').upsert(cleanEnriched, { onConflict: 'iso3' });
        if (error) {
          console.warn('Warning updating World Bank countries:', error.message);
        } else {
          console.log(`✅ Upserted ${cleanEnriched.length} enriched country records from World Bank.`);
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn('World Bank country API enrichment notice (using standard registry fallback):', msg);
    }

    // 4. Sync Indicator Observations
    for (const ind of wbIndicators) {
      console.log(`Fetching observations for ${ind.name} (${ind.code})...`);
      try {
        const obsList = await fetchWorldBankIndicatorObservations(ind.code, ind.unit);
        console.log(`Fetched ${obsList.length} raw observations for ${ind.code}`);

        if (obsList.length > 0) {
          const batchSize = 500;
          for (let i = 0; i < obsList.length; i += batchSize) {
            const batch = obsList.slice(i, i + batchSize);

            // Foreign Key Safety: Ensure all country ISO3 codes in this batch exist in countries table first
            const uniqueIso3s = Array.from(new Set(batch.map((b) => b.country_iso3)));
            const countryStubs = uniqueIso3s.map((code) => {
              const known = STANDARD_WORLD_COUNTRIES.find((c) => c.iso3 === code);
              return (
                known || {
                  iso2: code.slice(0, 2),
                  iso3: code,
                  name: code,
                  region: 'Other',
                }
              );
            });

            await supabase.from('countries').upsert(countryStubs, { onConflict: 'iso3' });

            const { error: upsertError } = await supabase
              .from('economic_observations')
              .upsert(batch, { onConflict: 'country_iso3,indicator_code,period,source' });

            if (upsertError) {
              console.error(`Batch upsert error for ${ind.code}:`, upsertError.message);
              totalFailed += batch.length;
            } else {
              totalUpserted += batch.length;
            }
          }
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        console.error(`Failed to sync indicator ${ind.code}:`, msg);
        totalFailed++;
        syncStatus = 'partial';
      }
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('Fatal World Bank sync failure:', msg);
    syncStatus = 'failed';
    errorMessage = msg;
  } finally {
    const finishTime = new Date().toISOString();
    await supabase.from('sync_runs').insert({
      source: 'World Bank',
      started_at: startTime,
      finished_at: finishTime,
      status: syncStatus,
      records_upserted: totalUpserted,
      records_failed: totalFailed,
      error_message: errorMessage,
    });
    console.log(`🏁 World Bank Sync Complete! Upserted: ${totalUpserted}, Failed: ${totalFailed}, Status: ${syncStatus}`);
  }

  return { upserted: totalUpserted, failed: totalFailed };
}

if (require.main === module) {
  runWorldBankSync()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
