import React, { createContext, useContext, useState, useMemo, useCallback, useEffect, useRef } from 'react';
import {
  adAccounts as mockAccounts,
  campaigns as mockCampaigns,
  generateDailyMetrics,
  demographicData as mockDemographics,
  placementData as mockPlacements,
  type AdAccount,
  type Campaign,
  type DailyMetric,
  type DemographicData,
  type PlacementData,
} from '@/data/mockData';
import {
  validateToken,
  fetchAccounts,
  fetchAllAccountData,
  refreshAccessToken,
  getStoredCredentials,
  storeCredentials,
  clearCredentials,
  isTokenExpiringSoon,
  getTokenExpiryDays,
  getApiLogs,
  clearApiLogs,
  type MetaApiError,
  type ApiLog,
} from '@/lib/metaApi';

export type SortField = 'name' | 'status' | 'spend' | 'impressions' | 'clicks' | 'ctr' | 'cpc' | 'conversions' | 'roas';
export type SortDirection = 'asc' | 'desc';
export type DateRange = '7d' | '14d' | '30d' | 'custom';

export type DataSource = 'mock' | 'live';
export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error' | 'refreshing';

interface DashboardState {
  // Account
  selectedAccountId: string;
  selectedAccount: AdAccount;
  accounts: AdAccount[];
  setSelectedAccountId: (id: string) => void;

  // Filters
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  statusFilter: string;
  setStatusFilter: (s: string) => void;
  objectiveFilter: string;
  setObjectiveFilter: (o: string) => void;
  dateRange: DateRange;
  setDateRange: (d: DateRange) => void;

  // Sorting
  sortField: SortField;
  sortDirection: SortDirection;
  setSorting: (field: SortField) => void;

  // Data
  filteredCampaigns: Campaign[];
  allCampaigns: Campaign[];
  dailyMetrics: DailyMetric[];
  demographics: DemographicData[];
  placements: PlacementData[];

  // UI State
  selectedCampaignId: string | null;
  setSelectedCampaignId: (id: string | null) => void;
  showReportBuilder: boolean;
  setShowReportBuilder: (show: boolean) => void;
  showApiPanel: boolean;
  setShowApiPanel: (show: boolean) => void;
  isConnected: boolean;
  setIsConnected: (connected: boolean) => void;

  // Aggregated metrics
  totalSpend: number;
  totalImpressions: number;
  totalClicks: number;
  totalConversions: number;
  avgCtr: number;
  avgCpc: number;
  avgRoas: number;
  totalReach: number;

  // ── NEW: Live API fields ──
  dataSource: DataSource;
  connectionStatus: ConnectionStatus;
  connectionError: string | null;
  isLoading: boolean;
  isSyncing: boolean;
  lastSyncTime: string | null;
  tokenExpiryDays: number | null;
  apiLogs: ApiLog[];

  // Credentials (stored in context for the API panel)
  accessToken: string;
  setAccessToken: (t: string) => void;
  appId: string;
  setAppId: (id: string) => void;
  appSecret: string;
  setAppSecret: (s: string) => void;

  // Actions
  connectApi: (token: string, appId: string, appSecret: string) => Promise<void>;
  disconnectApi: () => void;
  refreshData: () => Promise<void>;
  refreshToken: () => Promise<void>;
  refreshApiLogs: () => void;
}

const DashboardContext = createContext<DashboardState | null>(null);

export const useDashboard = () => {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error('useDashboard must be used within DashboardProvider');
  return ctx;
};

