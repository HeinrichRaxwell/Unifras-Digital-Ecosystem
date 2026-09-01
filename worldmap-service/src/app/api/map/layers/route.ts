import { NextResponse } from 'next/server';
import { MAP_LAYER_REGISTRY } from '@/lib/map/layer-registry';

export async function GET() {
  return NextResponse.json({
    data: MAP_LAYER_REGISTRY,
    total: MAP_LAYER_REGISTRY.length,
    updatedAt: new Date().toISOString(),
  });
}
