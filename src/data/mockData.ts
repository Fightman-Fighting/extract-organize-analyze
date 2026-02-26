// Mock data for Meta Ads Analytics Dashboard

export interface AdAccount {
  id: string;
  name: string;
  currency: string;
  timezone: string;
  status: 'active' | 'disabled';
  totalSpend: number;
  totalImpressions: number;
  totalConversions: number;
  roas: number;
}

export interface Campaign {
  id: string;
  accountId: string;
  name: string;
  status: 'active' | 'paused' | 'completed' | 'draft';
  objective: 'conversions' | 'traffic' | 'awareness' | 'engagement' | 'leads' | 'app_installs';
  budget: number;
  budgetType: 'daily' | 'lifetime';
  spend: number;
  impressions: number;
  reach: number;
  clicks: number;
  ctr: number;
  cpc: number;
  cpm: number;
  conversions: number;
  conversionRate: number;
  roas: number;
  frequency: number;
  startDate: string;
  endDate: string;
  adSets: AdSet[];
}

export interface AdSet {
  id: string;
  campaignId: string;
  name: string;
  status: 'active' | 'paused';
  targeting: {
    ageMin: number;
    ageMax: number;
    genders: string[];
    locations: string[];
    interests: string[];
  };
  placement: string[];
  spend: number;
  impressions: number;
  clicks: number;
  conversions: number;
  ctr: number;
  cpc: number;
}

export interface DailyMetric {
  date: string;
  spend: number;
  impressions: number;
  clicks: number;
  conversions: number;
  revenue: number;
}

export interface DemographicData {
  ageGroup: string;
  male: number;
  female: number;
  other: number;
}

export interface PlacementData {
  name: string;
  spend: number;
  impressions: number;
  clicks: number;
  conversions: number;
  color: string;
}

export const adAccounts: AdAccount[] = [
  {
    id: 'act_1001',
    name: 'TechFlow Solutions - US',
    currency: 'USD',
    timezone: 'America/New_York',
    status: 'active',
    totalSpend: 47832.50,
    totalImpressions: 8945210,
    totalConversions: 3842,
    roas: 4.82,
  },
  {
    id: 'act_1002',
    name: 'TechFlow Solutions - EU',
    currency: 'EUR',
    timezone: 'Europe/London',
    status: 'active',
    totalSpend: 31245.80,
    totalImpressions: 5621340,
    totalConversions: 2156,
    roas: 3.95,
  },
  {
    id: 'act_1003',
    name: 'TechFlow Mobile App',
    currency: 'USD',
    timezone: 'America/Los_Angeles',
    status: 'active',
    totalSpend: 18920.30,
    totalImpressions: 3245670,
    totalConversions: 1523,
    roas: 5.21,
  },
  {
    id: 'act_1004',
    name: 'TechFlow Brand Awareness',
    currency: 'USD',
    timezone: 'America/Chicago',
    status: 'disabled',
    totalSpend: 8450.00,
    totalImpressions: 2134560,
    totalConversions: 412,
    roas: 2.15,
  },
];

const createAdSets = (campaignId: string, campaignName: string): AdSet[] => [
  {
    id: `${campaignId}_as1`,
    campaignId,
    name: `${campaignName} - Broad Audience`,
    status: 'active',
    targeting: {
      ageMin: 25,
      ageMax: 54,
      genders: ['All'],
      locations: ['United States'],
      interests: ['Technology', 'Software', 'Business'],
    },
    placement: ['Facebook Feed', 'Instagram Feed'],
    spend: Math.random() * 2000 + 500,
    impressions: Math.floor(Math.random() * 200000 + 50000),
    clicks: Math.floor(Math.random() * 5000 + 1000),
    conversions: Math.floor(Math.random() * 200 + 30),
    ctr: +(Math.random() * 3 + 1).toFixed(2),
    cpc: +(Math.random() * 1.5 + 0.3).toFixed(2),
  },
  {
    id: `${campaignId}_as2`,
    campaignId,
    name: `${campaignName} - Lookalike 1%`,
    status: 'active',
    targeting: {
      ageMin: 18,
      ageMax: 44,
      genders: ['All'],
      locations: ['United States'],
      interests: ['Digital Marketing', 'E-commerce'],
    },
    placement: ['Facebook Feed', 'Instagram Stories', 'Audience Network'],
    spend: Math.random() * 1500 + 300,
    impressions: Math.floor(Math.random() * 150000 + 30000),
    clicks: Math.floor(Math.random() * 4000 + 800),
    conversions: Math.floor(Math.random() * 150 + 20),
    ctr: +(Math.random() * 2.5 + 0.8).toFixed(2),
    cpc: +(Math.random() * 1.2 + 0.25).toFixed(2),
  },
  {
    id: `${campaignId}_as3`,
    campaignId,
    name: `${campaignName} - Retargeting`,
    status: 'paused',
    targeting: {
      ageMin: 21,
      ageMax: 65,
      genders: ['All'],
      locations: ['United States', 'Canada'],
      interests: ['Website Visitors', 'Cart Abandoners'],
    },
    placement: ['Facebook Feed', 'Instagram Feed', 'Messenger'],
    spend: Math.random() * 800 + 200,
    impressions: Math.floor(Math.random() * 80000 + 15000),
    clicks: Math.floor(Math.random() * 3000 + 500),
    conversions: Math.floor(Math.random() * 100 + 15),
    ctr: +(Math.random() * 4 + 1.5).toFixed(2),
    cpc: +(Math.random() * 0.8 + 0.15).toFixed(2),
  },
];

