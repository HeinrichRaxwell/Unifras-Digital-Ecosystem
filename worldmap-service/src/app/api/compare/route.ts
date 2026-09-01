import { NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseClient } from '@/lib/supabase/client';

const QuerySchema = z.object({
  countries: z.string().transform((val) => val.split(',').map((c) => c.trim().toUpperCase())),
  indicator: z.string().min(1),
  startYear: z.coerce.number().optional(),
});

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const parsed = QuerySchema.safeParse({
      countries: searchParams.get('countries'),
      indicator: searchParams.get('indicator'),
      startYear: searchParams.get('startYear') || undefined,
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid query parameters. Required: `countries` (comma-separated ISO-3) and `indicator`.' },
        { status: 400 }
      );
    }

    const { countries, indicator, startYear } = parsed.data;

    let query = supabaseClient
      .from('economic_observations')
      .select('*')
      .in('country_iso3', countries)
      .eq('indicator_code', indicator)
      .order('period', { ascending: true });

    if (startYear) {
      query = query.gte('period', startYear);
    }

    const { data, error } = await query;

    if (error) {
      console.warn('Supabase query warning in /api/compare:', error.message);
      return NextResponse.json({
        countries,
        indicator,
        observations: [],
      });
    }

    return NextResponse.json({
      countries,
      indicator,
      observations: data || [],
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Internal Server Error';
    console.warn('Catch warning in /api/compare:', msg);
    return NextResponse.json({
      countries: [],
      indicator: '',
      observations: [],
    });
  }
}
