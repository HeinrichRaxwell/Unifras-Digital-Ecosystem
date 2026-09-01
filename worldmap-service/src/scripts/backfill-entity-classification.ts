import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

import { supabaseClient } from '../lib/supabase/client';
import { fetchWorldBankCountries } from '../lib/data-sources/world-bank';
import { KNOWN_AGGREGATE_ISO3_CODES } from '../lib/data-sources/world-bank-classifier';

interface UpsertPayloadItem {
  iso2: string;
  iso3: string;
  name: string;
  region: string | null;
  income_level: string | null;
  latitude: number | null;
  longitude: number | null;
  entity_type: string;
  is_aggregate: boolean;
  aggregate_type: string | null;
  source_region_code: string | null;
  source_income_level_code: string | null;
  source_lending_type_code: string | null;
  updated_at: string;
}

async function upsertChunkWithRetry(chunk: UpsertPayloadItem[], retries = 5, delayMs = 1000) {
  let attempt = 0;
  while (attempt < retries) {
    try {
      const { error } = await supabaseClient.from('countries').upsert(chunk, { onConflict: 'iso3' });
      if (!error) return;
      console.warn(`Upsert attempt ${attempt + 1} error:`, error.message);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`Upsert attempt ${attempt + 1} exception:`, msg);
    }
    attempt++;
    await new Promise((r) => setTimeout(r, delayMs * attempt));
  }
}

export async function runEntityClassificationBackfill() {
  console.log('🚀 Starting Entity Classification & Metadata Backfill...');

  const countries = await fetchWorldBankCountries();
  console.log(`Fetched ${countries.length} total metadata records from World Bank API.`);

  let countryCount = 0;
  let aggregateCount = 0;
  let unknownCount = 0;

  const payload: UpsertPayloadItem[] = countries.map((c) => {
    const isAgg = c.is_aggregate ?? KNOWN_AGGREGATE_ISO3_CODES.has(c.iso3);
    const entityType = c.entity_type ?? (isAgg ? 'aggregate' : 'individual_country');

    if (entityType === 'individual_country') countryCount++;
    else if (entityType === 'aggregate') aggregateCount++;
    else unknownCount++;

    return {
      iso2: c.iso2,
      iso3: c.iso3,
      name: c.name,
      region: c.region,
      income_level: c.income_level,
      latitude: c.latitude,
      longitude: c.longitude,
      entity_type: entityType,
      is_aggregate: isAgg,
      aggregate_type: c.aggregate_type || null,
      source_region_code: c.source_region_code || null,
      source_income_level_code: c.source_income_level_code || null,
      source_lending_type_code: c.source_lending_type_code || null,
      updated_at: new Date().toISOString(),
    };
  });

  // Batch upsert to Supabase with retries
  const batchSize = 25;
  for (let i = 0; i < payload.length; i += batchSize) {
    const chunk = payload.slice(i, i + batchSize);
    await upsertChunkWithRetry(chunk);
  }

  // Also update existing DB records that might be stubs (e.g. EAQ, EUQ, WLD, etc.)
  const { data: existingDbCountries } = await supabaseClient.from('countries').select('iso3');
  if (existingDbCountries) {
    const missingStubs = existingDbCountries
      .map((c) => c.iso3)
      .filter((iso3) => KNOWN_AGGREGATE_ISO3_CODES.has(iso3) || iso3.endsWith('Q') || iso3.endsWith('E'));

    if (missingStubs.length > 0) {
      await supabaseClient
        .from('countries')
        .update({ is_aggregate: true, entity_type: 'aggregate', aggregate_type: 'other' })
        .in('iso3', missingStubs);
    }
  }

  console.log('✅ Entity Classification Backfill Complete!');
  console.log(`📊 Summary Report:
   - Individual Countries: ${countryCount}
   - Aggregate Entities: ${aggregateCount}
   - Unknown Entities: ${unknownCount}
   - Total Entities Processed: ${payload.length}`);

  return { countryCount, aggregateCount, unknownCount, total: payload.length };
}

if (require.main === module) {
  runEntityClassificationBackfill()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Fatal backfill error:', err);
      process.exit(1);
    });
}
