import React, { useState } from 'react';
import { useDashboard } from '@/context/DashboardContext';
import { formatCurrency, formatNumber, formatPercent, objectiveLabels } from '@/data/mockData';
import {
  X,
  Download,
  FileSpreadsheet,
  FileText,
  Mail,
  Clock,
  Check,
  Loader2,
} from 'lucide-react';

const allColumns = [
  { key: 'name', label: 'Campaign Name', checked: true },
  { key: 'status', label: 'Status', checked: true },
  { key: 'objective', label: 'Objective', checked: true },
  { key: 'spend', label: 'Spend', checked: true },
  { key: 'impressions', label: 'Impressions', checked: true },
  { key: 'reach', label: 'Reach', checked: true },
  { key: 'clicks', label: 'Clicks', checked: true },
  { key: 'ctr', label: 'CTR', checked: true },
  { key: 'cpc', label: 'CPC', checked: true },
  { key: 'cpm', label: 'CPM', checked: false },
  { key: 'conversions', label: 'Conversions', checked: true },
  { key: 'conversionRate', label: 'Conversion Rate', checked: false },
  { key: 'roas', label: 'ROAS', checked: true },
  { key: 'frequency', label: 'Frequency', checked: false },
  { key: 'budget', label: 'Budget', checked: false },
  { key: 'startDate', label: 'Start Date', checked: false },
  { key: 'endDate', label: 'End Date', checked: false },
];

