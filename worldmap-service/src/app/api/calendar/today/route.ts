import { NextRequest, NextResponse } from 'next/server';
import { fetchCalendarEvents } from '@/lib/data-sources/calendar';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const timezone = searchParams.get('timezone') || 'Asia/Jakarta';

    const events = await fetchCalendarEvents({ range: 'today', timezone });
    return NextResponse.json({
      data: events,
      total: events.length,
      range: 'today',
      timezone,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
