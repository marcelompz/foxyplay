'use client';

import { createContext, useCallback, useContext, useEffect, useState, ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { User } from '@/types';
import { useSocketSync } from './use-socket-sync';

const API_BASE_URL = process.env.OPENORA_API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3010';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (email: string, password: string, name?: string) => Promise<boolean>;
  logout: () => Promise<void>;
  updateUser: (updates: Partial<User>) => void;
  refreshBalance: () => Promise<void>;
  openLogin: () => void;
  openRegister: () => void;
  closeAuth: () => void;
  isLoginOpen: boolean;
  isRegisterOpen: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

async function apiRequest(endpoint: string, options: RequestInit = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const response = await fetch(url, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers },
    credentials: 'include',
  });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data?.message || data?.error || 'Request failed');
  }
  return response.json();
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const pathname = usePathname();

  const fetchMe = useCallback(async () => {
    try {
      const profile = await apiRequest('/identity/me', { method: 'GET' });
      if (profile) {
        const u = profile as User;
        setUser(u);
        setToken('authenticated');
        localStorage.setItem('user', JSON.stringify(u));
      }
    } catch {
      setUser(null);
      setToken(null);
      localStorage.removeItem('user');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        setToken('authenticated');
      } catch {
        localStorage.removeItem('user');
      }
    }
    fetchMe();
  }, [fetchMe]);

  const handleAuthLogout = useCallback(() => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('user');
  }, []);

  useEffect(() => {
    window.addEventListener('auth:logout', handleAuthLogout);
    return () => window.removeEventListener('auth:logout', handleAuthLogout);
  }, [handleAuthLogout]);

  const login = async (email: string, password: string) => {
    await apiRequest('/identity/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    await fetchMe();
    return true;
  };

  const register = async (email: string, password: string, name?: string) => {
    await apiRequest('/identity/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name: name || email.split('@')[0] }),
    });
    return await login(email, password);
  };

  const logout = async () => {
    try {
      await apiRequest('/identity/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    setUser(null);
    setToken(null);
    localStorage.removeItem('user');
    window.dispatchEvent(new Event('auth:logout'));
  };

  const updateUser = useCallback((updates: Partial<User>) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, ...updates };
      localStorage.setItem('user', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const refreshBalance = useCallback(async () => {
    if (!user) return;
    try {
      const profile = await apiRequest('/identity/me', { method: 'GET' });
      if (profile) {
        updateUser({
          balance: profile.balance,
          bonusBalance: profile.bonusBalance,
          adminWallet: profile.adminWallet,
        });
      }
    } catch (error) {
      console.error('Failed to refresh balance:', error);
    }
  }, [user, updateUser]);

  useEffect(() => {
    if (user) {
      void refreshBalance();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const openLogin = () => {
    setIsRegisterOpen(false);
    setIsLoginOpen(true);
  };

  const openRegister = () => {
    setIsLoginOpen(false);
    setIsRegisterOpen(true);
  };

  const closeAuth = () => {
    setIsLoginOpen(false);
    setIsRegisterOpen(false);
  };

  useSocketSync(
    refreshBalance,
    useCallback((data: { userId: string; balance: number; isSubAdmin?: boolean }) => {
      if (user && (user.id === data.userId || user._id === data.userId)) {
        updateUser(data.isSubAdmin ? { adminWallet: data.balance } : { balance: data.balance });
      }
    }, [user, updateUser])
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        register,
        logout,
        updateUser,
        refreshBalance,
        isAuthenticated: !!user,
        isLoading,
        openLogin,
        openRegister,
        closeAuth,
        isLoginOpen,
        isRegisterOpen,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