export const campaigns: Campaign[] = [
  {
    id: 'camp_001',
    accountId: 'act_1001',
    name: 'Q1 2026 - Product Launch',
    status: 'active',
    objective: 'conversions',
    budget: 15000,
    budgetType: 'lifetime',
    spend: 8432.50,
    impressions: 1245680,
    reach: 892340,
    clicks: 34521,
    ctr: 2.77,
    cpc: 0.24,
    cpm: 6.77,
    conversions: 1245,
    conversionRate: 3.61,
    roas: 5.82,
    frequency: 1.40,
    startDate: '2026-01-15',
    endDate: '2026-03-31',
    adSets: createAdSets('camp_001', 'Product Launch'),
  },
  {
    id: 'camp_002',
    accountId: 'act_1001',
    name: 'Evergreen - Lead Generation',
    status: 'active',
    objective: 'leads',
    budget: 250,
    budgetType: 'daily',
    spend: 6234.80,
    impressions: 982450,
    reach: 654320,
    clicks: 28934,
    ctr: 2.95,
    cpc: 0.22,
    cpm: 6.35,
    conversions: 892,
    conversionRate: 3.08,
    roas: 4.15,
    frequency: 1.50,
    startDate: '2025-11-01',
    endDate: '2026-06-30',
    adSets: createAdSets('camp_002', 'Lead Gen'),
  },
  {
    id: 'camp_003',
    accountId: 'act_1001',
    name: 'Brand Awareness - Video',
    status: 'active',
    objective: 'awareness',
    budget: 8000,
    budgetType: 'lifetime',
    spend: 5621.30,
    impressions: 2345120,
    reach: 1823450,
    clicks: 12345,
    ctr: 0.53,
    cpc: 0.46,
    cpm: 2.40,
    conversions: 234,
    conversionRate: 1.90,
    roas: 2.10,
    frequency: 1.29,
    startDate: '2026-01-01',
    endDate: '2026-04-30',
    adSets: createAdSets('camp_003', 'Brand Video'),
  },
  {
    id: 'camp_004',
    accountId: 'act_1001',
    name: 'Retargeting - Cart Abandoners',
    status: 'active',
    objective: 'conversions',
    budget: 100,
    budgetType: 'daily',
    spend: 4523.90,
    impressions: 456780,
    reach: 234560,
    clicks: 18923,
    ctr: 4.14,
    cpc: 0.24,
    cpm: 9.90,
    conversions: 678,
    conversionRate: 3.58,
    roas: 8.45,
    frequency: 1.95,
    startDate: '2025-12-01',
    endDate: '2026-12-31',
    adSets: createAdSets('camp_004', 'Retargeting'),
  },
  {
    id: 'camp_005',
    accountId: 'act_1001',
    name: 'Holiday Sale - Flash Promo',
    status: 'completed',
    objective: 'conversions',
    budget: 12000,
    budgetType: 'lifetime',
    spend: 11980.00,
    impressions: 1876540,
    reach: 1234560,
    clicks: 45678,
    ctr: 2.43,
    cpc: 0.26,
    cpm: 6.38,
    conversions: 1523,
    conversionRate: 3.33,
    roas: 6.72,
    frequency: 1.52,
    startDate: '2025-11-20',
    endDate: '2025-12-31',
    adSets: createAdSets('camp_005', 'Holiday Sale'),
  },
  {
    id: 'camp_006',
    accountId: 'act_1001',
    name: 'Instagram Stories - Fashion',
    status: 'active',
    objective: 'engagement',
    budget: 150,
    budgetType: 'daily',
    spend: 3456.70,
    impressions: 1567890,
    reach: 1123450,
    clicks: 23456,
    ctr: 1.50,
    cpc: 0.15,
    cpm: 2.20,
    conversions: 345,
    conversionRate: 1.47,
    roas: 3.25,
    frequency: 1.40,
    startDate: '2026-01-10',
    endDate: '2026-04-10',
    adSets: createAdSets('camp_006', 'IG Stories'),
  },
  {
    id: 'camp_007',
    accountId: 'act_1002',
    name: 'EU Market Expansion',
    status: 'active',
    objective: 'traffic',
    budget: 200,
    budgetType: 'daily',
    spend: 7845.20,
    impressions: 1345670,
    reach: 987650,
    clicks: 31234,
    ctr: 2.32,
    cpc: 0.25,
    cpm: 5.83,
    conversions: 567,
    conversionRate: 1.82,
    roas: 3.45,
    frequency: 1.36,
    startDate: '2026-01-01',
    endDate: '2026-06-30',
    adSets: createAdSets('camp_007', 'EU Expansion'),
  },
  {
    id: 'camp_008',
    accountId: 'act_1002',
    name: 'UK Spring Campaign',
    status: 'paused',
    objective: 'conversions',
    budget: 10000,
    budgetType: 'lifetime',
    spend: 4567.80,
    impressions: 876540,
    reach: 654320,
    clicks: 19876,
    ctr: 2.27,
    cpc: 0.23,
    cpm: 5.21,
    conversions: 423,
    conversionRate: 2.13,
    roas: 3.89,
    frequency: 1.34,
    startDate: '2026-02-01',
    endDate: '2026-05-31',
    adSets: createAdSets('camp_008', 'UK Spring'),
  },
  {
    id: 'camp_009',
    accountId: 'act_1003',
    name: 'App Install - iOS',
    status: 'active',
    objective: 'app_installs',
    budget: 180,
    budgetType: 'daily',
    spend: 5432.10,
    impressions: 987650,
    reach: 765430,
    clicks: 25678,
    ctr: 2.60,
    cpc: 0.21,
    cpm: 5.50,
    conversions: 892,
    conversionRate: 3.47,
    roas: 5.67,
    frequency: 1.29,
    startDate: '2026-01-15',
    endDate: '2026-06-15',
    adSets: createAdSets('camp_009', 'iOS Install'),
  },
  {
    id: 'camp_010',
    accountId: 'act_1003',
    name: 'App Install - Android',
    status: 'active',
    objective: 'app_installs',
    budget: 150,
    budgetType: 'daily',
    spend: 4321.50,
    impressions: 876540,
    reach: 654320,
    clicks: 21345,
    ctr: 2.44,
    cpc: 0.20,
    cpm: 4.93,
    conversions: 756,
    conversionRate: 3.54,
    roas: 4.89,
    frequency: 1.34,
    startDate: '2026-01-15',
    endDate: '2026-06-15',
    adSets: createAdSets('camp_010', 'Android Install'),
  },
  {
    id: 'camp_011',
    accountId: 'act_1001',
    name: 'Webinar Registration Drive',
    status: 'draft',
    objective: 'leads',
    budget: 5000,
    budgetType: 'lifetime',
    spend: 0,
    impressions: 0,
    reach: 0,
    clicks: 0,
    ctr: 0,
    cpc: 0,
    cpm: 0,
    conversions: 0,
    conversionRate: 0,
    roas: 0,
    frequency: 0,
    startDate: '2026-03-01',
    endDate: '2026-03-31',
    adSets: [],
  },
  {
    id: 'camp_012',
    accountId: 'act_1002',
    name: 'DACH Region - B2B SaaS',
    status: 'active',
    objective: 'leads',
    budget: 300,
    budgetType: 'daily',
    spend: 8932.40,
    impressions: 1234560,
    reach: 876540,
    clicks: 27654,
    ctr: 2.24,
    cpc: 0.32,
    cpm: 7.23,
    conversions: 645,
    conversionRate: 2.33,
    roas: 4.12,
    frequency: 1.41,
    startDate: '2025-12-15',
    endDate: '2026-06-15',
    adSets: createAdSets('camp_012', 'DACH B2B'),
  },
];

