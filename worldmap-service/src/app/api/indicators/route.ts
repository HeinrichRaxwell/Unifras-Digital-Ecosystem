import { NextResponse } from 'next/server';
import { INITIAL_INDICATORS } from '@/lib/indicators/catalog';

export async function GET() {
  return NextResponse.json({ indicators: INITIAL_INDICATORS });
}
