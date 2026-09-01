import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

import { runWorldBankSync } from './sync-world-bank';
import { runIMFSync } from './sync-imf';

async function runAllSync() {
  console.log('============== GLOBAL MACROECONOMIC DATA SYNC ==============');
  console.log(`Timestamp: ${new Date().toISOString()}`);

  const wbRes = await runWorldBankSync();
  const imfRes = await runIMFSync();

  console.log('============================================================');
  console.log(`SUMMARY RESULT:`);
  console.log(`- World Bank Records Upserted: ${wbRes.upserted} (Failed: ${wbRes.failed})`);
  console.log(`- IMF Records Upserted:        ${imfRes.upserted} (Failed: ${imfRes.failed})`);
  console.log(`- Total Records Upserted:      ${wbRes.upserted + imfRes.upserted}`);
  console.log('============================================================');
}

if (require.main === module) {
  runAllSync()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Data synchronization process encountered an error:', err);
      process.exit(1);
    });
}
