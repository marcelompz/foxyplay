import type { Transaction } from '@/types';
import { apiClient } from './api-client';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

async function apiRequest(endpoint: string, options: RequestInit = {}) {
  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(url, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...options.headers },
      credentials: 'include',
      signal: controller.signal,
    });
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data?.message || data?.error || 'Request failed');
    }
    const data = await response.json();
    if (data && typeof data === 'object' && 'success' in data && 'data' in data) {
      return data.data;
    }
    return data;
  } finally {
    clearTimeout(timeoutId);
  }
}

type ExtendedUser = {
  id: string;
  email: string;
  name: string;
  emailVerified: boolean;
  theme: 'light' | 'dark' | 'system';
  language: string;
  createdAt: string;
  updatedAt: string;
  image?: string | null;
  balance: number;
  bonusBalance: number;
  adminWallet?: number;
  favoriteGames?: string[];
};

type WalletAmount = { amount: number; currency?: string; provider?: string; paymentMethod?: string };

type TxResponse = {
  transactionId: string;
  status: string;
  id?: string;
  _id?: string;
  newBalance?: number;
  message?: string;
};

async function depositOrWithdraw(
  promise: Promise<{ transactionId: string; status: string }>,
  data: WalletAmount,
): Promise<TxResponse> {
  const result = await promise;
  return {
    ...result,
    id: result.transactionId,
    _id: result.transactionId,
    message: 'OK',
  };
}

async function getProfile(): Promise<ExtendedUser> {
  const identity = await apiClient.identity.me();
  if (!identity) {
    throw new Error('Not authenticated');
  }
  const wallet = await apiClient.wallet.getBalance();
  return {
    ...identity,
    balance: wallet.balance,
    bonusBalance: 0,
    adminWallet: 0,
  } as ExtendedUser;
}

export const api = {
  auth: {
    register: (userData: { email: string; password: string; name?: string }) =>
      apiClient.identity.register({
        email: userData.email,
        password: userData.password,
        name: userData.name || userData.email.split('@')[0],
      }),
    login: (credentials: { email: string; password: string }) =>
      apiClient.identity.login({ email: credentials.email, password: credentials.password }),
    logout: () => apiClient.identity.logout(),
    verifyEmail: (token: string) => apiClient.identity.verifyEmail({ token }),
    resendVerification: (email: string) => apiClient.identity.sendEmailVerification({ email }),
    resetPassword: (token: string, newPassword: string) =>
      apiClient.identity.resetPassword({ token, newPassword }),
  },

  casino: {
    listGames: () => apiClient.gaming.listGames(),
    getGame: (id: string) => apiClient.gaming.getGame({ id }),
    startRound: (gameId: string, currency: string) =>
      apiClient.gaming.startRound({ gameId, currency }),
    endRound: (roundId: string) => apiClient.gaming.endRound({ roundId }),
    listRounds: () => apiClient.gaming.listRounds(),
    listCategories: () => apiClient.lobby.listCategories(),
    getCategoryBySlug: (slug: string) => apiClient.lobby.getCategoryBySlug({ slug }),
    getFeatured: () => apiClient.lobby.getFeatured(),
    search: (q: string) => apiClient.lobby.search({ q }),
  },

  games: {
    getAll: (params?: { category?: string; search?: string }) =>
      apiRequest('/games', params ? { method: 'GET' } : {}),
    getBySlug: (slug: string) => apiRequest(`/games/${slug}`),
    getJackpots: () => apiRequest('/games/jackpots'),
    getSports: () => apiRequest('/games/sports'),
    getMatches: (sport?: string) => apiRequest(`/games/matches${sport ? `?sport=${sport}` : ''}`),
    getMatchById: (id: string) => apiRequest(`/games/matches/${id}`),
    launch: (token?: string, data?: { vendorCode: string; gameCode: string; language?: string }) =>
      apiRequest('/launch', {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: JSON.stringify(data),
      }),
  },

  slots: {
    createSession: (token?: string, gameSlug?: string) =>
      apiRequest('/slots/session', {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: JSON.stringify({ gameSlug }),
      }),
    closeSession: (token?: string) =>
      apiRequest('/slots/close', {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      }),
  },

  promotions: {
    getAll: (params?: { type?: string; isActive?: boolean }) => apiRequest('/promotions'),
    getBySlug: (slug: string) => apiRequest(`/promotions/${slug}`),
  },

  transactions: {
    getAll: (_token?: string, days?: number, _params?: unknown) =>
      apiClient.wallet.listTransactions({ limit: days ?? 50, page: 1 }).then((r) =>
        r.items as unknown as Transaction[],
      ),
    getBets: (token?: string | null, params?: unknown, days?: number) =>
      apiRequest('/transactions/bets', days ? { method: 'GET' } : {}),
    deposit: (_token?: string, data?: WalletAmount) =>
      depositOrWithdraw(
        apiClient.wallet.deposit({
          amount: data?.amount ?? 0,
          currency: data?.currency ?? 'USD',
          provider: data?.provider ?? data?.paymentMethod,
        }),
        data ?? { amount: 0 },
      ),
    withdraw: (_token?: string, data?: WalletAmount) =>
      depositOrWithdraw(
        apiClient.wallet.withdraw({
          amount: data?.amount ?? 0,
          currency: data?.currency ?? 'USD',
          provider: data?.provider ?? data?.paymentMethod,
        }),
        data ?? { amount: 0 },
      ),
    placeBet: (_token?: string, data?: { amount?: number; currency?: string; stake?: number; selections?: unknown }) =>
      depositOrWithdraw(
        apiClient.wallet.deposit({
          amount: data?.stake ?? data?.amount ?? 0,
          currency: data?.currency ?? 'USD',
        }),
        { amount: data?.stake ?? data?.amount ?? 0, currency: data?.currency ?? 'USD' },
      ),
  },

  user: {
    getMe: (_token?: string) => getProfile(),
    getProfile: (_token?: string) => getProfile(),
    toggleFavorite: (_token?: string, _gameId?: string) => apiRequest('/users/favorites', { method: 'POST' }),
  },

  admin: {
    getPendingRequests: (_token?: string) => apiRequest('/admin/pending'),
    approveTransaction: (_token?: string, transactionId?: string) =>
      apiRequest(`/admin/${transactionId}/approve`, { method: 'POST' }),
    rejectTransaction: (_token?: string, transactionId?: string) =>
      apiRequest(`/admin/${transactionId}/reject`, { method: 'POST' }),
    adminBuyIn: (_token?: string, amount?: number) =>
      apiRequest('/admin/buy-in', { method: 'POST', body: JSON.stringify({ amount }) }),
    adminTransfer: (_token?: string, data?: { targetPhone: string; amount: number; isWithdraw?: boolean }) =>
      apiRequest('/admin/transfer', { method: 'POST', body: JSON.stringify(data) }),
    getFinancialLogs: (_token?: string, days?: number) => apiRequest('/admin/financial-logs'),
    getUsers: (_token?: string, search?: string) => apiRequest('/admin/users'),
    getUserActivity: (_token: string, _phone: string, days?: number) => apiRequest('/admin/users/activity'),
    getUserBets: (token: string, _phone: string, days?: number) => apiRequest('/admin/users/bets'),
  },
};
