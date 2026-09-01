import { spawn } from 'child_process';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

async function devAll() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

  const isDummyUrl =
    !supabaseUrl ||
    supabaseUrl.includes('dummy.supabase.co') ||
    !serviceKey ||
    serviceKey.includes('dummy-service-role-key');

  console.log('🌐 Launching Next.js Development Server on http://localhost:3000...');
  const nextDev = spawn('npx next dev', [], {
    shell: true,
    stdio: 'inherit',
  });

  if (!isDummyUrl) {
    console.log('🚀 Triggering background data sync check against World Bank & IMF...');
    Promise.all([
      import('./sync-world-bank').then((m) => m.runWorldBankSync()),
      import('./sync-imf').then((m) => m.runIMFSync()),
    ])
      .then(() => console.log('✅ Background economic data sync complete!'))
      .catch((err) => console.warn('Background sync notice:', err instanceof Error ? err.message : err));
  } else {
    console.log('💡 Supabase credentials not fully configured yet. Server is running in fallback view mode.');
  }

  nextDev.on('close', (code) => {
    process.exit(code || 0);
  });
}

devAll();
