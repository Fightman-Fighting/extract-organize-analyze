import React from 'react';
import { useDashboard } from '@/context/DashboardContext';
import { campaigns as mockCampaigns, formatCurrency, formatNumber, formatPercent, statusColors, objectiveLabels } from '@/data/mockData';

import {
  X,
  ExternalLink,
  TrendingUp,
  TrendingDown,
  Target,
  DollarSign,
  Eye,
  MousePointerClick,
  Users,
  Calendar,
  Layers,
  BarChart3,
} from 'lucide-react';
const CampaignDetail: React.FC = () => {
  const { selectedCampaignId, setSelectedCampaignId, allCampaigns } = useDashboard();

  if (!selectedCampaignId) return null;

  const campaign = allCampaigns.find((c) => c.id === selectedCampaignId) || mockCampaigns.find((c) => c.id === selectedCampaignId);
  if (!campaign) return null;



  const sc = statusColors[campaign.status];

  // Conversion funnel data
  const funnel = [
    { label: 'Impressions', value: campaign.impressions, color: '#A78BFA', width: 100 },
    { label: 'Reach', value: campaign.reach, color: '#818CF8', width: (campaign.reach / campaign.impressions) * 100 },
    { label: 'Clicks', value: campaign.clicks, color: '#00D9FF', width: (campaign.clicks / campaign.impressions) * 100 },
    { label: 'Conversions', value: campaign.conversions, color: '#34D399', width: (campaign.conversions / campaign.impressions) * 100 },
  ];

  const metrics = [
    { label: 'Total Spend', value: formatCurrency(campaign.spend), icon: DollarSign, color: 'text-[#00D9FF]' },
    { label: 'Impressions', value: formatNumber(campaign.impressions), icon: Eye, color: 'text-violet-400' },
    { label: 'Reach', value: formatNumber(campaign.reach), icon: Users, color: 'text-indigo-400' },
    { label: 'Clicks', value: formatNumber(campaign.clicks), icon: MousePointerClick, color: 'text-emerald-400' },
    { label: 'CTR', value: formatPercent(campaign.ctr), icon: TrendingUp, color: 'text-pink-400' },
    { label: 'CPC', value: formatCurrency(campaign.cpc), icon: BarChart3, color: 'text-sky-400' },
    { label: 'CPM', value: formatCurrency(campaign.cpm), icon: Layers, color: 'text-amber-400' },
    { label: 'Conversions', value: formatNumber(campaign.conversions), icon: Target, color: 'text-lime-400' },
    { label: 'Conv. Rate', value: formatPercent(campaign.conversionRate), icon: TrendingUp, color: 'text-teal-400' },
    { label: 'ROAS', value: campaign.roas > 0 ? `${campaign.roas}x` : '-', icon: DollarSign, color: 'text-emerald-400' },
    { label: 'Frequency', value: campaign.frequency.toFixed(2), icon: Users, color: 'text-orange-400' },
    { label: 'Budget', value: campaign.budgetType === 'daily' ? `${formatCurrency(campaign.budget)}/day` : formatCurrency(campaign.budget), icon: DollarSign, color: 'text-blue-400' },
  ];

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-end">
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={() => setSelectedCampaignId(null)}
      />

      {/* Panel */}
      <div className="relative z-10 h-full w-full max-w-2xl overflow-y-auto border-l border-white/5 bg-[#0A1929] shadow-2xl animate-slide-in">
        {/* Header */}
        <div className="sticky top-0 z-10 border-b border-white/5 bg-[#0A1929]/95 backdrop-blur-xl px-6 py-4">
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-medium ${sc.bg} ${sc.text}`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${sc.dot}`} />
                  {campaign.status.charAt(0).toUpperCase() + campaign.status.slice(1)}
                </span>
                <span className="rounded bg-white/5 px-2 py-0.5 text-[10px] text-slate-400">
                  {objectiveLabels[campaign.objective]}
                </span>
              </div>
              <h2 className="text-lg font-bold text-white truncate">{campaign.name}</h2>
              <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                <Calendar className="h-3 w-3" />
                {campaign.startDate} — {campaign.endDate}
                <span className="text-slate-600">·</span>
                <span>{campaign.id}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 ml-4">
              <button className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-300 hover:text-white hover:bg-white/10 transition-all">
                <ExternalLink className="h-3.5 w-3.5" />
                Open in Meta
              </button>
              <button
                onClick={() => setSelectedCampaignId(null)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 transition-all"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Key Metrics Grid */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
              Performance Metrics
            </h3>
            <div className="grid grid-cols-3 gap-3">
              {metrics.map((m) => {
                const Icon = m.icon;
                return (
                  <div key={m.label} className="rounded-lg border border-white/5 bg-white/[0.02] p-3">
                    <div className="flex items-center gap-1.5 mb-1">
                      <Icon className={`h-3.5 w-3.5 ${m.color}`} />
                      <p className="text-[10px] text-slate-500 uppercase tracking-wider">{m.label}</p>
                    </div>
                    <p className="text-lg font-bold text-white">{m.value}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Conversion Funnel */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
              Conversion Funnel
            </h3>
            <div className="space-y-3">
              {funnel.map((step, i) => (
                <div key={step.label} className="flex items-center gap-4">
                  <div className="w-24 text-right">
                    <p className="text-xs font-medium text-white">{step.label}</p>
                    <p className="text-[10px] text-slate-500">{formatNumber(step.value)}</p>
                  </div>
                  <div className="flex-1">
                    <div className="h-8 rounded-lg bg-white/[0.03] overflow-hidden relative">
                      <div
                        className="h-full rounded-lg transition-all duration-700 flex items-center justify-end pr-3"
                        style={{
                          width: `${Math.max(step.width, 3)}%`,
                          backgroundColor: step.color,
                          opacity: 0.8,
                        }}
                      >
                        {step.width > 10 && (
                          <span className="text-[10px] font-bold text-white">
                            {step.width === 100 ? '100%' : `${step.width.toFixed(2)}%`}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  {i < funnel.length - 1 && (
                    <div className="w-16 text-center">
                      <div className="flex items-center gap-0.5 justify-center">
                        <TrendingDown className="h-3 w-3 text-slate-500" />
                        <span className="text-[10px] text-slate-500">
                          {((1 - funnel[i + 1].value / step.value) * 100).toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  )}
                  {i === funnel.length - 1 && <div className="w-16" />}
                </div>
              ))}
            </div>
          </div>

          {/* Ad Sets */}
          {campaign.adSets.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
                Ad Sets ({campaign.adSets.length})
              </h3>
              <div className="space-y-2">
                {campaign.adSets.map((adSet) => {
                  const asSc = statusColors[adSet.status];
                  return (
                    <div key={adSet.id} className="rounded-lg border border-white/5 bg-white/[0.02] p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <p className="text-sm font-medium text-white">{adSet.name}</p>
                          <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium mt-1 ${asSc.bg} ${asSc.text}`}>
                            <span className={`h-1 w-1 rounded-full ${asSc.dot}`} />
                            {adSet.status}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-4 gap-3 mb-3">
                        <div>
                          <p className="text-[10px] text-slate-500">Spend</p>
                          <p className="text-sm font-semibold text-white">{formatCurrency(adSet.spend)}</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-slate-500">Clicks</p>
                          <p className="text-sm font-semibold text-white">{formatNumber(adSet.clicks)}</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-slate-500">CTR</p>
                          <p className="text-sm font-semibold text-white">{formatPercent(adSet.ctr)}</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-slate-500">Conversions</p>
                          <p className="text-sm font-semibold text-white">{adSet.conversions}</p>
                        </div>
                      </div>

                      {/* Targeting info */}
                      <div className="border-t border-white/5 pt-3">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-600 mb-2">Targeting</p>
                        <div className="flex flex-wrap gap-1.5">
                          <span className="rounded bg-blue-500/10 px-2 py-0.5 text-[10px] text-blue-400">
                            Ages {adSet.targeting.ageMin}-{adSet.targeting.ageMax}
                          </span>
                          <span className="rounded bg-violet-500/10 px-2 py-0.5 text-[10px] text-violet-400">
                            {adSet.targeting.genders.join(', ')}
                          </span>
                          {adSet.targeting.locations.map((loc) => (
                            <span key={loc} className="rounded bg-emerald-500/10 px-2 py-0.5 text-[10px] text-emerald-400">
                              {loc}
                            </span>
                          ))}
                          {adSet.targeting.interests.map((int) => (
                            <span key={int} className="rounded bg-amber-500/10 px-2 py-0.5 text-[10px] text-amber-400">
                              {int}
                            </span>
                          ))}
                        </div>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          <p className="text-[10px] text-slate-600 mr-1">Placements:</p>
                          {adSet.placement.map((p) => (
                            <span key={p} className="rounded bg-white/5 px-2 py-0.5 text-[10px] text-slate-400">
                              {p}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CampaignDetail;
