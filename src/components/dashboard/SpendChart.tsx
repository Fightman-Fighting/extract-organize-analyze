import React, { useState } from 'react';
import { useDashboard } from '@/context/DashboardContext';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { formatCurrency, formatNumber } from '@/data/mockData';
import { TrendingUp } from 'lucide-react';

type MetricKey = 'spend' | 'revenue' | 'impressions' | 'clicks' | 'conversions';

interface MetricOption {
  key: MetricKey;
  label: string;
  color: string;
  format: (v: number) => string;
}

const metricOptions: MetricOption[] = [
  { key: 'spend', label: 'Spend', color: '#00D9FF', format: (v) => formatCurrency(v) },
  { key: 'revenue', label: 'Revenue', color: '#34D399', format: (v) => formatCurrency(v) },
  { key: 'impressions', label: 'Impressions', color: '#A78BFA', format: (v) => formatNumber(v) },
  { key: 'clicks', label: 'Clicks', color: '#F59E0B', format: (v) => formatNumber(v) },
  { key: 'conversions', label: 'Conversions', color: '#F472B6', format: (v) => formatNumber(v) },
];

const CustomTooltip: React.FC<any> = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-white/10 bg-[#0A1929]/95 backdrop-blur-xl px-4 py-3 shadow-xl">
      <p className="text-xs font-medium text-slate-400 mb-2">{label}</p>
      {payload.map((entry: any) => {
        const metric = metricOptions.find((m) => m.key === entry.dataKey);
        return (
          <div key={entry.dataKey} className="flex items-center gap-2 py-0.5">
            <div className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} />
            <span className="text-xs text-slate-400">{metric?.label}:</span>
            <span className="text-xs font-semibold text-white">
              {metric?.format(entry.value) ?? entry.value}
            </span>
          </div>
        );
      })}
    </div>
  );
};

const SpendChart: React.FC = () => {
  const { dailyMetrics } = useDashboard();
  const [activeMetrics, setActiveMetrics] = useState<Set<MetricKey>>(new Set(['spend', 'revenue']));

  const toggleMetric = (key: MetricKey) => {
    setActiveMetrics((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        if (next.size > 1) next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const chartData = dailyMetrics.map((m) => ({
    ...m,
    date: new Date(m.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
  }));

  // Calculate totals for the selected period
  const totalSpend = dailyMetrics.reduce((s, m) => s + m.spend, 0);
  const totalRevenue = dailyMetrics.reduce((s, m) => s + m.revenue, 0);
  const periodRoas = totalSpend > 0 ? (totalRevenue / totalSpend).toFixed(2) : '0';

  return (
    <div className="rounded-xl border border-white/5 bg-white/[0.02] backdrop-blur-xl p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-[#00D9FF]" />
            Performance Trends
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">Last 30 days · Daily breakdown</p>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <div>
            <p className="text-slate-500">Period Spend</p>
            <p className="text-lg font-bold text-white">{formatCurrency(totalSpend)}</p>
          </div>
          <div className="h-8 w-px bg-white/10" />
          <div>
            <p className="text-slate-500">Period Revenue</p>
            <p className="text-lg font-bold text-emerald-400">{formatCurrency(totalRevenue)}</p>
          </div>
          <div className="h-8 w-px bg-white/10" />
          <div>
            <p className="text-slate-500">Period ROAS</p>
            <p className="text-lg font-bold text-[#00D9FF]">{periodRoas}x</p>
          </div>
        </div>
      </div>

      {/* Metric toggles */}
      <div className="mb-4 flex flex-wrap gap-2">
        {metricOptions.map((m) => (
          <button
            key={m.key}
            onClick={() => toggleMetric(m.key)}
            className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium transition-all ${
              activeMetrics.has(m.key)
                ? 'bg-white/10 text-white border border-white/20'
                : 'text-slate-500 border border-transparent hover:text-slate-300'
            }`}
          >
            <div
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: m.color, opacity: activeMetrics.has(m.key) ? 1 : 0.3 }}
            />
            {m.label}
          </button>
        ))}
      </div>

      {/* Chart */}
      <div className="h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
            <defs>
              {metricOptions.map((m) => (
                <linearGradient key={m.key} id={`gradient-${m.key}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={m.color} stopOpacity={0.2} />
                  <stop offset="100%" stopColor={m.color} stopOpacity={0} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
            <XAxis
              dataKey="date"
              tick={{ fill: '#64748b', fontSize: 10 }}
              axisLine={{ stroke: 'rgba(255,255,255,0.05)' }}
              tickLine={false}
              interval="preserveStartEnd"
            />
            <YAxis
              tick={{ fill: '#64748b', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => {
                if (v >= 1000000) return `${(v / 1000000).toFixed(1)}M`;
                if (v >= 1000) return `${(v / 1000).toFixed(0)}K`;
                return v;
              }}
            />
            <Tooltip content={<CustomTooltip />} />
            {metricOptions
              .filter((m) => activeMetrics.has(m.key))
              .map((m) => (
                <Area
                  key={m.key}
                  type="monotone"
                  dataKey={m.key}
                  stroke={m.color}
                  strokeWidth={2}
                  fill={`url(#gradient-${m.key})`}
                  dot={false}
                  activeDot={{ r: 4, fill: m.color, stroke: '#0A1929', strokeWidth: 2 }}
                />
              ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default SpendChart;
