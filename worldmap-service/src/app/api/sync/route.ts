import { NextResponse } from 'next/server';
import { runWorldBankSync } from '@/scripts/sync-world-bank';
import { runIMFSync } from '@/scripts/sync-imf';

export async function POST(request: Request) {
  try {
    const authHeader = request.headers.get('authorization') || '';
    const secretHeader = request.headers.get('x-sync-secret') || '';
    const expectedSecret = process.env.SYNC_SECRET;

    const providedToken = authHeader.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : secretHeader;

    if (!expectedSecret || providedToken !== expectedSecret) {
      return NextResponse.json(
        { error: 'Unauthorized. Invalid sync secret.' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const source = searchParams.get('source') || 'all';

    let wbResult = { upserted: 0, failed: 0 };
    let imfResult = { upserted: 0, failed: 0 };

    if (source === 'world-bank' || source === 'all') {
      wbResult = await runWorldBankSync();
    }

    if (source === 'imf' || source === 'all') {
      imfResult = await runIMFSync();
    }

    return NextResponse.json({
      status: 'success',
      timestamp: new Date().toISOString(),
      world_bank: wbResult,
      imf: imfResult,
      total_records_upserted: wbResult.upserted + imfResult.upserted,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Data synchronization failed';
    return NextResponse.json(
      { error: msg },
      { status: 500 }
    );
  }
}
