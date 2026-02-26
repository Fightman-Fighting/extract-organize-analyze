import React, { useState } from 'react';
import { useDashboard } from '@/context/DashboardContext';
import { statusColors } from '@/data/mockData';
import {
  ChevronDown,
  Wifi,
  WifiOff,
  Bell,
  Settings,
  Download,
  RefreshCw,
  User,
  Loader2,
  AlertCircle,
  Database,
  Zap,
} from 'lucide-react';

const Header: React.FC = () => {
  const {
    selectedAccount,
    accounts,
    setSelectedAccountId,
    setShowReportBuilder,
    setShowApiPanel,
    isConnected,
    connectionStatus,
    isSyncing,
    dataSource,
    lastSyncTime,
    refreshData,
  } = useDashboard();
  const [accountDropdownOpen, setAccountDropdownOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const notifications = [
    { id: 1, text: 'Campaign "Q1 2026 - Product Launch" exceeded daily budget by 12%', time: '2h ago', type: 'warning' },
    { id: 2, text: 'ROAS for "Retargeting - Cart Abandoners" increased to 8.45x', time: '4h ago', type: 'success' },
    { id: 3, text: 'New API rate limit threshold reached (85%)', time: '6h ago', type: 'info' },
    { id: 4, text: '"UK Spring Campaign" has been paused due to low performance', time: '1d ago', type: 'warning' },
  ];

  const handleSync = async () => {
    if (isConnected && !isSyncing) {
      await refreshData();
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-white/5 bg-[#0A1929]/95 backdrop-blur-xl">
      <div className="flex items-center justify-between px-6 py-3">
        {/* Left: Logo + Account Switcher */}
        <div className="flex items-center gap-4">
          {/* Meta Logo */}
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-[#0668E1] to-[#00D9FF]">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M12 2C6.477 2 2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.879V14.89h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.989C18.343 21.129 22 16.99 22 12c0-5.523-4.477-10-10-10z" fill="white"/>
              </svg>
            </div>
            <div>
              <h1 className="text-sm font-bold text-white leading-none">Meta Ads</h1>
              <p className="text-[10px] text-[#00D9FF] font-medium">Analytics Dashboard</p>
            </div>
          </div>

          {/* Divider */}
          <div className="h-8 w-px bg-white/10" />

          {/* Data Source Badge */}
          <div className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-medium ${
            dataSource === 'live'
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
              : 'bg-slate-500/10 text-slate-400 border border-slate-500/20'
          }`}>
            {dataSource === 'live' ? (
              <><Database className="h-3 w-3" /> Live Data</>
            ) : (
              <><Zap className="h-3 w-3" /> Demo Data</>
            )}
          </div>

          {/* Account Switcher */}
          <div className="relative">
            <button
              onClick={() => setAccountDropdownOpen(!accountDropdownOpen)}
              className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white transition-all hover:border-[#00D9FF]/30 hover:bg-white/10"
            >
              <div className={`h-2 w-2 rounded-full ${selectedAccount.status === 'active' ? 'bg-emerald-400' : 'bg-red-400'}`} />
              <span className="max-w-[200px] truncate font-medium">{selectedAccount.name}</span>
              <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform ${accountDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {accountDropdownOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setAccountDropdownOpen(false)} />
                <div className="absolute left-0 top-full z-50 mt-1 w-80 rounded-xl border border-white/10 bg-[#0F2744] p-2 shadow-2xl">
                  <p className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    Ad Accounts {dataSource === 'live' && <span className="text-emerald-400">(Live)</span>}
                  </p>
                  {accounts.map((acc) => {
                    const sc = statusColors[acc.status];
                    return (
                      <button
                        key={acc.id}
                        onClick={() => {
                          setSelectedAccountId(acc.id);
                          setAccountDropdownOpen(false);
                        }}
                        className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-all hover:bg-white/5 ${
                          acc.id === selectedAccount.id ? 'bg-[#00D9FF]/10 border border-[#00D9FF]/20' : 'border border-transparent'
                        }`}
                      >
                        <div className={`h-2.5 w-2.5 rounded-full ${sc.dot}`} />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-white truncate">{acc.name}</p>
                          <p className="text-xs text-slate-400">
                            {acc.id} · {acc.currency} · ROAS {acc.roas}x
                          </p>
                        </div>
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${sc.bg} ${sc.text}`}>
                          {acc.status}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          {/* Connection Status */}
          <button
            onClick={() => setShowApiPanel(true)}
            className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-all ${
              isConnected
                ? 'border border-emerald-500/20 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                : connectionStatus === 'error'
                ? 'border border-red-500/20 bg-red-500/10 text-red-400 hover:bg-red-500/20'
                : connectionStatus === 'connecting'
                ? 'border border-[#00D9FF]/20 bg-[#00D9FF]/10 text-[#00D9FF]'
                : 'border border-amber-500/20 bg-amber-500/10 text-amber-400 hover:bg-amber-500/20'
            }`}
          >
            {connectionStatus === 'connecting' ? (
              <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Connecting...</>
            ) : isConnected ? (
              <><Wifi className="h-3.5 w-3.5" /> API Connected</>
            ) : connectionStatus === 'error' ? (
              <><AlertCircle className="h-3.5 w-3.5" /> Error</>
            ) : (
              <><WifiOff className="h-3.5 w-3.5" /> Connect API</>
            )}
          </button>

          {/* Sync */}
          <button
            onClick={handleSync}
            disabled={!isConnected || isSyncing}
            title={isConnected ? (isSyncing ? 'Syncing...' : `Refresh data${lastSyncTime ? ` · Last: ${lastSyncTime}` : ''}`) : 'Connect API first'}
            className={`flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 transition-all ${
              isConnected
                ? 'text-slate-400 hover:border-[#00D9FF]/30 hover:text-white cursor-pointer'
                : 'text-slate-600 cursor-not-allowed'
            }`}
          >
            {isSyncing ? (
              <Loader2 className="h-4 w-4 animate-spin text-[#00D9FF]" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
          </button>

          {/* Export */}
          <button
            onClick={() => setShowReportBuilder(true)}
            className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-slate-300 transition-all hover:border-[#00D9FF]/30 hover:text-white"
          >
            <Download className="h-3.5 w-3.5" />
            Export
          </button>

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => setNotifOpen(!notifOpen)}
              className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-400 transition-all hover:border-[#00D9FF]/30 hover:text-white"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white">
                {notifications.length}
              </span>
            </button>

            {notifOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setNotifOpen(false)} />
                <div className="absolute right-0 top-full z-50 mt-1 w-96 rounded-xl border border-white/10 bg-[#0F2744] p-2 shadow-2xl">
                  <p className="px-3 py-1.5 text-xs font-semibold text-white">Notifications</p>
                  {notifications.map((n) => (
                    <div key={n.id} className="flex gap-3 rounded-lg px-3 py-2.5 hover:bg-white/5 transition-all cursor-pointer">
                      <div className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
                        n.type === 'warning' ? 'bg-amber-400' : n.type === 'success' ? 'bg-emerald-400' : 'bg-blue-400'
                      }`} />
                      <div>
                        <p className="text-xs text-slate-300 leading-relaxed">{n.text}</p>
                        <p className="mt-1 text-[10px] text-slate-500">{n.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Settings */}
          <button className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-400 transition-all hover:border-[#00D9FF]/30 hover:text-white">
            <Settings className="h-4 w-4" />
          </button>

          {/* User Avatar */}
          <div className="ml-1 flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#0668E1] to-[#00D9FF]">
            <User className="h-4 w-4 text-white" />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
