import React, { useState } from 'react';
import { useDashboard } from '@/context/DashboardContext';
import {
  X,
  Wifi,
  WifiOff,
  Key,
  Shield,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Copy,
  Eye,
  EyeOff,
  RefreshCw,
  Terminal,
  ChevronRight,
  Zap,
  Database,
  Globe,
  AlertTriangle,
  Clock,
} from 'lucide-react';

const ApiConnectionPanel: React.FC = () => {
  const {
    showApiPanel,
    setShowApiPanel,
    isConnected,
    connectionStatus,
    connectionError,
    tokenExpiryDays,
    apiLogs,
    accessToken,
    setAccessToken,
    appId,
    setAppId,
    appSecret,
    setAppSecret,
    connectApi,
    disconnectApi,
    refreshToken,
    refreshApiLogs,
    dataSource,
    lastSyncTime,
    isSyncing,
  } = useDashboard();

  const [showToken, setShowToken] = useState(false);
  const [showSecret, setShowSecret] = useState(false);
  const [activeTab, setActiveTab] = useState<'connect' | 'logs' | 'config'>('connect');
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  if (!showApiPanel) return null;

  const isConnecting = connectionStatus === 'connecting';
  const isRefreshing = connectionStatus === 'refreshing';
  const hasError = connectionStatus === 'error';

  const handleConnect = async () => {
    setLocalError(null);
    if (!accessToken.trim()) {
      setLocalError('Access token is required');
      return;
    }
    try {
      await connectApi(accessToken.trim(), appId.trim(), appSecret.trim());
    } catch (err: any) {
      setLocalError(err.message || 'Connection failed');
    }
  };

  const handleDisconnect = () => {
    setLocalError(null);
    disconnectApi();
  };

  const handleRefreshToken = async () => {
    setLocalError(null);
    if (!appId || !appSecret) {
      setLocalError('App ID and App Secret are required to refresh the token');
      return;
    }
    try {
      await refreshToken();
    } catch (err: any) {
      setLocalError(err.message || 'Token refresh failed');
    }
  };

  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const endpoints = [
    { name: 'Campaigns', endpoint: '/act_{id}/campaigns', desc: 'Fetch all campaigns for an ad account', fields: 'name, status, objective, daily_budget, lifetime_budget' },
    { name: 'Ad Sets', endpoint: '/act_{id}/adsets', desc: 'Fetch ad sets with targeting details', fields: 'name, status, targeting, bid_amount, optimization_goal' },
    { name: 'Ads', endpoint: '/act_{id}/ads', desc: 'Fetch individual ads with creative info', fields: 'name, status, creative, adset_id' },
    { name: 'Insights', endpoint: '/act_{id}/insights', desc: 'Performance metrics and analytics', fields: 'spend, impressions, clicks, actions, action_values' },
    { name: 'Audiences', endpoint: '/act_{id}/customaudiences', desc: 'Custom and lookalike audiences', fields: 'name, subtype, approximate_count' },
  ];

  const displayError = localError || connectionError;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowApiPanel(false)} />

      <div className="relative z-10 w-full max-w-2xl rounded-2xl border border-white/10 bg-[#0A1929] shadow-2xl animate-slide-in">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/5 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${
              isConnected ? 'bg-emerald-500/10' : hasError ? 'bg-red-500/10' : 'bg-amber-500/10'
            }`}>
              {isConnected ? (
                <Wifi className="h-5 w-5 text-emerald-400" />
              ) : hasError ? (
                <AlertCircle className="h-5 w-5 text-red-400" />
              ) : (
                <WifiOff className="h-5 w-5 text-amber-400" />
              )}
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Meta Marketing API</h2>
              <p className="text-xs text-slate-500">
                {isConnected
                  ? `Connected · v19.0 · Data: ${dataSource}${lastSyncTime ? ` · Last sync: ${lastSyncTime}` : ''}`
                  : hasError
                  ? 'Connection error — check your credentials'
                  : 'Configure your API connection'}
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowApiPanel(false)}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-400 hover:text-white transition-all"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-white/5 px-6">
          {[
            { key: 'connect', label: 'Connection', icon: Key },
            { key: 'logs', label: `API Logs (${apiLogs.length})`, icon: Terminal },
            { key: 'config', label: 'Endpoints', icon: Database },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.key}
                onClick={() => {
                  setActiveTab(tab.key as any);
                  if (tab.key === 'logs') refreshApiLogs();
                }}
                className={`flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-medium transition-all ${
                  activeTab === tab.key
                    ? 'border-[#00D9FF] text-[#00D9FF]'
                    : 'border-transparent text-slate-500 hover:text-slate-300'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="p-6 max-h-[60vh] overflow-y-auto">
          {activeTab === 'connect' && (
            <div className="space-y-5">
              {/* Error Banner */}
              {displayError && (
                <div className="flex items-start gap-3 rounded-lg border border-red-500/20 bg-red-500/5 p-4">
                  <AlertCircle className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-red-400">Connection Error</p>
                    <p className="text-xs text-slate-400 mt-0.5">{displayError}</p>
                  </div>
                  <button onClick={() => setLocalError(null)} className="text-slate-500 hover:text-white">
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}

              {/* Connection Status */}
              {isConnected && (
                <div className="flex items-center gap-3 rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-4">
                  <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-emerald-400">Successfully Connected</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Authenticated via OAuth 2.0
                      {tokenExpiryDays !== null ? ` · Token expires in ${tokenExpiryDays} days` : ' · Token expiry unknown'}
                      {isSyncing ? ' · Syncing data...' : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {tokenExpiryDays !== null && tokenExpiryDays < 7 && (
                      <button
                        onClick={handleRefreshToken}
                        disabled={isRefreshing}
                        className="rounded-lg border border-amber-500/20 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-400 hover:bg-amber-500/20 transition-all disabled:opacity-50"
                      >
                        {isRefreshing ? <Loader2 className="h-3 w-3 animate-spin" /> : 'Refresh Token'}
                      </button>
                    )}
                    <button
                      onClick={handleDisconnect}
                      className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-400 hover:bg-red-500/20 transition-all"
                    >
                      Disconnect
                    </button>
                  </div>
                </div>
              )}

              {/* Token Expiry Warning */}
              {isConnected && tokenExpiryDays !== null && tokenExpiryDays < 7 && (
                <div className="flex items-start gap-3 rounded-lg border border-amber-500/20 bg-amber-500/5 p-4">
                  <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-amber-400">Token Expiring Soon</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Your access token expires in {tokenExpiryDays} day{tokenExpiryDays !== 1 ? 's' : ''}.
                      {appId && appSecret
                        ? ' Click "Refresh Token" to extend it automatically.'
                        : ' Add your App ID and App Secret to enable automatic token refresh.'}
                    </p>
                  </div>
                </div>
              )}

              {/* OAuth Flow Info */}
              {!isConnected && !hasError && (
                <div className="rounded-lg border border-[#00D9FF]/10 bg-[#00D9FF]/5 p-4">
                  <div className="flex items-start gap-3">
                    <Shield className="h-5 w-5 text-[#00D9FF] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-white">OAuth 2.0 Authentication</p>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                        Connect securely using Meta's OAuth flow. Paste your access token from the
                        Meta Business Suite or Graph API Explorer. Optionally add App ID and App Secret
                        for automatic long-lived token exchange.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Credentials */}
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-medium text-slate-400 mb-1.5 block">
                    Access Token <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showToken ? 'text' : 'password'}
                      placeholder="Paste your access token from Graph API Explorer"
                      value={accessToken}
                      onChange={(e) => setAccessToken(e.target.value)}
                      disabled={isConnected}
                      className="w-full rounded-lg border border-white/10 bg-white/5 py-2.5 pl-4 pr-20 text-sm text-white placeholder:text-slate-600 outline-none focus:border-[#00D9FF]/40 font-mono disabled:opacity-50"
                    />
                    <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                      <button
                        onClick={() => setShowToken(!showToken)}
                        className="p-1 text-slate-500 hover:text-white"
                      >
                        {showToken ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      </button>
                      {accessToken && (
                        <button
                          onClick={() => copyToClipboard(accessToken, 'token')}
                          className="p-1 text-slate-500 hover:text-white"
                        >
                          {copiedField === 'token' ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-slate-400 mb-1.5 block">
                      App ID <span className="text-slate-600">(optional)</span>
                    </label>
                    <input
                      type="text"
                      placeholder="Meta App ID"
                      value={appId}
                      onChange={(e) => setAppId(e.target.value)}
                      disabled={isConnected}
                      className="w-full rounded-lg border border-white/10 bg-white/5 py-2.5 px-4 text-sm text-white placeholder:text-slate-600 outline-none focus:border-[#00D9FF]/40 font-mono disabled:opacity-50"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-400 mb-1.5 block">
                      App Secret <span className="text-slate-600">(optional)</span>
                    </label>
                    <div className="relative">
                      <input
                        type={showSecret ? 'text' : 'password'}
                        placeholder="App Secret"
                        value={appSecret}
                        onChange={(e) => setAppSecret(e.target.value)}
                        disabled={isConnected}
                        className="w-full rounded-lg border border-white/10 bg-white/5 py-2.5 pl-4 pr-10 text-sm text-white placeholder:text-slate-600 outline-none focus:border-[#00D9FF]/40 font-mono disabled:opacity-50"
                      />
                      <button
                        onClick={() => setShowSecret(!showSecret)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                      >
                        {showSecret ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                </div>
                <p className="text-[10px] text-slate-600 leading-relaxed">
                  App ID and App Secret enable automatic token refresh. Without them, you'll need to manually replace your token when it expires.
                </p>
              </div>

              {/* Permissions */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Required Permissions</p>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    'ads_management',
                    'ads_read',
                    'business_management',
                    'read_insights',
                    'pages_read_engagement',
                  ].map((perm) => (
                    <span key={perm} className="flex items-center gap-1 rounded-full bg-white/5 px-2.5 py-1 text-[10px] text-slate-400 font-mono">
                      {isConnected && <CheckCircle2 className="h-3 w-3 text-emerald-400" />}
                      {perm}
                    </span>
                  ))}
                </div>
              </div>

              {/* Connect Button */}
              {!isConnected && (
                <button
                  onClick={handleConnect}
                  disabled={isConnecting || !accessToken.trim()}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#0668E1] to-[#00D9FF] py-3 text-sm font-semibold text-white transition-all hover:shadow-lg hover:shadow-[#00D9FF]/20 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isConnecting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Authenticating with Meta API...
                    </>
                  ) : (
                    <>
                      <Zap className="h-4 w-4" />
                      Connect to Meta Marketing API
                    </>
                  )}
                </button>
              )}

              {/* Rate Limit Info */}
              {isConnected && (
                <div className="rounded-lg border border-white/5 bg-white/[0.02] p-4">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-xs font-semibold text-white">Connection Details</p>
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
                      <Clock className="h-3 w-3" />
                      {lastSyncTime ? `Last sync: ${lastSyncTime}` : 'Not synced yet'}
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="rounded-lg bg-white/[0.03] p-3">
                      <p className="text-[10px] text-slate-500">API Version</p>
                      <p className="text-sm font-mono font-semibold text-[#00D9FF]">v19.0</p>
                    </div>
                    <div className="rounded-lg bg-white/[0.03] p-3">
                      <p className="text-[10px] text-slate-500">Data Source</p>
                      <p className="text-sm font-semibold text-emerald-400 capitalize">{dataSource}</p>
                    </div>
                    <div className="rounded-lg bg-white/[0.03] p-3">
                      <p className="text-[10px] text-slate-500">Token Expiry</p>
                      <p className={`text-sm font-semibold ${
                        tokenExpiryDays !== null && tokenExpiryDays < 7 ? 'text-amber-400' : 'text-white'
                      }`}>
                        {tokenExpiryDays !== null ? `${tokenExpiryDays}d` : 'Unknown'}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'logs' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs text-slate-500">
                  {apiLogs.length > 0 ? `${apiLogs.length} recent API calls` : 'No API calls yet'}
                </p>
                <button
                  onClick={refreshApiLogs}
                  className="flex items-center gap-1 text-[10px] text-[#00D9FF] hover:underline"
                >
                  <RefreshCw className="h-3 w-3" />
                  Refresh
                </button>
              </div>

              {apiLogs.length === 0 ? (
                <div className="flex flex-col items-center gap-2 py-12 text-center">
                  <Terminal className="h-8 w-8 text-slate-600" />
                  <p className="text-sm text-slate-400">No API calls recorded</p>
                  <p className="text-xs text-slate-500">Connect to the Meta API to see live request logs</p>
                </div>
              ) : (
                <div className="rounded-lg border border-white/5 bg-black/20 font-mono text-xs overflow-hidden">
                  {apiLogs.map((log, i) => (
                    <div key={log.id} className={`flex items-center gap-3 px-4 py-2.5 border-b border-white/[0.03] hover:bg-white/[0.02] ${
                      i === apiLogs.length - 1 ? 'border-b-0' : ''
                    }`}>
                      <span className="text-slate-600 w-16 shrink-0">{log.time}</span>
                      <span className={`w-10 shrink-0 font-semibold ${
                        log.method === 'GET' ? 'text-emerald-400' : 'text-amber-400'
                      }`}>{log.method}</span>
                      <span className="text-slate-300 flex-1 truncate">{log.endpoint}</span>
                      <span className={`w-8 text-right font-semibold ${
                        log.status === 200 ? 'text-emerald-400' : log.status === 401 ? 'text-amber-400' : 'text-red-400'
                      }`}>{log.status}</span>
                      <span className="text-slate-600 w-14 text-right">{log.duration}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'config' && (
            <div className="space-y-3">
              <p className="text-xs text-slate-500">Available Meta Marketing API endpoints used by this dashboard</p>
              {endpoints.map((ep) => (
                <div key={ep.name} className="rounded-lg border border-white/5 bg-white/[0.02] p-4 hover:bg-white/[0.04] transition-all">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <Globe className="h-4 w-4 text-[#00D9FF]" />
                      <p className="text-sm font-medium text-white">{ep.name}</p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-slate-600" />
                  </div>
                  <p className="text-xs text-slate-500 mb-2">{ep.desc}</p>
                  <div className="flex items-center gap-2">
                    <code className="rounded bg-black/30 px-2 py-0.5 text-[10px] text-[#00D9FF] font-mono">
                      GET {ep.endpoint}
                    </code>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {ep.fields.split(', ').map((f) => (
                      <span key={f} className="rounded bg-white/5 px-1.5 py-0.5 text-[9px] text-slate-500 font-mono">
                        {f}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ApiConnectionPanel;
