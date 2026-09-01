'use client';

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
} from 'recharts';
import { AlertCircle } from 'lucide-react';

interface DataPoint {
  period: number;
  actual?: number | null;
  forecast?: number | null;
  status?: string;
}

interface ActualForecastChartProps {
  data: DataPoint[];
  unit?: string;
  forecastStartYear?: number;
}

export function ActualForecastChart({ data, unit, forecastStartYear = 2024 }: ActualForecastChartProps) {
  const validData = data.filter((d) => d.actual !== null || d.forecast !== null);

  if (validData.length === 0) {
    return (
      <div className="flex h-48 w-full flex-col items-center justify-center rounded-lg border border-slate-800/80 bg-slate-950/40 p-4 text-xs text-slate-500">
        <AlertCircle className="h-6 w-6 text-slate-600 mb-2" />
        <span>No actual or IMF forecast observations available.</span>
      </div>
    );
  }

  return (
    <div className="h-56 w-full space-y-2">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={validData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
          <XAxis dataKey="period" stroke="#64748b" fontSize={10} tickLine={false} axisLine={{ stroke: '#334155' }} />
          <YAxis stroke="#64748b" fontSize={10} tickLine={false} axisLine={{ stroke: '#334155' }} />
          {forecastStartYear && (
            <ReferenceLine x={forecastStartYear} stroke="#c084fc" strokeDasharray="3 3" label={{ value: 'Forecast →', fill: '#c084fc', fontSize: 10 }} />
          )}
          <Tooltip
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                const item = payload[0].payload;
                return (
                  <div className="rounded-lg border border-slate-800 bg-slate-950 p-2.5 shadow-xl text-xs font-mono">
                    <div className="text-slate-400">Year: <strong className="text-slate-200">{item.period}</strong></div>
                    {item.actual !== undefined && item.actual !== null && (
                      <div className="font-bold text-cyan-400 mt-0.5">Actual: {item.actual.toFixed(2)} {unit || ''}</div>
                    )}
                    {item.forecast !== undefined && item.forecast !== null && (
                      <div className="font-bold text-purple-400 mt-0.5">IMF Forecast: {item.forecast.toFixed(2)} {unit || ''}</div>
                    )}
                  </div>
                );
              }
              return null;
            }}
          />
          {/* Solid line for Actual observations */}
          <Line
            type="monotone"
            dataKey="actual"
            stroke="#22d3ee"
            strokeWidth={2.5}
            dot={{ r: 3, fill: '#22d3ee' }}
            connectNulls={false}
            name="Actual Data"
          />
          {/* Dotted purple line for IMF Forecast observations */}
          <Line
            type="monotone"
            dataKey="forecast"
            stroke="#c084fc"
            strokeWidth={2.5}
            strokeDasharray="4 4"
            dot={{ r: 3, fill: '#c084fc' }}
            connectNulls={false}
            name="IMF Forecast"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
