import { NextResponse } from 'next/server';
import { supabaseClient } from '@/lib/supabase/client';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const region = searchParams.get('region');

    let query = supabaseClient.from('countries').select('*').order('name', { ascending: true });

    if (region) {
      query = query.eq('region', region);
    }

    const { data, error } = await query;

    if (error) {
      console.warn('Supabase query warning in /api/countries:', error.message);
      return NextResponse.json({ countries: [] });
    }

    return NextResponse.json({ countries: data || [] });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Internal Server Error';
    console.warn('Catch warning in /api/countries:', msg);
    return NextResponse.json({ countries: [] });
  }
}
