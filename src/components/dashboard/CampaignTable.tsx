import React, { useState } from 'react';
import { useDashboard, type SortField } from '@/context/DashboardContext';
import { formatCurrency, formatNumber, formatPercent, statusColors, objectiveLabels } from '@/data/mockData';
import {
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ChevronRight,
  ChevronDown,
  ExternalLink,
  MoreHorizontal,
  Play,
  Pause,
  Copy,
  Trash2,
  BarChart3,
} from 'lucide-react';
import type { Campaign } from '@/data/mockData';

const CampaignTable: React.FC = () => {
  const { filteredCampaigns, sortField, sortDirection, setSorting, setSelectedCampaignId } = useDashboard();
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [actionMenuId, setActionMenuId] = useState<string | null>(null);

  const toggleRow = (id: string) => {
    setExpandedRows((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const columns: { key: SortField; label: string; align?: string }[] = [
    { key: 'name', label: 'Campaign' },
    { key: 'status', label: 'Status' },
    { key: 'spend', label: 'Spend', align: 'right' },
    { key: 'impressions', label: 'Impressions', align: 'right' },
    { key: 'clicks', label: 'Clicks', align: 'right' },
    { key: 'ctr', label: 'CTR', align: 'right' },
    { key: 'cpc', label: 'CPC', align: 'right' },
    { key: 'conversions', label: 'Conv.', align: 'right' },
    { key: 'roas', label: 'ROAS', align: 'right' },
  ];

  const SortIcon: React.FC<{ field: SortField }> = ({ field }) => {
    if (sortField !== field) return <ArrowUpDown className="h-3 w-3 text-slate-600" />;
    return sortDirection === 'asc' ? (
      <ArrowUp className="h-3 w-3 text-[#00D9FF]" />
    ) : (
      <ArrowDown className="h-3 w-3 text-[#00D9FF]" />
    );
  };

  const getRoasColor = (roas: number) => {
    if (roas >= 5) return 'text-emerald-400';
    if (roas >= 3) return 'text-[#00D9FF]';
    if (roas >= 1) return 'text-amber-400';
    return 'text-red-400';
  };

  const getProgressWidth = (campaign: Campaign) => {
    if (campaign.budgetType === 'lifetime') {
      return Math.min((campaign.spend / campaign.budget) * 100, 100);
    }
    return Math.min((campaign.spend / (campaign.budget * 30)) * 100, 100);
  };

  return (
    <div className="rounded-xl border border-white/5 bg-white/[0.02] backdrop-blur-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/5">
              <th className="w-8 px-4 py-3" />
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 cursor-pointer hover:text-slate-300 transition-colors ${
                    col.align === 'right' ? 'text-right' : 'text-left'
                  }`}
                  onClick={() => setSorting(col.key)}
                >
                  <div className={`flex items-center gap-1.5 ${col.align === 'right' ? 'justify-end' : ''}`}>
                    {col.label}
                    <SortIcon field={col.key} />
                  </div>
                </th>
              ))}
              <th className="w-10 px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {filteredCampaigns.map((campaign) => {
              const isExpanded = expandedRows.has(campaign.id);
              const sc = statusColors[campaign.status];
              const progress = getProgressWidth(campaign);

              return (
                <React.Fragment key={campaign.id}>
                  <tr
                    className={`border-b border-white/[0.03] transition-colors hover:bg-white/[0.03] cursor-pointer ${
                      isExpanded ? 'bg-white/[0.02]' : ''
                    }`}
                    onClick={() => setSelectedCampaignId(campaign.id)}
                  >
                    <td className="px-4 py-3">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleRow(campaign.id);
                        }}
                        className="flex h-6 w-6 items-center justify-center rounded text-slate-500 hover:text-white hover:bg-white/10 transition-all"
                      >
                        {isExpanded ? (
                          <ChevronDown className="h-4 w-4" />
                        ) : (
                          <ChevronRight className="h-4 w-4" />
                        )}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div>
                        <p className="text-sm font-medium text-white">{campaign.name}</p>
                        <div className="mt-1 flex items-center gap-2">
                          <span className="text-[10px] text-slate-500">
                            {objectiveLabels[campaign.objective]}
                          </span>
                          <span className="text-[10px] text-slate-600">·</span>
                          <span className="text-[10px] text-slate-500">
                            {campaign.budgetType === 'daily'
                              ? `${formatCurrency(campaign.budget)}/day`
                              : `${formatCurrency(campaign.budget)} lifetime`}
                          </span>
                        </div>
                        {/* Budget progress bar */}
                        <div className="mt-1.5 h-1 w-24 rounded-full bg-white/5">
                          <div
                            className={`h-full rounded-full transition-all ${
                              progress > 90 ? 'bg-red-500' : progress > 70 ? 'bg-amber-500' : 'bg-[#00D9FF]'
                            }`}
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${sc.bg} ${sc.text}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${sc.dot}`} />
                        {campaign.status.charAt(0).toUpperCase() + campaign.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-sm font-medium text-white">
                      {formatCurrency(campaign.spend)}
                    </td>
                    <td className="px-4 py-3 text-right text-sm text-slate-300">
                      {formatNumber(campaign.impressions)}
                    </td>
                    <td className="px-4 py-3 text-right text-sm text-slate-300">
                      {formatNumber(campaign.clicks)}
                    </td>
                    <td className="px-4 py-3 text-right text-sm text-slate-300">
                      {formatPercent(campaign.ctr)}
                    </td>
                    <td className="px-4 py-3 text-right text-sm text-slate-300">
                      {formatCurrency(campaign.cpc)}
                    </td>
                    <td className="px-4 py-3 text-right text-sm font-medium text-white">
                      {formatNumber(campaign.conversions)}
                    </td>
                    <td className={`px-4 py-3 text-right text-sm font-bold ${getRoasColor(campaign.roas)}`}>
                      {campaign.roas > 0 ? `${campaign.roas}x` : '-'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="relative">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setActionMenuId(actionMenuId === campaign.id ? null : campaign.id);
                          }}
                          className="flex h-7 w-7 items-center justify-center rounded text-slate-500 hover:text-white hover:bg-white/10 transition-all"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </button>
                        {actionMenuId === campaign.id && (
                          <>
                            <div className="fixed inset-0 z-40" onClick={() => setActionMenuId(null)} />
                            <div className="absolute right-0 top-full z-50 mt-1 w-44 rounded-lg border border-white/10 bg-[#0F2744] py-1 shadow-xl">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedCampaignId(campaign.id);
                                  setActionMenuId(null);
                                }}
                                className="flex w-full items-center gap-2 px-3 py-2 text-xs text-slate-300 hover:bg-white/5 hover:text-white"
                              >
                                <BarChart3 className="h-3.5 w-3.5" />
                                View Details
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActionMenuId(null);
                                }}
                                className="flex w-full items-center gap-2 px-3 py-2 text-xs text-slate-300 hover:bg-white/5 hover:text-white"
                              >
                                {campaign.status === 'active' ? (
                                  <><Pause className="h-3.5 w-3.5" /> Pause Campaign</>
                                ) : (
                                  <><Play className="h-3.5 w-3.5" /> Resume Campaign</>
                                )}
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActionMenuId(null);
                                }}
                                className="flex w-full items-center gap-2 px-3 py-2 text-xs text-slate-300 hover:bg-white/5 hover:text-white"
                              >
                                <Copy className="h-3.5 w-3.5" />
                                Duplicate
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActionMenuId(null);
                                }}
                                className="flex w-full items-center gap-2 px-3 py-2 text-xs text-slate-300 hover:bg-white/5 hover:text-white"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                                Open in Meta
                              </button>
                              <div className="my-1 border-t border-white/5" />
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActionMenuId(null);
                                }}
                                className="flex w-full items-center gap-2 px-3 py-2 text-xs text-red-400 hover:bg-red-500/10"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                Delete
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>

                  {/* Expanded Ad Sets */}
                  {isExpanded && campaign.adSets.length > 0 && (
                    <tr>
                      <td colSpan={11} className="bg-white/[0.01] px-4 py-0">
                        <div className="py-3 pl-10">
                          <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                            Ad Sets ({campaign.adSets.length})
                          </p>
                          <div className="space-y-1">
                            {campaign.adSets.map((adSet) => {
                              const asSc = statusColors[adSet.status];
                              return (
                                <div
                                  key={adSet.id}
                                  className="flex items-center gap-4 rounded-lg bg-white/[0.02] px-4 py-2.5 text-xs"
                                >
                                  <div className="flex-1 min-w-0">
                                    <p className="text-sm text-white font-medium truncate">{adSet.name}</p>
                                    <p className="mt-0.5 text-[10px] text-slate-500">
                                      {adSet.targeting.locations.join(', ')} · Ages {adSet.targeting.ageMin}-{adSet.targeting.ageMax}
                                    </p>
                                  </div>
                                  <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${asSc.bg} ${asSc.text}`}>
                                    <span className={`h-1 w-1 rounded-full ${asSc.dot}`} />
                                    {adSet.status}
                                  </span>
                                  <div className="text-right w-20">
                                    <p className="text-slate-400">{formatCurrency(adSet.spend)}</p>
                                  </div>
                                  <div className="text-right w-20">
                                    <p className="text-slate-400">{formatNumber(adSet.impressions)}</p>
                                  </div>
                                  <div className="text-right w-16">
                                    <p className="text-slate-400">{formatNumber(adSet.clicks)}</p>
                                  </div>
                                  <div className="text-right w-14">
                                    <p className="text-slate-400">{formatPercent(adSet.ctr)}</p>
                                  </div>
                                  <div className="text-right w-16">
                                    <p className="text-slate-400">{formatCurrency(adSet.cpc)}</p>
                                  </div>
                                  <div className="text-right w-14">
                                    <p className="text-white font-medium">{adSet.conversions}</p>
                                  </div>
                                  <div className="w-10" />
                                </div>
                              );
                            })}
                          </div>
                          <div className="mt-2 flex flex-wrap gap-2">
                            <p className="text-[10px] text-slate-600">Placements:</p>
                            {[...new Set(campaign.adSets.flatMap((a) => a.placement))].map((p) => (
                              <span key={p} className="rounded bg-white/5 px-2 py-0.5 text-[10px] text-slate-400">
                                {p}
                              </span>
                            ))}
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}

            {filteredCampaigns.length === 0 && (
              <tr>
                <td colSpan={11} className="px-4 py-16 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <BarChart3 className="h-10 w-10 text-slate-600" />
                    <p className="text-sm font-medium text-slate-400">No campaigns found</p>
                    <p className="text-xs text-slate-500">Try adjusting your filters</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CampaignTable;