// Generate 30 days of daily metrics
export const generateDailyMetrics = (accountId?: string): DailyMetric[] => {
  const metrics: DailyMetric[] = [];
  const baseDate = new Date('2026-01-27');
  
  for (let i = 29; i >= 0; i--) {
    const date = new Date(baseDate);
    date.setDate(date.getDate() - i);
    
    const dayOfWeek = date.getDay();
    const weekendMultiplier = (dayOfWeek === 0 || dayOfWeek === 6) ? 0.7 : 1;
    const trendMultiplier = 1 + (29 - i) * 0.008;
    
    const baseSpend = accountId === 'act_1002' ? 800 : accountId === 'act_1003' ? 500 : 1200;
    
    const spend = +(baseSpend * weekendMultiplier * trendMultiplier * (0.85 + Math.random() * 0.3)).toFixed(2);
    const impressions = Math.floor(spend * (750 + Math.random() * 250));
    const clicks = Math.floor(impressions * (0.015 + Math.random() * 0.02));
    const conversions = Math.floor(clicks * (0.025 + Math.random() * 0.02));
    const revenue = +(conversions * (35 + Math.random() * 25)).toFixed(2);
    
    metrics.push({
      date: date.toISOString().split('T')[0],
      spend,
      impressions,
      clicks,
      conversions,
      revenue,
    });
  }
  
  return metrics;
};

