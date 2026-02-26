import React from 'react';
import { useDashboard } from '@/context/DashboardContext';
import { formatCurrency, formatNumber, objectiveLabels } from '@/data/mockData';
import {
  Target,
  MousePointerClick,
  Eye,
  MessageSquare,
  Users,
  Smartphone,
  PieChart,
} from 'lucide-react';

const objectiveIcons: Record<string, React.FC<{ className?: string }>> = {
  conversions: Target,
  traffic: MousePointerClick,
  awareness: Eye,
  engagement: MessageSquare,
  leads: Users,
  app_installs: Smartphone,
};

const objectiveColors: Record<string, { bg: string; text: string; bar: string }> = {
  conversions: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', bar: 'bg-emerald-500' },
  traffic: { bg: 'bg-blue-500/10', text: 'text-blue-400', bar: 'bg-blue-500' },
  awareness: { bg: 'bg-violet-500/10', text: 'text-violet-400', bar: 'bg-violet-500' },
  engagement: { bg: 'bg-pink-500/10', text: 'text-pink-400', bar: 'bg-pink-500' },
  leads: { bg: 'bg-amber-500/10', text: 'text-amber-400', bar: 'bg-amber-500' },
  app_installs: { bg: 'bg-cyan-500/10', text: 'text-cyan-400', bar: 'bg-cyan-500' },
};

const ObjectiveBreakdown: React.FC = () => {
  const { allCampaigns, setObjectiveFilter } = useDashboard();

  // Group campaigns by objective
  const objectiveGroups = allCampaigns.reduce((acc, c) => {
    if (!acc[c.objective]) {
      acc[c.objective] = { campaigns: 0, spend: 0, conversions: 0, impressions: 0, avgRoas: 0, roasCount: 0 };
    }
    acc[c.objective].campaigns++;
    acc[c.objective].spend += c.spend;
    acc[c.objective].conversions += c.conversions;
    acc[c.objective].impressions += c.impressions;
    if (c.roas > 0) {
      acc[c.objective].avgRoas += c.roas;
      acc[c.objective].roasCount++;
    }
    return acc;
  }, {} as Record<string, { campaigns: number; spend: number; conversions: number; impressions: number; avgRoas: number; roasCount: number }>);

  const totalSpend = Object.values(objectiveGroups).reduce((s, g) => s + g.spend, 0);

  const objectives = Object.entries(objectiveGroups)
    .sort(([, a], [, b]) => b.spend - a.spend)
    .map(([key, data]) => ({
      key,
      label: objectiveLabels[key],
      ...data,
      avgRoas: data.roasCount > 0 ? +(data.avgRoas / data.roasCount).toFixed(2) : 0,
      spendPct: +((data.spend / totalSpend) * 100).toFixed(1),
    }));

  return (
    <div className="rounded-xl border border-white/5 bg-white/[0.02] backdrop-blur-xl p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <PieChart className="h-4 w-4 text-amber-400" />
            Objective Breakdown
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">Performance by campaign objective</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {objectives.map((obj) => {
          const Icon = objectiveIcons[obj.key] || Target;
          const colors = objectiveColors[obj.key] || objectiveColors.conversions;

          return (
            <button
              key={obj.key}
              onClick={() => setObjectiveFilter(obj.key)}
              className="group rounded-lg border border-white/5 bg-white/[0.01] p-4 text-left transition-all hover:border-white/10 hover:bg-white/[0.03]"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${colors.bg}`}>
                  <Icon className={`h-5 w-5 ${colors.text}`} />

                </div>
                <div>
                  <p className="text-xs font-medium text-white">{obj.label}</p>
                  <p className="text-[10px] text-slate-500">{obj.campaigns} campaign{obj.campaigns !== 1 ? 's' : ''}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 mb-3">
                <div>
                  <p className="text-[10px] text-slate-500">Spend</p>
                  <p className="text-sm font-semibold text-white">{formatCurrency(obj.spend)}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-500">Conversions</p>
                  <p className="text-sm font-semibold text-white">{formatNumber(obj.conversions)}</p>
                </div>
              </div>

              {/* Spend bar */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] text-slate-600">Budget share</span>
                  <span className={`text-[10px] font-medium ${colors.text}`}>{obj.spendPct}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-white/5">
                  <div className={`h-full rounded-full ${colors.bar} transition-all`} style={{ width: `${obj.spendPct}%` }} />
                </div>
              </div>

              {obj.avgRoas > 0 && (
                <div className="mt-2 pt-2 border-t border-white/5 flex items-center justify-between">
                  <span className="text-[10px] text-slate-500">Avg ROAS</span>
                  <span className={`text-xs font-bold ${
                    obj.avgRoas >= 5 ? 'text-emerald-400' : obj.avgRoas >= 3 ? 'text-[#00D9FF]' : 'text-amber-400'
                  }`}>{obj.avgRoas}x</span>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default ObjectiveBreakdown;
