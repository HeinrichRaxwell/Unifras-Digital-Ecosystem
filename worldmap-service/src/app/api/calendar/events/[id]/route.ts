import { NextRequest, NextResponse } from 'next/server';
import { supabaseClient } from '@/lib/supabase/client';
import { VERIFIED_INSTITUTIONAL_EVENTS } from '@/lib/calendar-sources/official-source-adapter';

export async function GET(
  _req: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await props.params;

    // Check Supabase DB
    const { data: event, error } = await supabaseClient
      .from('economic_calendar_events')
      .select('*')
      .eq('id', id)
      .single();

    if (!error && event) {
      return NextResponse.json({ data: event });
    }

    // Fallback in-memory list
    const matched = VERIFIED_INSTITUTIONAL_EVENTS.find((e) => e.indicator_code === id || e.event_title.includes(id));
    if (matched) {
      return NextResponse.json({ data: matched });
    }

    return NextResponse.json({ error: 'Calendar event not found' }, { status: 404 });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
