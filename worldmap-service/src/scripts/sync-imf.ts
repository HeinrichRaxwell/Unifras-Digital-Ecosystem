import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

import { getSupabaseAdmin } from '../lib/supabase/server';
import { fetchIMFIndicatorObservations } from '../lib/data-sources/imf';
import { STANDARD_WORLD_COUNTRIES } from '../lib/data-sources/countries-registry';
import { INITIAL_INDICATORS } from '../lib/indicators/catalog';

export async function runIMFSync(): Promise<{ upserted: number; failed: number }> {
  console.log('🚀 Starting IMF Data Synchronization...');
  const supabase = getSupabaseAdmin();
  const startTime = new Date().toISOString();

  let totalUpserted = 0;
  let totalFailed = 0;
  let syncStatus: 'success' | 'failed' | 'partial' = 'success';
  let errorMessage: string | null = null;

  try {
    // 1. Sync IMF Indicator Definitions
    const imfIndicators = INITIAL_INDICATORS.filter((ind) => ind.source === 'IMF');
    for (const ind of imfIndicators) {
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
    console.log(`✅ Upserted ${imfIndicators.length} IMF indicator definitions.`);

    // 2. Ensure Standard Countries exist in database first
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
      console.warn('Warning seeding standard countries registry for IMF:', seedError.message);
    } else {
      console.log(`✅ Pre-seeded ${cleanStandardCountries.length} standard country records.`);
    }

    // 3. Fetch & Upsert IMF Indicator Observations
    for (const ind of imfIndicators) {
      console.log(`Fetching IMF observations for ${ind.name} (${ind.code})...`);
      try {
        const obsList = await fetchIMFIndicatorObservations(ind.code);
        console.log(`Fetched ${obsList.length} raw IMF observations for ${ind.code}`);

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

            // Now upsert observations
            const { error: upsertError } = await supabase
              .from('economic_observations')
              .upsert(batch, { onConflict: 'country_iso3,indicator_code,period,source' });

            if (upsertError) {
              console.error(`Batch upsert error for IMF ${ind.code}:`, upsertError.message);
              totalFailed += batch.length;
            } else {
              totalUpserted += batch.length;
            }
          }
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        console.error(`Failed to sync IMF indicator ${ind.code}:`, msg);
        totalFailed++;
        syncStatus = 'partial';
      }
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('Fatal IMF sync failure:', msg);
    syncStatus = 'failed';
    errorMessage = msg;
  } finally {
    const finishTime = new Date().toISOString();
    await supabase.from('sync_runs').insert({
      source: 'IMF',
      started_at: startTime,
      finished_at: finishTime,
      status: syncStatus,
      records_upserted: totalUpserted,
      records_failed: totalFailed,
      error_message: errorMessage,
    });
    console.log(`🏁 IMF Sync Complete! Upserted: ${totalUpserted}, Failed: ${totalFailed}, Status: ${syncStatus}`);
  }

  return { upserted: totalUpserted, failed: totalFailed };
}

if (require.main === module) {
  runIMFSync()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
