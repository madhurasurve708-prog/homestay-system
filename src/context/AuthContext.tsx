import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  authenticateDemoUser,
  clearStoredSession,
  getStoredSession,
  saveStoredSession,
  type AuthSession,
  type AuthUser,
} from '../services/authService';
import type { StaffRole } from '../types/hms';

interface ExtraDemoAccount {
  id: string;
  username: string;
  password: string;
  name: string;
  role: StaffRole;
  isActive: boolean;
}

interface AuthContextValue {
  session: AuthSession | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (params: { identifier: string; password: string; rememberMe: boolean }) => AuthUser;
  logout: () => void;
  registerDemoStaffCredential: (account: ExtraDemoAccount) => void;
  updateDemoStaffCredential: (username: string, patch: Partial<ExtraDemoAccount>) => void;
}

const EXTRA_ACCOUNTS_KEY = 'sunshine_malvan_demo_extra_staff_v1';

const AuthContext = createContext<AuthContextValue | null>(null);

function loadExtraAccounts(): ExtraDemoAccount[] {
  try {
    const raw = localStorage.getItem(EXTRA_ACCOUNTS_KEY);
    return raw ? (JSON.parse(raw) as ExtraDemoAccount[]) : [];
  } catch {
    return [];
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<AuthSession | null>(() => getStoredSession());
  const [extraAccounts, setExtraAccounts] = useState<ExtraDemoAccount[]>(() => loadExtraAccounts());

  useEffect(() => {
    try {
      localStorage.setItem(EXTRA_ACCOUNTS_KEY, JSON.stringify(extraAccounts));
    } catch {
      // ignore storage errors
    }
  }, [extraAccounts]);

  const login = useCallback(
    ({ identifier, password, rememberMe }: { identifier: string; password: string; rememberMe: boolean }) => {
      const user = authenticateDemoUser(identifier, password, extraAccounts);
      const nextSession: AuthSession = {
        role: user.role,
        name: user.name,
        user,
        rememberMe,
        signedInAt: new Date().toISOString(),
      };
      saveStoredSession(nextSession);
      setSession(nextSession);
      return user;
    },
    [extraAccounts]
  );

  const logout = useCallback(() => {
    clearStoredSession();
    setSession(null);
  }, []);

  const registerDemoStaffCredential = useCallback((account: ExtraDemoAccount) => {
    setExtraAccounts((prev) => [
      ...prev.filter((a) => a.username !== account.username),
      account,
    ]);
  }, []);

  const updateDemoStaffCredential = useCallback((username: string, patch: Partial<ExtraDemoAccount>) => {
    setExtraAccounts((prev) =>
      prev.map((a) => (a.username === username ? { ...a, ...patch } : a))
    );
  }, []);

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        isAuthenticated: Boolean(session?.user),
        login,
        logout,
        registerDemoStaffCredential,
        updateDemoStaffCredential,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider.');
  }
  return ctx;
}