export const DashboardProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // ── Credentials ──
  const stored = getStoredCredentials();
  const [accessToken, setAccessToken] = useState(stored.accessToken);
  const [appId, setAppId] = useState(stored.appId);
  const [appSecret, setAppSecret] = useState(stored.appSecret);

  // ── Connection state ──
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('disconnected');
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [dataSource, setDataSource] = useState<DataSource>('mock');
  const [isLoading, setIsLoading] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<string | null>(null);
  const [tokenExpiryDays, setTokenExpiryDays] = useState<number | null>(getTokenExpiryDays());
  const [logSnapshot, setLogSnapshot] = useState<ApiLog[]>([]);

  // ── Live data stores ──
  const [liveAccounts, setLiveAccounts] = useState<AdAccount[]>([]);
  const [liveCampaigns, setLiveCampaigns] = useState<Campaign[]>([]);
  const [liveDailyMetrics, setLiveDailyMetrics] = useState<DailyMetric[]>([]);
  const [liveDemographics, setLiveDemographics] = useState<DemographicData[]>([]);
  const [livePlacements, setLivePlacements] = useState<PlacementData[]>([]);

  // ── Dashboard state ──
  const [selectedAccountId, setSelectedAccountIdRaw] = useState(stored.accessToken ? '' : 'act_1001');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [objectiveFilter, setObjectiveFilter] = useState('all');
  const [dateRange, setDateRange] = useState<DateRange>('30d');
  const [sortField, setSortField] = useState<SortField>('spend');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [selectedCampaignId, setSelectedCampaignId] = useState<string | null>(null);
  const [showReportBuilder, setShowReportBuilder] = useState(false);
  const [showApiPanel, setShowApiPanel] = useState(false);

  const fetchingRef = useRef(false);

  // ── Derived: which data to use ──
  const isLive = dataSource === 'live';
  const isConnected = connectionStatus === 'connected';

  const accounts = isLive && liveAccounts.length > 0 ? liveAccounts : mockAccounts;

  const selectedAccount = useMemo(
    () => accounts.find((a) => a.id === selectedAccountId) || accounts[0],
    [accounts, selectedAccountId]
  );

  // When accounts change and selectedAccountId is empty, pick the first
  useEffect(() => {
    if (!selectedAccountId && accounts.length > 0) {
      setSelectedAccountIdRaw(accounts[0].id);
    }
  }, [accounts, selectedAccountId]);

  const allCampaigns = useMemo(() => {
    if (isLive && liveCampaigns.length > 0) {
      return liveCampaigns.filter((c) => c.accountId === selectedAccountId);
    }
    return mockCampaigns.filter((c) => c.accountId === selectedAccountId);
  }, [isLive, liveCampaigns, selectedAccountId]);

  const dailyMetrics = useMemo(() => {
    if (isLive && liveDailyMetrics.length > 0) return liveDailyMetrics;
    return generateDailyMetrics(selectedAccountId);
  }, [isLive, liveDailyMetrics, selectedAccountId]);

  const demographics = useMemo(() => {
    if (isLive && liveDemographics.length > 0) return liveDemographics;
    return mockDemographics;
  }, [isLive, liveDemographics]);

  const placements = useMemo(() => {
    if (isLive && livePlacements.length > 0) return livePlacements;
    return mockPlacements;
  }, [isLive, livePlacements]);

  // ── Sorting ──
  const setSorting = useCallback(
    (field: SortField) => {
      if (field === sortField) {
        setSortDirection((d) => (d === 'asc' ? 'desc' : 'asc'));
      } else {
        setSortField(field);
        setSortDirection('desc');
      }
    },
    [sortField]
  );

  // ── Filtering ──
  const filteredCampaigns = useMemo(() => {
    let result = [...allCampaigns];
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter((c) => c.name.toLowerCase().includes(q));
    }
    if (statusFilter !== 'all') {
      result = result.filter((c) => c.status === statusFilter);
    }
    if (objectiveFilter !== 'all') {
      result = result.filter((c) => c.objective === objectiveFilter);
    }
    result.sort((a, b) => {
      const aVal = a[sortField as keyof Campaign];
      const bVal = b[sortField as keyof Campaign];
      if (typeof aVal === 'string' && typeof bVal === 'string') {
        return sortDirection === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      }
      return sortDirection === 'asc'
        ? (aVal as number) - (bVal as number)
        : (bVal as number) - (aVal as number);
    });
    return result;
  }, [allCampaigns, searchQuery, statusFilter, objectiveFilter, sortField, sortDirection]);

  // ── Aggregated metrics ──
  const totalSpend = useMemo(() => allCampaigns.reduce((s, c) => s + c.spend, 0), [allCampaigns]);
  const totalImpressions = useMemo(() => allCampaigns.reduce((s, c) => s + c.impressions, 0), [allCampaigns]);
  const totalClicks = useMemo(() => allCampaigns.reduce((s, c) => s + c.clicks, 0), [allCampaigns]);
  const totalConversions = useMemo(() => allCampaigns.reduce((s, c) => s + c.conversions, 0), [allCampaigns]);
  const totalReach = useMemo(() => allCampaigns.reduce((s, c) => s + c.reach, 0), [allCampaigns]);
  const avgCtr = useMemo(
    () => (totalClicks && totalImpressions ? +((totalClicks / totalImpressions) * 100).toFixed(2) : 0),
    [totalClicks, totalImpressions]
  );
  const avgCpc = useMemo(
    () => (totalClicks ? +(totalSpend / totalClicks).toFixed(2) : 0),
    [totalSpend, totalClicks]
  );
  const avgRoas = useMemo(() => {
    const activeCampaigns = allCampaigns.filter((c) => c.roas > 0);
    if (!activeCampaigns.length) return 0;
    return +(activeCampaigns.reduce((s, c) => s + c.roas, 0) / activeCampaigns.length).toFixed(2);
  }, [allCampaigns]);

  // ── API Actions ──

  const fetchAccountData = useCallback(async (accountId: string, range: string) => {
    if (fetchingRef.current) return;
    fetchingRef.current = true;
    setIsSyncing(true);

    try {
      const result = await fetchAllAccountData(accountId, range);

      setLiveCampaigns(result.campaigns || []);
      setLiveDailyMetrics(result.dailyMetrics || []);
      if (result.demographics?.length) setLiveDemographics(result.demographics);
      if (result.placements?.length) setLivePlacements(result.placements);
      setLastSyncTime(new Date().toLocaleTimeString('en-US', { hour12: false }));
      setLogSnapshot(getApiLogs());
    } catch (err: any) {
      console.error('Failed to fetch account data:', err);
      if (err.isTokenExpired) {
        setConnectionError('Access token has expired. Please refresh your token or reconnect.');
        setConnectionStatus('error');
      } else {
        setConnectionError(err.message || 'Failed to fetch data');
      }
    } finally {
      setIsSyncing(false);
      fetchingRef.current = false;
    }
  }, []);

  const connectApi = useCallback(async (token: string, aid: string, secret: string) => {
    setConnectionStatus('connecting');
    setConnectionError(null);

    try {
      // Step 1: Validate the token
      const validation = await validateToken(token);
      if (!validation.valid) {
        throw { message: 'Token validation failed', code: 'INVALID_TOKEN', isTokenExpired: false, isMetaError: false, type: 'ValidationError' };
      }

      // Step 2: Try to exchange for long-lived token if app credentials provided
      let finalToken = token;
      let expiresIn: number | undefined;
      if (aid && secret) {
        try {
          const refreshResult = await refreshAccessToken(token, aid, secret);
          finalToken = refreshResult.token.accessToken;
          expiresIn = refreshResult.token.expiresIn;
        } catch (_e) {
          // If refresh fails, continue with original token
          console.warn('Token refresh failed, using original token');
        }
      }

      // Step 3: Store credentials
      storeCredentials(finalToken, aid, secret, expiresIn);
      setAccessToken(finalToken);
      setAppId(aid);
      setAppSecret(secret);
      setTokenExpiryDays(getTokenExpiryDays());

      // Step 4: Fetch accounts
      const accountResult = await fetchAccounts(finalToken);
      if (accountResult.accounts && accountResult.accounts.length > 0) {
        setLiveAccounts(accountResult.accounts);
        setSelectedAccountIdRaw(accountResult.accounts[0].id);
      }

      // Step 5: Mark connected
      setDataSource('live');
      setConnectionStatus('connected');
      setLogSnapshot(getApiLogs());

      // Step 6: Fetch data for first account
      if (accountResult.accounts?.length > 0) {
        await fetchAccountData(accountResult.accounts[0].id, dateRange);
      }

    } catch (err: any) {
      console.error('Connection failed:', err);
      setConnectionStatus('error');
      setConnectionError(err.message || 'Failed to connect to Meta API');
      setLogSnapshot(getApiLogs());
      throw err;
    }
  }, [dateRange, fetchAccountData]);

  const disconnectApi = useCallback(() => {
    clearCredentials();
    setAccessToken('');
    setAppId('');
    setAppSecret('');
    setConnectionStatus('disconnected');
    setConnectionError(null);
    setDataSource('mock');
    setLiveAccounts([]);
    setLiveCampaigns([]);
    setLiveDailyMetrics([]);
    setLiveDemographics([]);
    setLivePlacements([]);
    setSelectedAccountIdRaw('act_1001');
    setLastSyncTime(null);
    setTokenExpiryDays(null);
    clearApiLogs();
    setLogSnapshot([]);
  }, []);

  const refreshData = useCallback(async () => {
    if (!isConnected || !selectedAccountId) return;
    await fetchAccountData(selectedAccountId, dateRange);
  }, [isConnected, selectedAccountId, dateRange, fetchAccountData]);

  const refreshTokenAction = useCallback(async () => {
    if (!accessToken || !appId || !appSecret) {
      setConnectionError('App ID and App Secret are required to refresh the token');
      return;
    }
    setConnectionStatus('refreshing');
    try {
      const result = await refreshAccessToken(accessToken, appId, appSecret);
      const newToken = result.token.accessToken;
      storeCredentials(newToken, appId, appSecret, result.token.expiresIn);
      setAccessToken(newToken);
      setTokenExpiryDays(getTokenExpiryDays());
      setConnectionStatus('connected');
      setConnectionError(null);
      setLogSnapshot(getApiLogs());
    } catch (err: any) {
      setConnectionError(err.message || 'Token refresh failed');
      setConnectionStatus('error');
      setLogSnapshot(getApiLogs());
    }
  }, [accessToken, appId, appSecret]);

  const refreshApiLogs = useCallback(() => {
    setLogSnapshot(getApiLogs());
  }, []);

  // ── Account switch: re-fetch data ──
  const setSelectedAccountId = useCallback((id: string) => {
    setSelectedAccountIdRaw(id);
    if (isConnected) {
      fetchAccountData(id, dateRange);
    }
  }, [isConnected, dateRange, fetchAccountData]);

  // ── Date range change: re-fetch data ──
  const setDateRangeWithRefresh = useCallback((range: DateRange) => {
    setDateRange(range);
    if (isConnected && selectedAccountId) {
      fetchAccountData(selectedAccountId, range);
    }
  }, [isConnected, selectedAccountId, fetchAccountData]);

  // ── Auto-reconnect on mount if token exists ──
  useEffect(() => {
    const creds = getStoredCredentials();
    if (creds.accessToken) {
      // Attempt silent reconnection
      (async () => {
        try {
          setConnectionStatus('connecting');
          setIsLoading(true);

          const validation = await validateToken(creds.accessToken);
          if (validation.valid) {
            setAccessToken(creds.accessToken);
            setAppId(creds.appId);
            setAppSecret(creds.appSecret);

            const accountResult = await fetchAccounts(creds.accessToken);
            if (accountResult.accounts?.length > 0) {
              setLiveAccounts(accountResult.accounts);
              setSelectedAccountIdRaw(accountResult.accounts[0].id);
              setDataSource('live');
              setConnectionStatus('connected');
              setTokenExpiryDays(getTokenExpiryDays());

              // Check if token needs refresh
              if (isTokenExpiringSoon() && creds.appId && creds.appSecret) {
                try {
                  const refreshResult = await refreshAccessToken(creds.accessToken, creds.appId, creds.appSecret);
                  storeCredentials(refreshResult.token.accessToken, creds.appId, creds.appSecret, refreshResult.token.expiresIn);
                  setAccessToken(refreshResult.token.accessToken);
                  setTokenExpiryDays(getTokenExpiryDays());
                } catch (_e) {
                  console.warn('Auto token refresh failed');
                }
              }

              await fetchAccountData(accountResult.accounts[0].id, dateRange);
            }
          } else {
            setConnectionStatus('disconnected');
            clearCredentials();
          }
        } catch (_err) {
          setConnectionStatus('disconnected');
          // Token might be expired, don't clear — let user see the error
        } finally {
          setIsLoading(false);
          setLogSnapshot(getApiLogs());
        }
      })();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Context value ──
  const value: DashboardState = {
    selectedAccountId,
    selectedAccount,
    accounts,
    setSelectedAccountId,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    objectiveFilter,
    setObjectiveFilter,
    dateRange,
    setDateRange: setDateRangeWithRefresh,
    sortField,
    sortDirection,
    setSorting,
    filteredCampaigns,
    allCampaigns,
    dailyMetrics,
    demographics,
    placements,
    selectedCampaignId,
    setSelectedCampaignId,
    showReportBuilder,
    setShowReportBuilder,
    showApiPanel,
    setShowApiPanel,
    isConnected,
    setIsConnected: () => {}, // No-op, use connectApi/disconnectApi instead
    totalSpend,
    totalImpressions,
    totalClicks,
    totalConversions,
    avgCtr,
    avgCpc,
    avgRoas,
    totalReach,
    // New fields
    dataSource,
    connectionStatus,
    connectionError,
    isLoading,
    isSyncing,
    lastSyncTime,
    tokenExpiryDays,
    apiLogs: logSnapshot,
    accessToken,
    setAccessToken,
    appId,
    setAppId,
    appSecret,
    setAppSecret,
    connectApi,
    disconnectApi,
    refreshData,
    refreshToken: refreshTokenAction,
    refreshApiLogs,
  };

  return <DashboardContext.Provider value={value}>{children}</DashboardContext.Provider>;
};
