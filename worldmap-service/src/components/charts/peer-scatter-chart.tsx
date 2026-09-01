'use client';

import {
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  ZAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from 'recharts';
import { AlertCircle } from 'lucide-react';

interface ScatterPoint {
  iso3: string;
  name: string;
  gdpPerCapita: number;
  gdpGrowth: number;
  isCurrentCountry?: boolean;
}

interface PeerScatterChartProps {
  data: ScatterPoint[];
  currentIso3: string;
}

export function PeerScatterChart({ data, currentIso3 }: PeerScatterChartProps) {
  const validData = data.filter((d) => d.gdpPerCapita && d.gdpGrowth);

  if (validData.length === 0) {
    return (
      <div className="flex h-48 w-full flex-col items-center justify-center rounded-lg border border-slate-800/80 bg-slate-950/40 p-4 text-xs text-slate-500">
        <AlertCircle className="h-6 w-6 text-slate-600 mb-2" />
        <span>Insufficient peer observations for scatter analysis.</span>
      </div>
    );
  }

  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 10, right: 20, left: -10, bottom: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          <XAxis
            type="number"
            dataKey="gdpPerCapita"
            name="GDP per Capita"
            unit=" USD"
            stroke="#64748b"
            fontSize={10}
            tickFormatter={(v) => `$${(v / 1e3).toFixed(0)}k`}
          />
          <YAxis
            type="number"
            dataKey="gdpGrowth"
            name="GDP Growth"
            unit="%"
            stroke="#64748b"
            fontSize={10}
          />
          <ZAxis type="number" range={[60, 200]} />
          <Tooltip
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                const item = payload[0].payload as ScatterPoint;
                return (
                  <div className="rounded-lg border border-slate-800 bg-slate-950 p-2.5 shadow-xl text-xs font-mono">
                    <div className="font-bold text-slate-100 flex items-center gap-1.5">
                      <span>{item.name}</span>
                      <span className="text-cyan-400">({item.iso3})</span>
                    </div>
                    <div className="text-slate-300 mt-1">GDP/Capita: ${item.gdpPerCapita.toLocaleString()}</div>
                    <div className="text-emerald-400">GDP Growth: {item.gdpGrowth.toFixed(2)}%</div>
                  </div>
                );
              }
              return null;
            }}
          />
          <Scatter data={validData}>
            {validData.map((entry, idx) => {
              const isSelected = entry.iso3 === currentIso3;
              return (
                <Cell
                  key={`cell-${idx}`}
                  fill={isSelected ? '#22d3ee' : '#64748b'}
                  stroke={isSelected ? '#0284c7' : '#334155'}
                  strokeWidth={isSelected ? 2 : 1}
                />
              );
            })}
          </Scatter>
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}
