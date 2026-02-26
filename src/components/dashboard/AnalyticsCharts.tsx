import React, { useState } from 'react';
import { useDashboard } from '@/context/DashboardContext';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from 'recharts';
import { formatCurrency, formatNumber } from '@/data/mockData';
import { PieChart as PieIcon, Users, Layers } from 'lucide-react';

const PlacementTooltip: React.FC<any> = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const data = payload[0].payload;
  return (
    <div className="rounded-lg border border-white/10 bg-[#0A1929]/95 backdrop-blur-xl px-4 py-3 shadow-xl">
      <p className="text-xs font-semibold text-white mb-1">{data.name}</p>
      <div className="space-y-1">
        <p className="text-[11px] text-slate-400">Spend: <span className="text-white font-medium">{formatCurrency(data.spend)}</span></p>
        <p className="text-[11px] text-slate-400">Impressions: <span className="text-white font-medium">{formatNumber(data.impressions)}</span></p>
        <p className="text-[11px] text-slate-400">Clicks: <span className="text-white font-medium">{formatNumber(data.clicks)}</span></p>
        <p className="text-[11px] text-slate-400">Conversions: <span className="text-white font-medium">{formatNumber(data.conversions)}</span></p>
      </div>
    </div>
  );
};

const DemoTooltip: React.FC<any> = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-white/10 bg-[#0A1929]/95 backdrop-blur-xl px-4 py-3 shadow-xl">
      <p className="text-xs font-semibold text-white mb-1">Age {label}</p>
      {payload.map((entry: any) => (
        <div key={entry.dataKey} className="flex items-center gap-2 py-0.5">
          <div className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} />
          <span className="text-[11px] text-slate-400">{entry.dataKey}:</span>
          <span className="text-[11px] font-medium text-white">{entry.value}%</span>
        </div>
      ))}
    </div>
  );
};

const PlacementChart: React.FC = () => {
  const { placements } = useDashboard();
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const totalSpend = placements.reduce((s, p) => s + p.spend, 0);

  return (
    <div className="rounded-xl border border-white/5 bg-white/[0.02] backdrop-blur-xl p-5">
      <h3 className="text-sm font-semibold text-white flex items-center gap-2 mb-1">
        <Layers className="h-4 w-4 text-[#00D9FF]" />
        Placement Breakdown
      </h3>
      <p className="text-xs text-slate-500 mb-4">Spend distribution by placement</p>

      <div className="flex items-center gap-4">
        <div className="h-[220px] w-[220px] shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={placements}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={95}
                paddingAngle={2}
                dataKey="spend"
                onMouseEnter={(_, index) => setActiveIndex(index)}
                onMouseLeave={() => setActiveIndex(null)}
              >
                {placements.map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={entry.color}
                    opacity={activeIndex === null || activeIndex === index ? 1 : 0.3}
                    stroke="transparent"
                  />
                ))}
              </Pie>
              <Tooltip content={<PlacementTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="flex-1 space-y-2">
          {placements.map((p, i) => {
            const pct = totalSpend > 0 ? ((p.spend / totalSpend) * 100).toFixed(1) : '0';
            return (
              <div
                key={p.name}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all cursor-pointer ${
                  activeIndex === i ? 'bg-white/5' : 'hover:bg-white/[0.03]'
                }`}
                onMouseEnter={() => setActiveIndex(i)}
                onMouseLeave={() => setActiveIndex(null)}
              >
                <div className="h-3 w-3 rounded-sm shrink-0" style={{ backgroundColor: p.color }} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-white truncate">{p.name}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-semibold text-white">{formatCurrency(p.spend)}</p>
                  <p className="text-[10px] text-slate-500">{pct}%</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const DemographicsChart: React.FC = () => {
  const { demographics } = useDashboard();

  return (
    <div className="rounded-xl border border-white/5 bg-white/[0.02] backdrop-blur-xl p-5">
      <h3 className="text-sm font-semibold text-white flex items-center gap-2 mb-1">
        <Users className="h-4 w-4 text-violet-400" />
        Audience Demographics
      </h3>
      <p className="text-xs text-slate-500 mb-4">Conversion rate by age group and gender</p>

      <div className="h-[260px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={demographics} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
            <XAxis
              dataKey="ageGroup"
              tick={{ fill: '#64748b', fontSize: 10 }}
              axisLine={{ stroke: 'rgba(255,255,255,0.05)' }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: '#64748b', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `${v}%`}
            />
            <Tooltip content={<DemoTooltip />} />
            <Legend
              wrapperStyle={{ fontSize: '11px' }}
              formatter={(value) => <span className="text-slate-400 text-[11px]">{value}</span>}
            />
            <Bar dataKey="male" fill="#3B82F6" radius={[3, 3, 0, 0]} name="Male" />
            <Bar dataKey="female" fill="#EC4899" radius={[3, 3, 0, 0]} name="Female" />
            <Bar dataKey="other" fill="#8B5CF6" radius={[3, 3, 0, 0]} name="Other" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

const AnalyticsCharts: React.FC = () => {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <PlacementChart />
      <DemographicsChart />
    </div>
  );
};

export default AnalyticsCharts;