export const demographicData: DemographicData[] = [
  { ageGroup: '18-24', male: 12, female: 15, other: 2 },
  { ageGroup: '25-34', male: 28, female: 32, other: 4 },
  { ageGroup: '35-44', male: 22, female: 18, other: 3 },
  { ageGroup: '45-54', male: 14, female: 11, other: 2 },
  { ageGroup: '55-64', male: 8, female: 6, other: 1 },
  { ageGroup: '65+', male: 4, female: 3, other: 0 },
];

export const placementData: PlacementData[] = [
  { name: 'Facebook Feed', spend: 18432, impressions: 4523100, clicks: 98234, conversions: 2345, color: '#1877F2' },
  { name: 'Instagram Feed', spend: 12345, impressions: 3245670, clicks: 67890, conversions: 1567, color: '#E4405F' },
  { name: 'Instagram Stories', spend: 8765, impressions: 2345670, clicks: 45678, conversions: 987, color: '#C13584' },
  { name: 'Facebook Stories', spend: 4321, impressions: 1234560, clicks: 23456, conversions: 543, color: '#4267B2' },
  { name: 'Audience Network', spend: 3456, impressions: 987650, clicks: 12345, conversions: 321, color: '#898F9C' },
  { name: 'Messenger', spend: 2134, impressions: 654320, clicks: 8765, conversions: 198, color: '#0084FF' },
  { name: 'Reels', spend: 5678, impressions: 1876540, clicks: 34567, conversions: 756, color: '#FA7E1E' },
];

export const objectiveLabels: Record<string, string> = {
  conversions: 'Conversions',
  traffic: 'Traffic',
  awareness: 'Brand Awareness',
  engagement: 'Engagement',
  leads: 'Lead Generation',
  app_installs: 'App Installs',
};

export const statusColors: Record<string, { bg: string; text: string; dot: string }> = {
  active: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', dot: 'bg-emerald-400' },
  paused: { bg: 'bg-amber-500/10', text: 'text-amber-400', dot: 'bg-amber-400' },
  completed: { bg: 'bg-blue-500/10', text: 'text-blue-400', dot: 'bg-blue-400' },
  draft: { bg: 'bg-slate-500/10', text: 'text-slate-400', dot: 'bg-slate-400' },
  disabled: { bg: 'bg-red-500/10', text: 'text-red-400', dot: 'bg-red-400' },
};

export const formatCurrency = (value: number, currency = 'USD'): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
};

export const formatNumber = (value: number): string => {
  if (value >= 1000000) return `${(value / 1000000).toFixed(2)}M`;
  if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
  return value.toLocaleString();
};

export const formatPercent = (value: number): string => {
  return `${value.toFixed(2)}%`;
};
