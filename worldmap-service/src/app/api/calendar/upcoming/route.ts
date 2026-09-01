import { NextRequest, NextResponse } from 'next/server';
import { fetchCalendarEvents } from '@/lib/data-sources/calendar';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const timezone = searchParams.get('timezone') || 'Asia/Jakarta';
    const limit = parseInt(searchParams.get('limit') || '10', 10);

    const events = await fetchCalendarEvents({ range: 'next30', timezone, limit });
    return NextResponse.json({
      data: events,
      total: events.length,
      range: 'next30',
      timezone,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
