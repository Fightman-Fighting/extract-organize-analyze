import { supabase } from '@/lib/supabase';
import type { AdAccount, Campaign, DailyMetric, DemographicData, PlacementData } from '@/data/mockData';

// ── Types ──────────────────────────────────────────────────────────────────────

export interface MetaApiError {
  message: string;
  code: string | number;
  type: string;
  isMetaError: boolean;
  isTokenExpired: boolean;
  fbtrace_id?: string;
}

export interface ApiLog {
  id: string;
  time: string;
  method: string;
  endpoint: string;
  status: number;
  duration: string;
  action: string;
}

export interface TokenInfo {
  accessToken: string;
  tokenType: string;
  expiresIn: number; // seconds
}

export interface FetchAllResult {
  campaigns: Campaign[];
  dailyMetrics: DailyMetric[];
  demographics: DemographicData[];
  placements: PlacementData[];
}

// ── Credential storage ─────────────────────────────────────────────────────────

const STORAGE_KEY_TOKEN = 'meta_ads_access_token';
const STORAGE_KEY_APP_ID = 'meta_ads_app_id';
const STORAGE_KEY_APP_SECRET = 'meta_ads_app_secret';
const STORAGE_KEY_TOKEN_EXPIRY = 'meta_ads_token_expiry';

export function getStoredCredentials() {
  return {
    accessToken: localStorage.getItem(STORAGE_KEY_TOKEN) || '',
    appId: localStorage.getItem(STORAGE_KEY_APP_ID) || '',
    appSecret: localStorage.getItem(STORAGE_KEY_APP_SECRET) || '',
    tokenExpiry: localStorage.getItem(STORAGE_KEY_TOKEN_EXPIRY) || '',
  };
}

export function storeCredentials(accessToken: string, appId: string, appSecret: string, expiresInSeconds?: number) {
  localStorage.setItem(STORAGE_KEY_TOKEN, accessToken);
  localStorage.setItem(STORAGE_KEY_APP_ID, appId);
  localStorage.setItem(STORAGE_KEY_APP_SECRET, appSecret);
  if (expiresInSeconds) {
    const expiry = new Date(Date.now() + expiresInSeconds * 1000).toISOString();
    localStorage.setItem(STORAGE_KEY_TOKEN_EXPIRY, expiry);
  }
}

export function clearCredentials() {
  localStorage.removeItem(STORAGE_KEY_TOKEN);
  localStorage.removeItem(STORAGE_KEY_APP_ID);
  localStorage.removeItem(STORAGE_KEY_APP_SECRET);
  localStorage.removeItem(STORAGE_KEY_TOKEN_EXPIRY);
}

export function isTokenExpiringSoon(): boolean {
  const expiry = localStorage.getItem(STORAGE_KEY_TOKEN_EXPIRY);
  if (!expiry) return false;
  const expiryDate = new Date(expiry);
  const threeDaysFromNow = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
  return expiryDate < threeDaysFromNow;
}

export function getTokenExpiryDays(): number | null {
  const expiry = localStorage.getItem(STORAGE_KEY_TOKEN_EXPIRY);
  if (!expiry) return null;
  const diff = new Date(expiry).getTime() - Date.now();
  return Math.max(0, Math.round(diff / (24 * 60 * 60 * 1000)));
}

// ── API call helper ────────────────────────────────────────────────────────────

let apiLogs: ApiLog[] = [];
let logIdCounter = 0;

export function getApiLogs(): ApiLog[] {
  return [...apiLogs];
}

export function clearApiLogs() {
  apiLogs = [];
}

