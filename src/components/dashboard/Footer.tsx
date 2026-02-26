import React from 'react';
import { useDashboard } from '@/context/DashboardContext';
import { Wifi, WifiOff, Shield, Clock, Code2, BookOpen, MessageSquare, Github, Database, Zap } from 'lucide-react';

const Footer: React.FC = () => {
  const { isConnected, dataSource, lastSyncTime } = useDashboard();

  return (
    <footer className="border-t border-white/5 bg-[#060E1A] mt-8">
      <div className="px-6 py-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#0668E1] to-[#00D9FF]">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path d="M12 2C6.477 2 2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.879V14.89h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.989C18.343 21.129 22 16.99 22 12c0-5.523-4.477-10-10-10z" fill="white"/>
                </svg>
              </div>
              <div>
                <p className="text-sm font-bold text-white">Meta Ads Analytics</p>
                <p className="text-[10px] text-slate-500">Professional Dashboard</p>
              </div>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Automated advertising data extraction and reporting platform powered by the Meta Marketing API v19.0 via Supabase Edge Functions.
            </p>
          </div>

          {/* API Resources */}
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-3">API Resources</p>
            <div className="space-y-2">
              {[
                { label: 'Marketing API Docs', icon: BookOpen },
                { label: 'Graph API Explorer', icon: Code2 },
                { label: 'Business SDK', icon: Github },
                { label: 'Webhooks Setup', icon: MessageSquare },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button key={item.label} className="flex items-center gap-2 text-xs text-slate-500 hover:text-[#00D9FF] transition-colors w-full text-left">
                    <Icon className="h-3.5 w-3.5" />
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Features */}
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-3">Features</p>
            <div className="space-y-2">
              {[
                'Multi-Account Management',
                'Automated Reporting',
                'Campaign Analytics',
                'Audience Insights',
                'Conversion Tracking',
                'Token Auto-Refresh',
              ].map((feature) => (
                <p key={feature} className="text-xs text-slate-500 hover:text-slate-300 cursor-pointer transition-colors">
                  {feature}
                </p>
              ))}
            </div>
          </div>

          {/* Status */}
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-3">System Status</p>
            <div className="space-y-2.5">
              <div className="flex items-center gap-2">
                {isConnected ? (
                  <Wifi className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <WifiOff className="h-3.5 w-3.5 text-amber-400" />
                )}
                <span className={`text-xs ${isConnected ? 'text-emerald-400' : 'text-amber-400'}`}>
                  API {isConnected ? 'Connected' : 'Disconnected'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {dataSource === 'live' ? (
                  <Database className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Zap className="h-3.5 w-3.5 text-slate-500" />
                )}
                <span className="text-xs text-slate-500">
                  Data: {dataSource === 'live' ? 'Live from Meta API' : 'Demo / Mock'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-xs text-slate-500">OAuth 2.0 Secured</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 text-slate-500" />
                <span className="text-xs text-slate-500">
                  {lastSyncTime ? `Last sync: ${lastSyncTime}` : 'Not synced'}
                </span>
              </div>
              <div className="mt-3 rounded-lg border border-white/5 bg-white/[0.02] p-3">
                <p className="text-[10px] text-slate-600 mb-1">API Version</p>
                <p className="text-xs font-mono text-[#00D9FF]">v19.0</p>
                <p className="text-[10px] text-slate-600 mt-2 mb-1">Proxy</p>
                <p className="text-xs font-mono text-slate-400">Supabase Edge Function</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/5 pt-4">
          <p className="text-[10px] text-slate-600">
            Built with Meta Marketing API v19.0 · Supabase Edge Functions · React · Recharts
            {dataSource === 'mock' && ' · Currently showing demo data — connect your API for live metrics'}
          </p>
          <div className="flex items-center gap-4">
            <span className="text-[10px] text-slate-600">Privacy</span>
            <span className="text-[10px] text-slate-600">Terms</span>
            <span className="text-[10px] text-slate-600">Support</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
