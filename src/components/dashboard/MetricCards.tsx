import React, { useEffect, useState, useRef } from 'react';
import { useDashboard } from '@/context/DashboardContext';
import { formatCurrency, formatNumber, formatPercent } from '@/data/mockData';
import {
  DollarSign,
  Eye,
  MousePointerClick,
  Target,
  TrendingUp,
  TrendingDown,
  Users,
  BarChart3,
  Zap,
} from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string;
  change: number;
  icon: React.ReactNode;
  gradient: string;
  borderColor: string;
  sparkData?: number[];
}

const useAnimatedCounter = (target: number, duration = 1500): number => {
  const [count, setCount] = useState(0);
  const startTime = useRef<number | null>(null);
  const rafRef = useRef<number>();

  useEffect(() => {
    startTime.current = null;
    const animate = (timestamp: number) => {
      if (!startTime.current) startTime.current = timestamp;
      const progress = Math.min((timestamp - startTime.current) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(target * eased);
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate);
      }
    };
    rafRef.current = requestAnimationFrame(animate);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [target, duration]);

  return count;
};

const MiniSparkline: React.FC<{ data: number[]; color: string }> = ({ data, color }) => {
  if (!data.length) return null;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const width = 80;
  const height = 28;
  const points = data.map((v, i) => ({
    x: (i / (data.length - 1)) * width,
    y: height - ((v - min) / range) * height,
  }));
  const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaD = `${pathD} L ${width} ${height} L 0 ${height} Z`;

  return (
    <svg width={width} height={height} className="opacity-60">
      <defs>
        <linearGradient id={`spark-${color}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaD} fill={`url(#spark-${color})`} />
      <path d={pathD} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
};

const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  change,
  icon,
  gradient,
  borderColor,
  sparkData,
}) => {
  const isPositive = change >= 0;

  return (
    <div
      className={`group relative overflow-hidden rounded-xl border ${borderColor} bg-white/[0.03] backdrop-blur-xl p-5 transition-all duration-300 hover:bg-white/[0.06] hover:border-opacity-50 hover:shadow-lg hover:shadow-[#00D9FF]/5`}
    >
      {/* Gradient glow */}
      <div className={`absolute -right-8 -top-8 h-24 w-24 rounded-full ${gradient} opacity-10 blur-2xl transition-opacity group-hover:opacity-20`} />

      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{title}</p>
          <p className="mt-2 text-2xl font-bold text-white">{value}</p>
          <div className="mt-2 flex items-center gap-1.5">
            {isPositive ? (
              <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <TrendingDown className="h-3.5 w-3.5 text-red-400" />
            )}
            <span className={`text-xs font-semibold ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
              {isPositive ? '+' : ''}{change}%
            </span>
            <span className="text-xs text-slate-500">vs last period</span>
          </div>
        </div>

        <div className="flex flex-col items-end gap-2">
          <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${gradient} bg-opacity-20`}>
            {icon}
          </div>
          {sparkData && (
            <MiniSparkline
              data={sparkData}
              color={isPositive ? '#34D399' : '#F87171'}
            />
          )}
        </div>
      </div>
    </div>
  );
};

const MetricCards: React.FC = () => {
  const {
    totalSpend,
    totalImpressions,
    totalClicks,
    totalConversions,
    avgCtr,
    avgCpc,
    avgRoas,
    totalReach,
    dailyMetrics,
  } = useDashboard();

  const animatedSpend = useAnimatedCounter(totalSpend);
  const animatedImpressions = useAnimatedCounter(totalImpressions);
  const animatedClicks = useAnimatedCounter(totalClicks);
  const animatedConversions = useAnimatedCounter(totalConversions);

  const spendSpark = dailyMetrics.map((m) => m.spend);
  const impressionSpark = dailyMetrics.map((m) => m.impressions);
  const clickSpark = dailyMetrics.map((m) => m.clicks);
  const conversionSpark = dailyMetrics.map((m) => m.conversions);

  const metrics: MetricCardProps[] = [
    {
      title: 'Total Spend',
      value: formatCurrency(animatedSpend),
      change: 12.5,
      icon: <DollarSign className="h-5 w-5 text-[#00D9FF]" />,
      gradient: 'bg-gradient-to-br from-[#00D9FF] to-[#0668E1]',
      borderColor: 'border-[#00D9FF]/10',
      sparkData: spendSpark,
    },
    {
      title: 'Impressions',
      value: formatNumber(animatedImpressions),
      change: 8.3,
      icon: <Eye className="h-5 w-5 text-violet-400" />,
      gradient: 'bg-gradient-to-br from-violet-500 to-purple-600',
      borderColor: 'border-violet-500/10',
      sparkData: impressionSpark,
    },
    {
      title: 'Total Clicks',
      value: formatNumber(animatedClicks),
      change: 15.2,
      icon: <MousePointerClick className="h-5 w-5 text-emerald-400" />,
      gradient: 'bg-gradient-to-br from-emerald-500 to-teal-600',
      borderColor: 'border-emerald-500/10',
      sparkData: clickSpark,
    },
    {
      title: 'Conversions',
      value: formatNumber(animatedConversions),
      change: 22.1,
      icon: <Target className="h-5 w-5 text-amber-400" />,
      gradient: 'bg-gradient-to-br from-amber-500 to-orange-600',
      borderColor: 'border-amber-500/10',
      sparkData: conversionSpark,
    },
    {
      title: 'Avg. CTR',
      value: formatPercent(avgCtr),
      change: 5.7,
      icon: <Zap className="h-5 w-5 text-pink-400" />,
      gradient: 'bg-gradient-to-br from-pink-500 to-rose-600',
      borderColor: 'border-pink-500/10',
    },
    {
      title: 'Avg. CPC',
      value: formatCurrency(avgCpc),
      change: -3.2,
      icon: <BarChart3 className="h-5 w-5 text-sky-400" />,
      gradient: 'bg-gradient-to-br from-sky-500 to-blue-600',
      borderColor: 'border-sky-500/10',
    },
    {
      title: 'Avg. ROAS',
      value: `${avgRoas}x`,
      change: 18.4,
      icon: <TrendingUp className="h-5 w-5 text-lime-400" />,
      gradient: 'bg-gradient-to-br from-lime-500 to-green-600',
      borderColor: 'border-lime-500/10',
    },
    {
      title: 'Total Reach',
      value: formatNumber(totalReach),
      change: 6.9,
      icon: <Users className="h-5 w-5 text-indigo-400" />,
      gradient: 'bg-gradient-to-br from-indigo-500 to-blue-600',
      borderColor: 'border-indigo-500/10',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {metrics.map((m) => (
        <MetricCard key={m.title} {...m} />
      ))}
    </div>
  );
};

export default MetricCards;
