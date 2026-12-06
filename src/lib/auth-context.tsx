'use client';

import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { auth, companies } from './api';
import { AUTH_SESSION_EXPIRED_EVENT } from './auth-events';
import type { User, Company, Profile, LoginResponse, RegisterData, RegisterResponse } from './types';

interface AuthContextValue {
  user: User | null;
  profile: Profile | null;
  company: Company | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<LoginResponse>;
  register: (data: RegisterData) => Promise<RegisterResponse>;
  logout: () => void;
  refreshCompany: () => Promise<void>;
  setCompany: (company: Company) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [company, setCompany] = useState<Company | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshCompany = useCallback(async () => {
    try {
      const currentCompany = await companies.getCurrent();
      setCompany(currentCompany);
    } catch {
      // Company fetch failed, might not have one yet
    }
  }, []);

  useEffect(() => {
    const initAuth = async () => {
      if (!auth.isAuthenticated()) {
        setIsLoading(false);
        return;
      }

      try {
        await refreshCompany();
      } catch {
        // If token is invalid, clear it
        auth.logout();
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();
  }, [refreshCompany]);

  useEffect(() => {
    const onSessionExpired = () => {
      setUser(null);
      setProfile(null);
      setCompany(null);
      router.push('/login');
    };
    window.addEventListener(AUTH_SESSION_EXPIRED_EVENT, onSessionExpired);
    return () => window.removeEventListener(AUTH_SESSION_EXPIRED_EVENT, onSessionExpired);
  }, [router]);

  const login = async (email: string, password: string): Promise<LoginResponse> => {
    const response = await auth.login(email, password);
    setUser(response.user);
    if (response.profile) setProfile(response.profile);
    if (response.company) setCompany(response.company);
    return response;
  };

  const register = async (data: RegisterData): Promise<RegisterResponse> => {
    const response = await auth.register(data);
    setUser(response.user);
    if (response.profile) setProfile(response.profile);
    if (response.company) setCompany(response.company);
    return response;
  };

  const logout = () => {
    setUser(null);
    setProfile(null);
    setCompany(null);
    auth.logout();
    router.push('/login');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        company,
        isAuthenticated: auth.isAuthenticated(),
        isLoading,
        login,
        register,
        logout,
        refreshCompany,
        setCompany,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
