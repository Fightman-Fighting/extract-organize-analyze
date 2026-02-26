import React from 'react';
import { useDashboard } from '@/context/DashboardContext';
import { objectiveLabels } from '@/data/mockData';
import { Search, Filter, Calendar, X, SlidersHorizontal } from 'lucide-react';

const Filters: React.FC = () => {
  const {
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    objectiveFilter,
    setObjectiveFilter,
    dateRange,
    setDateRange,
    filteredCampaigns,
    allCampaigns,
  } = useDashboard();

  const hasFilters = searchQuery || statusFilter !== 'all' || objectiveFilter !== 'all';

  const clearFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setObjectiveFilter('all');
  };

  const statuses = ['all', 'active', 'paused', 'completed', 'draft'];
  const objectives = ['all', ...Object.keys(objectiveLabels)];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        {/* Search */}
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search campaigns..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-white/10 bg-white/5 py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 outline-none transition-all focus:border-[#00D9FF]/40 focus:ring-1 focus:ring-[#00D9FF]/20"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Status Filter */}
        <div className="relative">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="appearance-none rounded-lg border border-white/10 bg-white/5 py-2.5 pl-3 pr-8 text-sm text-white outline-none transition-all focus:border-[#00D9FF]/40 cursor-pointer hover:bg-white/10"
          >
            {statuses.map((s) => (
              <option key={s} value={s} className="bg-[#0F2744] text-white">
                {s === 'all' ? 'All Statuses' : s.charAt(0).toUpperCase() + s.slice(1)}
              </option>
            ))}
          </select>
          <Filter className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
        </div>

        {/* Objective Filter */}
        <div className="relative">
          <select
            value={objectiveFilter}
            onChange={(e) => setObjectiveFilter(e.target.value)}
            className="appearance-none rounded-lg border border-white/10 bg-white/5 py-2.5 pl-3 pr-8 text-sm text-white outline-none transition-all focus:border-[#00D9FF]/40 cursor-pointer hover:bg-white/10"
          >
            {objectives.map((o) => (
              <option key={o} value={o} className="bg-[#0F2744] text-white">
                {o === 'all' ? 'All Objectives' : objectiveLabels[o]}
              </option>
            ))}
          </select>
          <SlidersHorizontal className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
        </div>

        {/* Date Range */}
        <div className="flex items-center rounded-lg border border-white/10 bg-white/5 p-0.5">
          {[
            { value: '7d', label: '7D' },
            { value: '14d', label: '14D' },
            { value: '30d', label: '30D' },
          ].map((d) => (
            <button
              key={d.value}
              onClick={() => setDateRange(d.value as any)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                dateRange === d.value
                  ? 'bg-[#00D9FF]/20 text-[#00D9FF] shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {d.label}
            </button>
          ))}
          <button className="flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-medium text-slate-400 hover:text-white transition-all">
            <Calendar className="h-3 w-3" />
            Custom
          </button>
        </div>

        {/* Clear Filters */}
        {hasFilters && (
          <button
            onClick={clearFilters}
            className="flex items-center gap-1.5 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-400 transition-all hover:bg-red-500/20"
          >
            <X className="h-3 w-3" />
            Clear Filters
          </button>
        )}
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between">
        <p className="text-xs text-slate-500">
          Showing <span className="font-semibold text-slate-300">{filteredCampaigns.length}</span> of{' '}
          <span className="text-slate-400">{allCampaigns.length}</span> campaigns
        </p>
        {hasFilters && (
          <div className="flex items-center gap-2">
            {searchQuery && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#00D9FF]/10 px-2.5 py-0.5 text-[10px] font-medium text-[#00D9FF]">
                Search: "{searchQuery}"
                <button onClick={() => setSearchQuery('')}><X className="h-2.5 w-2.5" /></button>
              </span>
            )}
            {statusFilter !== 'all' && (
              <span className="inline-flex items-center gap-1 rounded-full bg-violet-500/10 px-2.5 py-0.5 text-[10px] font-medium text-violet-400">
                Status: {statusFilter}
                <button onClick={() => setStatusFilter('all')}><X className="h-2.5 w-2.5" /></button>
              </span>
            )}
            {objectiveFilter !== 'all' && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-0.5 text-[10px] font-medium text-amber-400">
                Objective: {objectiveLabels[objectiveFilter]}
                <button onClick={() => setObjectiveFilter('all')}><X className="h-2.5 w-2.5" /></button>
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Filters;
