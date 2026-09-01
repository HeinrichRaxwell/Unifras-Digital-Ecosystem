import { NextResponse } from 'next/server';
import { runSourceHealthAudit } from '@/lib/intelligence/source-health';

export async function GET() {
  const audit = await runSourceHealthAudit();
  return NextResponse.json({
    data: audit,
    summary: {
      total: audit.length,
      healthy: audit.filter((s) => s.is_healthy).length,
      avgLatencyMs: Math.round(audit.reduce((acc, s) => acc + s.latency_ms, 0) / (audit.length || 1)),
    },
    updatedAt: new Date().toISOString(),
  });
}
