import React from 'react';
import { useDashboard } from '@/context/DashboardContext';
import Header from '@/components/dashboard/Header';
import HeroSection from '@/components/dashboard/HeroSection';
import MetricCards from '@/components/dashboard/MetricCards';
import Filters from '@/components/dashboard/Filters';
import CampaignTable from '@/components/dashboard/CampaignTable';
import SpendChart from '@/components/dashboard/SpendChart';
import AnalyticsCharts from '@/components/dashboard/AnalyticsCharts';
import AccountComparison from '@/components/dashboard/AccountComparison';
import ObjectiveBreakdown from '@/components/dashboard/ObjectiveBreakdown';
import CampaignDetail from '@/components/dashboard/CampaignDetail';
import ReportBuilder from '@/components/dashboard/ReportBuilder';
import ApiConnectionPanel from '@/components/dashboard/ApiConnectionPanel';
import Footer from '@/components/dashboard/Footer';
import { Loader2 } from 'lucide-react';

const AppLayout: React.FC = () => {
  const { isLoading, isSyncing } = useDashboard();

  return (
    <div className="min-h-screen bg-[#0A1929] text-white">
      {/* Header */}
      <Header />

      {/* Loading overlay for initial connection */}
      {isLoading && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-[#0A1929]/80 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-4">
            <div className="relative">
              <div className="h-16 w-16 rounded-full border-2 border-[#00D9FF]/20" />
              <Loader2 className="absolute inset-0 h-16 w-16 animate-spin text-[#00D9FF]" />
            </div>
            <div className="text-center">
              <p className="text-sm font-semibold text-white">Connecting to Meta API</p>
              <p className="text-xs text-slate-500 mt-1">Fetching your ad account data...</p>
            </div>
          </div>
        </div>
      )}

      {/* Syncing indicator bar */}
      {isSyncing && !isLoading && (
        <div className="fixed top-[57px] left-0 right-0 z-40 h-0.5 bg-[#0A1929]">
          <div className="h-full bg-gradient-to-r from-[#0668E1] via-[#00D9FF] to-[#0668E1] animate-pulse" />
        </div>
      )}

      {/* Main Content */}
      <main className="px-6 py-6 space-y-6 max-w-[1600px] mx-auto">
        {/* Hero Section */}
        <HeroSection />

        {/* KPI Metric Cards */}
        <MetricCards />

        {/* Performance Trend Chart */}
        <SpendChart />

        {/* Account Comparison */}
        <AccountComparison />

        {/* Objective Breakdown */}
        <ObjectiveBreakdown />

        {/* Analytics Charts */}
        <AnalyticsCharts />

        {/* Campaign Table Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-white">Campaign Performance</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Click any campaign to view detailed analytics and ad set breakdowns
              </p>
            </div>
          </div>
          <Filters />
          <CampaignTable />
        </div>
      </main>

      {/* Footer */}
      <Footer />

      {/* Modals */}
      <CampaignDetail />
      <ReportBuilder />
      <ApiConnectionPanel />
    </div>
  );
};

export default AppLayout;
