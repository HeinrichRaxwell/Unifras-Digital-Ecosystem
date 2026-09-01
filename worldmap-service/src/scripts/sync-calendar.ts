import { syncOfficialCalendarEvents } from '../lib/calendar-sources/official-source-adapter';
import { supabaseClient } from '../lib/supabase/client';

async function main() {
  const args = process.argv.slice(2);
  const sourceArg = args.find((a) => a.startsWith('--source='))?.split('=')[1] || 'all';

  console.log(`🚀 Starting Global Economic Calendar Sync (Target Source: ${sourceArg})...`);
  const startedAt = new Date().toISOString();

  try {
    const { upsertedCount, errors } = await syncOfficialCalendarEvents();

    const finishedAt = new Date().toISOString();
    const status = errors.length === 0 ? 'success' : upsertedCount > 0 ? 'partial' : 'failed';

    // Log sync run to database
    await supabaseClient.from('calendar_sync_runs').insert({
      source_name: sourceArg,
      started_at: startedAt,
      finished_at: finishedAt,
      status,
      http_status: 200,
      records_fetched: upsertedCount + errors.length,
      records_inserted: upsertedCount,
      records_updated: 0,
      records_rejected: errors.length,
      error_message: errors.length > 0 ? errors.join('; ') : null,
    });

    console.log(`✅ Calendar Sync Completed!`);
    console.log(`   - Verified Records Ingested/Upserted: ${upsertedCount}`);
    console.log(`   - Errors: ${errors.length}`);
    if (errors.length > 0) {
      console.warn('⚠️ Sync Warnings/Errors:', errors);
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('❌ Sync failed with fatal error:', msg);

    await supabaseClient.from('calendar_sync_runs').insert({
      source_name: sourceArg,
      started_at: startedAt,
      finished_at: new Date().toISOString(),
      status: 'failed',
      http_status: 500,
      records_fetched: 0,
      records_inserted: 0,
      records_updated: 0,
      records_rejected: 0,
      error_message: msg,
    });

    process.exit(1);
  }
}

main();
