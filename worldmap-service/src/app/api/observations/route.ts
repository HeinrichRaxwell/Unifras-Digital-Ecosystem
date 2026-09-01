import { NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseClient } from '@/lib/supabase/client';

const QuerySchema = z.object({
  country: z.string().length(3).transform((val) => val.toUpperCase()),
  indicator: z.string().min(1),
  startYear: z.coerce.number().optional(),
  endYear: z.coerce.number().optional(),
});

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const parsed = QuerySchema.safeParse({
      country: searchParams.get('country'),
      indicator: searchParams.get('indicator'),
      startYear: searchParams.get('startYear') || undefined,
      endYear: searchParams.get('endYear') || undefined,
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid query parameters', details: parsed.error.format() },
        { status: 400 }
      );
    }

    const { country, indicator, startYear, endYear } = parsed.data;

    let query = supabaseClient
      .from('economic_observations')
      .select('*')
      .eq('country_iso3', country)
      .eq('indicator_code', indicator)
      .order('period', { ascending: true });

    if (startYear) {
      query = query.gte('period', startYear);
    }

    if (endYear) {
      query = query.lte('period', endYear);
    }

    const { data, error } = await query;

    if (error) {
      console.warn('Supabase query warning in /api/observations:', error.message);
      return NextResponse.json({ observations: [] });
    }

    return NextResponse.json({ observations: data || [] });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Internal Server Error';
    console.warn('Catch warning in /api/observations:', msg);
    return NextResponse.json({ observations: [] });
  }
}
