import React from 'react';
import { useDashboard } from '@/context/DashboardContext';
import { formatCurrency, formatNumber } from '@/data/mockData';
import {
  Zap,
  ArrowRight,
  Activity,
  Shield,
  Clock,
  BarChart3,
  Database,
  Layers,
  Loader2,
  AlertCircle,
} from 'lucide-react';

const HeroSection: React.FC = () => {
  const {
    totalSpend,
    totalConversions,
    avgRoas,
    isConnected,
    setShowApiPanel,
    dataSource,
    isSyncing,
    isLoading,
    connectionStatus,
    lastSyncTime,
  } = useDashboard();

  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/5 bg-gradient-to-br from-[#0A1929] via-[#0F2744] to-[#0A1929]">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-[0.03]">
        <svg width="100%" height="100%">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      {/* Gradient orbs */}
      <div className="absolute -left-20 -top-20 h-60 w-60 rounded-full bg-[#0668E1] opacity-10 blur-[80px]" />
      <div className="absolute -bottom-20 -right-20 h-60 w-60 rounded-full bg-[#00D9FF] opacity-10 blur-[80px]" />

      <div className="relative z-10 px-8 py-8">
        <div className="flex flex-wrap items-start justify-between gap-6">
          {/* Left content */}
          <div className="flex-1 min-w-[300px]">
            <div className="flex items-center gap-2 mb-3 flex-wrap">
              <div className={`flex h-6 items-center gap-1.5 rounded-full px-3 border ${
                dataSource === 'live'
                  ? 'bg-emerald-500/10 border-emerald-500/20'
                  : 'bg-[#00D9FF]/10 border-[#00D9FF]/20'
              }`}>
                {dataSource === 'live' ? (
                  <Database className="h-3 w-3 text-emerald-400" />
                ) : (
                  <Activity className="h-3 w-3 text-[#00D9FF]" />
                )}
                <span className={`text-[10px] font-semibold ${
                  dataSource === 'live' ? 'text-emerald-400' : 'text-[#00D9FF]'
                }`}>
                  {dataSource === 'live' ? 'LIVE DATA' : 'DEMO MODE'}
                </span>
              </div>

              {isConnected && (
                <div className="flex h-6 items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 border border-emerald-500/20">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                  </span>
                  <span className="text-[10px] font-semibold text-emerald-400">API CONNECTED</span>
                </div>
              )}

              {connectionStatus === 'error' && (
                <div className="flex h-6 items-center gap-1.5 rounded-full bg-red-500/10 px-3 border border-red-500/20">
                  <AlertCircle className="h-3 w-3 text-red-400" />
                  <span className="text-[10px] font-semibold text-red-400">CONNECTION ERROR</span>
                </div>
              )}

              {(isSyncing || isLoading) && (
                <div className="flex h-6 items-center gap-1.5 rounded-full bg-[#00D9FF]/10 px-3 border border-[#00D9FF]/20">
                  <Loader2 className="h-3 w-3 text-[#00D9FF] animate-spin" />
                  <span className="text-[10px] font-semibold text-[#00D9FF]">
                    {isLoading ? 'LOADING...' : 'SYNCING...'}
                  </span>
                </div>
              )}
            </div>

            <h1 className="text-3xl font-bold text-white leading-tight mb-2">
              Meta Ads Analytics
              <span className="block text-[#00D9FF]">Dashboard</span>
            </h1>
            <p className="text-sm text-slate-400 leading-relaxed max-w-lg mb-5">
              {dataSource === 'live'
                ? 'Connected to Meta Marketing API v19.0. Displaying real campaign data with live performance metrics and audience insights.'
                : 'Automated extraction and structured reporting of your Meta advertising data. Connect your API to see live campaign performance.'}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => setShowApiPanel(true)}
                className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#0668E1] to-[#00D9FF] px-5 py-2.5 text-sm font-semibold text-white transition-all hover:shadow-lg hover:shadow-[#00D9FF]/20"
              >
                <Zap className="h-4 w-4" />
                {isConnected ? 'API Settings' : 'Connect Meta API'}
                <ArrowRight className="h-4 w-4" />
              </button>
              <button className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-5 py-2.5 text-sm font-medium text-slate-300 transition-all hover:bg-white/10 hover:text-white">
                <BarChart3 className="h-4 w-4" />
                View Documentation
              </button>
            </div>

            {/* Feature badges */}
            <div className="mt-5 flex flex-wrap gap-3">
              {[
                { icon: Database, label: 'Multi-Account' },
                { icon: Layers, label: 'Auto Reports' },
                { icon: Shield, label: 'OAuth 2.0' },
                { icon: Clock, label: lastSyncTime ? `Synced: ${lastSyncTime}` : 'Real-time Sync' },
              ].map((f) => {
                const Icon = f.icon;
                return (
                  <div key={f.label} className="flex items-center gap-1.5 text-[11px] text-slate-500">
                    <Icon className="h-3.5 w-3.5 text-slate-600" />
                    {f.label}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Live stats */}
          <div className="flex flex-col gap-3 min-w-[280px]">
            <div className="rounded-xl border border-white/5 bg-white/[0.03] backdrop-blur-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <div className={`h-2 w-2 rounded-full ${isConnected ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`} />
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  {dataSource === 'live' ? 'Live Performance Summary' : 'Demo Performance Summary'}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-[10px] text-slate-500">Total Spend</p>
                  <p className="text-lg font-bold text-white">{formatCurrency(totalSpend)}</p>
                  {dataSource === 'mock' && <p className="text-[10px] text-emerald-400">+12.5% vs prev</p>}
                </div>
                <div>
                  <p className="text-[10px] text-slate-500">Conversions</p>
                  <p className="text-lg font-bold text-white">{formatNumber(totalConversions)}</p>
                  {dataSource === 'mock' && <p className="text-[10px] text-emerald-400">+22.1% vs prev</p>}
                </div>
                <div>
                  <p className="text-[10px] text-slate-500">Avg ROAS</p>
                  <p className="text-lg font-bold text-[#00D9FF]">{avgRoas}x</p>
                  {dataSource === 'mock' && <p className="text-[10px] text-emerald-400">+18.4% vs prev</p>}
                </div>
              </div>
            </div>

            {/* API Code snippet */}
            <div className="rounded-xl border border-white/5 bg-black/30 p-4 font-mono text-[11px]">
              <div className="flex items-center gap-2 mb-2">
                <div className="h-2.5 w-2.5 rounded-full bg-red-500" />
                <div className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                <div className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                <span className="ml-2 text-[10px] text-slate-600">meta-api-proxy.ts</span>
              </div>
              <div className="space-y-0.5 text-[10px] leading-relaxed">
                <p><span className="text-violet-400">const</span> <span className="text-[#00D9FF]">{'{ data }'}</span> = <span className="text-violet-400">await</span> <span className="text-amber-300">supabase</span></p>
                <p className="pl-2">.<span className="text-amber-300">functions</span>.<span className="text-amber-300">invoke</span>(<span className="text-emerald-400">'meta-api-proxy'</span>, {'{'}</p>
                <p className="pl-4"><span className="text-[#00D9FF]">body</span>: {'{'} <span className="text-[#00D9FF]">action</span>: <span className="text-emerald-400">'fetch_all'</span>,</p>
                <p className="pl-6"><span className="text-[#00D9FF]">accountId</span>, <span className="text-[#00D9FF]">accessToken</span> {'}'}</p>
                <p className="pl-2">{'})'}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeroSection;
