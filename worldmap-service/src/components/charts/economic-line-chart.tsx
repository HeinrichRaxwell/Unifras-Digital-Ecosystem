'use client';

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { AlertCircle } from 'lucide-react';

interface LineChartDataPoint {
  period: number;
  value: number | null;
  status?: string;
}

interface EconomicLineChartProps {
  data: LineChartDataPoint[];
  color?: string;
  unit?: string;
}

export function EconomicLineChart({ data, color = '#22d3ee', unit }: EconomicLineChartProps) {
  const validData = data.filter((d) => d.value !== null && d.value !== undefined);

  if (validData.length === 0) {
    return (
      <div className="flex h-48 w-full flex-col items-center justify-center rounded-lg border border-slate-800/80 bg-slate-950/40 p-4 text-xs text-slate-500">
        <AlertCircle className="h-6 w-6 text-slate-600 mb-2" />
        <span>No historical observations available for this indicator.</span>
      </div>
    );
  }

  return (
    <div className="h-52 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={validData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
          <XAxis
            dataKey="period"
            stroke="#64748b"
            fontSize={10}
            tickLine={false}
            axisLine={{ stroke: '#334155' }}
          />
          <YAxis
            stroke="#64748b"
            fontSize={10}
            tickLine={false}
            axisLine={{ stroke: '#334155' }}
            tickFormatter={(v) => (Math.abs(v) >= 1e9 ? `${(v / 1e9).toFixed(1)}B` : v.toLocaleString())}
          />
          <Tooltip
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                const item = payload[0].payload;
                return (
                  <div className="rounded-lg border border-slate-800 bg-slate-950 p-2.5 shadow-xl text-xs font-mono">
                    <div className="text-slate-400">Period: <strong className="text-slate-200">{item.period}</strong></div>
                    <div className="font-bold text-cyan-400 mt-0.5">
                      {item.value?.toLocaleString()} {unit || ''}
                    </div>
                    {item.status && <div className="text-[10px] text-slate-500 uppercase mt-0.5">Status: {item.status}</div>}
                  </div>
                );
              }
              return null;
            }}
          />
          <Line
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2.5}
            dot={{ r: 3, fill: color, strokeWidth: 0 }}
            activeDot={{ r: 5, fill: color, stroke: '#0284c7' }}
            connectNulls={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