const ReportBuilder: React.FC = () => {
  const { showReportBuilder, setShowReportBuilder, filteredCampaigns, selectedAccount } = useDashboard();
  const [columns, setColumns] = useState(allColumns);
  const [format, setFormat] = useState<'csv' | 'xlsx' | 'pdf'>('csv');
  const [isExporting, setIsExporting] = useState(false);
  const [exported, setExported] = useState(false);
  const [scheduleEnabled, setScheduleEnabled] = useState(false);
  const [scheduleFreq, setScheduleFreq] = useState('weekly');
  const [scheduleEmail, setScheduleEmail] = useState('');

  if (!showReportBuilder) return null;

  const toggleColumn = (key: string) => {
    setColumns((prev) =>
      prev.map((c) => (c.key === key ? { ...c, checked: !c.checked } : c))
    );
  };

  const selectAll = () => setColumns((prev) => prev.map((c) => ({ ...c, checked: true })));
  const deselectAll = () => setColumns((prev) => prev.map((c) => ({ ...c, checked: false })));

  const handleExport = () => {
    setIsExporting(true);
    setExported(false);

    // Generate CSV
    setTimeout(() => {
      const selectedCols = columns.filter((c) => c.checked);
      const header = selectedCols.map((c) => c.label).join(',');
      const rows = filteredCampaigns.map((campaign) =>
        selectedCols
          .map((col) => {
            switch (col.key) {
              case 'name': return `"${campaign.name}"`;
              case 'status': return campaign.status;
              case 'objective': return objectiveLabels[campaign.objective];
              case 'spend': return campaign.spend.toFixed(2);
              case 'impressions': return campaign.impressions;
              case 'reach': return campaign.reach;
              case 'clicks': return campaign.clicks;
              case 'ctr': return campaign.ctr.toFixed(2);
              case 'cpc': return campaign.cpc.toFixed(2);
              case 'cpm': return campaign.cpm.toFixed(2);
              case 'conversions': return campaign.conversions;
              case 'conversionRate': return campaign.conversionRate.toFixed(2);
              case 'roas': return campaign.roas.toFixed(2);
              case 'frequency': return campaign.frequency.toFixed(2);
              case 'budget': return campaign.budget.toFixed(2);
              case 'startDate': return campaign.startDate;
              case 'endDate': return campaign.endDate;
              default: return '';
            }
          })
          .join(',')
      );

      const csv = [header, ...rows].join('\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `meta-ads-report-${selectedAccount.name.replace(/\s+/g, '-').toLowerCase()}-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setIsExporting(false);
      setExported(true);
      setTimeout(() => setExported(false), 3000);
    }, 1500);
  };

  const selectedCount = columns.filter((c) => c.checked).length;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowReportBuilder(false)} />

      <div className="relative z-10 w-full max-w-xl rounded-2xl border border-white/10 bg-[#0A1929] shadow-2xl animate-slide-in">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/5 px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-white">Export Report</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {filteredCampaigns.length} campaigns · {selectedAccount.name}
            </p>
          </div>
          <button
            onClick={() => setShowReportBuilder(false)}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-400 hover:text-white transition-all"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">
          {/* Format Selection */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Export Format</p>
            <div className="flex gap-2">
              {[
                { value: 'csv', label: 'CSV', icon: FileText, desc: 'Comma-separated' },
                { value: 'xlsx', label: 'Excel', icon: FileSpreadsheet, desc: 'Spreadsheet' },
                { value: 'pdf', label: 'PDF', icon: FileText, desc: 'Document' },
              ].map((f) => {
                const Icon = f.icon;
                return (
                  <button
                    key={f.value}
                    onClick={() => setFormat(f.value as any)}
                    className={`flex-1 flex items-center gap-3 rounded-lg border p-3 transition-all ${
                      format === f.value
                        ? 'border-[#00D9FF]/30 bg-[#00D9FF]/10'
                        : 'border-white/10 bg-white/[0.02] hover:bg-white/5'
                    }`}
                  >
                    <Icon className={`h-5 w-5 ${format === f.value ? 'text-[#00D9FF]' : 'text-slate-500'}`} />
                    <div className="text-left">
                      <p className={`text-sm font-medium ${format === f.value ? 'text-white' : 'text-slate-300'}`}>
                        {f.label}
                      </p>
                      <p className="text-[10px] text-slate-500">{f.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Column Selection */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Columns ({selectedCount}/{columns.length})
              </p>
              <div className="flex gap-2">
                <button onClick={selectAll} className="text-[10px] text-[#00D9FF] hover:underline">
                  Select All
                </button>
                <button onClick={deselectAll} className="text-[10px] text-slate-500 hover:text-slate-300">
                  Deselect All
                </button>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {columns.map((col) => (
                <button
                  key={col.key}
                  onClick={() => toggleColumn(col.key)}
                  className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs transition-all ${
                    col.checked
                      ? 'bg-[#00D9FF]/10 text-[#00D9FF] border border-[#00D9FF]/20'
                      : 'bg-white/[0.02] text-slate-500 border border-white/5 hover:text-slate-300'
                  }`}
                >
                  <div className={`flex h-4 w-4 items-center justify-center rounded border ${
                    col.checked ? 'border-[#00D9FF] bg-[#00D9FF]' : 'border-slate-600'
                  }`}>
                    {col.checked && <Check className="h-3 w-3 text-[#0A1929]" />}
                  </div>
                  {col.label}
                </button>
              ))}
            </div>
          </div>

          {/* Schedule */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Schedule Reports
              </p>
              <button
                onClick={() => setScheduleEnabled(!scheduleEnabled)}
                className={`relative h-5 w-9 rounded-full transition-all ${
                  scheduleEnabled ? 'bg-[#00D9FF]' : 'bg-white/10'
                }`}
              >
                <div className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${
                  scheduleEnabled ? 'left-[18px]' : 'left-0.5'
                }`} />
              </button>
            </div>

            {scheduleEnabled && (
              <div className="space-y-3 rounded-lg border border-white/5 bg-white/[0.02] p-4">
                <div className="flex gap-2">
                  {['daily', 'weekly', 'monthly'].map((freq) => (
                    <button
                      key={freq}
                      onClick={() => setScheduleFreq(freq)}
                      className={`flex-1 rounded-lg py-2 text-xs font-medium transition-all ${
                        scheduleFreq === freq
                          ? 'bg-[#00D9FF]/20 text-[#00D9FF] border border-[#00D9FF]/20'
                          : 'bg-white/5 text-slate-400 border border-transparent hover:text-white'
                      }`}
                    >
                      {freq.charAt(0).toUpperCase() + freq.slice(1)}
                    </button>
                  ))}
                </div>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    type="email"
                    placeholder="Email address for delivery"
                    value={scheduleEmail}
                    onChange={(e) => setScheduleEmail(e.target.value)}
                    className="w-full rounded-lg border border-white/10 bg-white/5 py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 outline-none focus:border-[#00D9FF]/40"
                  />
                </div>
                <div className="flex items-center gap-2 text-[10px] text-slate-500">
                  <Clock className="h-3 w-3" />
                  Reports will be delivered at 9:00 AM {scheduleFreq === 'weekly' ? 'every Monday' : scheduleFreq === 'monthly' ? 'on the 1st' : 'every day'}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-white/5 px-6 py-4">
          <button
            onClick={() => setShowReportBuilder(false)}
            className="rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-slate-300 hover:text-white hover:bg-white/10 transition-all"
          >
            Cancel
          </button>
          <button
            onClick={handleExport}
            disabled={isExporting || selectedCount === 0}
            className={`flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium transition-all ${
              exported
                ? 'bg-emerald-500 text-white'
                : isExporting
                ? 'bg-[#00D9FF]/50 text-white cursor-wait'
                : 'bg-gradient-to-r from-[#0668E1] to-[#00D9FF] text-white hover:shadow-lg hover:shadow-[#00D9FF]/20'
            } disabled:opacity-50`}
          >
            {exported ? (
              <>
                <Check className="h-4 w-4" />
                Downloaded!
              </>
            ) : isExporting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Download className="h-4 w-4" />
                Export {format.toUpperCase()}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReportBuilder;
