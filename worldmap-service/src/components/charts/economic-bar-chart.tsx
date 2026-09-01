'use client';

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
  ReferenceLine,
} from 'recharts';
import { AlertCircle } from 'lucide-react';

interface BarChartDataPoint {
  period: number | string;
  value: number | null;
}

interface EconomicBarChartProps {
  data: BarChartDataPoint[];
  unit?: string;
}

export function EconomicBarChart({ data, unit }: EconomicBarChartProps) {
  const validData = data.filter((d) => d.value !== null && d.value !== undefined);

  if (validData.length === 0) {
    return (
      <div className="flex h-48 w-full flex-col items-center justify-center rounded-lg border border-slate-800/80 bg-slate-950/40 p-4 text-xs text-slate-500">
        <AlertCircle className="h-6 w-6 text-slate-600 mb-2" />
        <span>No observation data available for this chart.</span>
      </div>
    );
  }

  return (
    <div className="h-52 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={validData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
          <XAxis dataKey="period" stroke="#64748b" fontSize={10} tickLine={false} axisLine={{ stroke: '#334155' }} />
          <YAxis stroke="#64748b" fontSize={10} tickLine={false} axisLine={{ stroke: '#334155' }} />
          <ReferenceLine y={0} stroke="#475569" strokeDasharray="3 3" />
          <Tooltip
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                const item = payload[0].payload;
                const val = item.value as number;
                return (
                  <div className="rounded-lg border border-slate-800 bg-slate-950 p-2.5 shadow-xl text-xs font-mono">
                    <div className="text-slate-400">Period: <strong className="text-slate-200">{item.period}</strong></div>
                    <div className={`font-bold mt-0.5 ${val >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {val >= 0 ? `+${val.toFixed(2)}` : val.toFixed(2)} {unit || ''}
                    </div>
                  </div>
                );
              }
              return null;
            }}
          />
          <Bar dataKey="value" radius={[3, 3, 0, 0]}>
            {validData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={(entry.value ?? 0) >= 0 ? '#10b981' : '#f43f5e'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