async function callProxy(
  action: string,
  params: Record<string, any> = {}
): Promise<any> {
  const start = performance.now();
  const accessToken = params.accessToken || localStorage.getItem(STORAGE_KEY_TOKEN) || '';

  // Build log entry
  const endpointMap: Record<string, string> = {
    validate_token: '/v19.0/me',
    fetch_accounts: '/v19.0/me/adaccounts',
    fetch_campaigns: `/v19.0/${params.accountId || 'act_xxx'}/campaigns+insights`,
    fetch_adsets: `/v19.0/${params.accountId || 'act_xxx'}/adsets`,
    fetch_insights: `/v19.0/${params.accountId || 'act_xxx'}/insights`,
    fetch_demographics: `/v19.0/${params.accountId || 'act_xxx'}/insights?breakdowns=age,gender`,
    fetch_placements: `/v19.0/${params.accountId || 'act_xxx'}/insights?breakdowns=placement`,
    refresh_token: '/v19.0/oauth/access_token',
    fetch_all: `/v19.0/${params.accountId || 'act_xxx'}/[campaigns+insights+adsets]`,
  };

  const logEntry: ApiLog = {
    id: `log_${++logIdCounter}`,
    time: new Date().toLocaleTimeString('en-US', { hour12: false }),
    method: action === 'refresh_token' ? 'POST' : 'GET',
    endpoint: endpointMap[action] || `/v19.0/${action}`,
    status: 0,
    duration: '0ms',
    action,
  };

  try {
    const { data, error } = await supabase.functions.invoke('meta-api-proxy', {
      body: {
        action,
        accessToken,
        ...params,
      },
    });

    const duration = Math.round(performance.now() - start);
    logEntry.duration = `${duration}ms`;

    if (error) {
      logEntry.status = 500;
      apiLogs.unshift(logEntry);
      if (apiLogs.length > 50) apiLogs.pop();
      throw { message: error.message || 'Edge function error', code: 'EDGE_FUNCTION_ERROR', type: 'EdgeFunctionError', isMetaError: false, isTokenExpired: false };
    }

    if (!data.success) {
      const apiError = data.error as MetaApiError;
      logEntry.status = apiError.isTokenExpired ? 401 : 400;
      apiLogs.unshift(logEntry);
      if (apiLogs.length > 50) apiLogs.pop();
      throw apiError;
    }

    logEntry.status = 200;
    apiLogs.unshift(logEntry);
    if (apiLogs.length > 50) apiLogs.pop();

    return data.data;
  } catch (err: any) {
    if (!logEntry.status) {
      const duration = Math.round(performance.now() - start);
      logEntry.duration = `${duration}ms`;
      logEntry.status = err.isTokenExpired ? 401 : 500;
      apiLogs.unshift(logEntry);
      if (apiLogs.length > 50) apiLogs.pop();
    }
    throw err;
  }
}

// ── Public API methods ─────────────────────────────────────────────────────────

export async function validateToken(accessToken: string): Promise<{ valid: boolean; user: { id: string; name: string } }> {
  return callProxy('validate_token', { accessToken });
}

export async function fetchAccounts(accessToken: string): Promise<{ accounts: AdAccount[] }> {
  return callProxy('fetch_accounts', { accessToken });
}

export async function fetchCampaigns(accountId: string, dateRange: string): Promise<{ campaigns: Campaign[] }> {
  return callProxy('fetch_campaigns', { accountId, dateRange });
}

export async function fetchAdSets(accountId: string, campaignId?: string): Promise<{ adsets: any[] }> {
  return callProxy('fetch_adsets', { accountId, campaignId });
}

export async function fetchInsights(accountId: string, dateRange: string): Promise<{ dailyMetrics: DailyMetric[] }> {
  return callProxy('fetch_insights', { accountId, dateRange });
}

export async function fetchDemographics(accountId: string): Promise<{ demographics: DemographicData[] }> {
  return callProxy('fetch_demographics', { accountId });
}

export async function fetchPlacements(accountId: string): Promise<{ placements: PlacementData[] }> {
  return callProxy('fetch_placements', { accountId });
}

export async function refreshAccessToken(accessToken: string, appId: string, appSecret: string): Promise<{ token: TokenInfo }> {
  return callProxy('refresh_token', { accessToken, appId, appSecret });
}

export async function fetchAllAccountData(accountId: string, dateRange: string): Promise<FetchAllResult> {
  return callProxy('fetch_all', { accountId, dateRange });
}
