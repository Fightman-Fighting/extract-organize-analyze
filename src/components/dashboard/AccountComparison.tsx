import React from 'react';
import { adAccounts, formatCurrency, formatNumber, statusColors } from '@/data/mockData';
import { useDashboard } from '@/context/DashboardContext';
import {
  BarChart3,
  TrendingUp,
  DollarSign,
  Eye,
  Target,
  ArrowRight,
} from 'lucide-react';

const AccountComparison: React.FC = () => {
  const { setSelectedAccountId } = useDashboard();
  const activeAccounts = adAccounts.filter((a) => a.status === 'active');

  const totalSpend = activeAccounts.reduce((s, a) => s + a.totalSpend, 0);
  const totalImpressions = activeAccounts.reduce((s, a) => s + a.totalImpressions, 0);
  const totalConversions = activeAccounts.reduce((s, a) => s + a.totalConversions, 0);

  return (
    <div className="rounded-xl border border-white/5 bg-white/[0.02] backdrop-blur-xl p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-[#00D9FF]" />
            Account Comparison
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">{activeAccounts.length} active accounts</p>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <div className="text-right">
            <p className="text-slate-500">Combined Spend</p>
            <p className="text-sm font-bold text-white">{formatCurrency(totalSpend)}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {activeAccounts.map((account) => {
          const sc = statusColors[account.status];
          const spendPct = (account.totalSpend / totalSpend) * 100;
          const impPct = (account.totalImpressions / totalImpressions) * 100;
          const convPct = (account.totalConversions / totalConversions) * 100;

          return (
            <button
              key={account.id}
              onClick={() => setSelectedAccountId(account.id)}
              className="group rounded-lg border border-white/5 bg-white/[0.02] p-4 text-left transition-all hover:border-[#00D9FF]/20 hover:bg-white/[0.04]"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className={`h-2.5 w-2.5 rounded-full ${sc.dot}`} />
                  <p className="text-xs font-medium text-white truncate">{account.name}</p>
                </div>
                <ArrowRight className="h-3.5 w-3.5 text-slate-600 group-hover:text-[#00D9FF] transition-colors" />
              </div>

              <div className="space-y-3">
                {/* Spend */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-1.5">
                      <DollarSign className="h-3 w-3 text-[#00D9FF]" />
                      <span className="text-[10px] text-slate-500">Spend</span>
                    </div>
                    <span className="text-xs font-semibold text-white">{formatCurrency(account.totalSpend)}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/5">
                    <div className="h-full rounded-full bg-[#00D9FF]" style={{ width: `${spendPct}%` }} />
                  </div>
                </div>

                {/* Impressions */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-1.5">
                      <Eye className="h-3 w-3 text-violet-400" />
                      <span className="text-[10px] text-slate-500">Impressions</span>
                    </div>
                    <span className="text-xs font-semibold text-white">{formatNumber(account.totalImpressions)}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/5">
                    <div className="h-full rounded-full bg-violet-500" style={{ width: `${impPct}%` }} />
                  </div>
                </div>

                {/* Conversions */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-1.5">
                      <Target className="h-3 w-3 text-emerald-400" />
                      <span className="text-[10px] text-slate-500">Conversions</span>
                    </div>
                    <span className="text-xs font-semibold text-white">{formatNumber(account.totalConversions)}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/5">
                    <div className="h-full rounded-full bg-emerald-500" style={{ width: `${convPct}%` }} />
                  </div>
                </div>

                {/* ROAS Badge */}
                <div className="flex items-center justify-between pt-2 border-t border-white/5">
                  <div className="flex items-center gap-1.5">
                    <TrendingUp className="h-3 w-3 text-lime-400" />
                    <span className="text-[10px] text-slate-500">ROAS</span>
                  </div>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    account.roas >= 4 ? 'bg-emerald-500/10 text-emerald-400' :
                    account.roas >= 2 ? 'bg-amber-500/10 text-amber-400' :
                    'bg-red-500/10 text-red-400'
                  }`}>
                    {account.roas}x
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default AccountComparison;
