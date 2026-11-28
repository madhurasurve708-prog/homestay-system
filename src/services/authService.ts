import { DEMO_CREDENTIALS } from '../data/demoCredentials';
import type { StaffRole } from '../types/hms';

export type { StaffRole };

export interface AuthUser {
  id: string;
  username: string;
  name: string;
  email?: string;
  role: StaffRole;
}

export interface AuthSession {
  role: StaffRole;
  name: string;
  user: AuthUser;
  rememberMe: boolean;
  signedInAt: string;
}

const SESSION_KEY = 'sunshine_malvan_demo_session_v1';

export function getStoredSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY) ?? sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSession;
    if (!parsed?.user || !['admin', 'kitchen', 'checkout'].includes(parsed.role)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveStoredSession(session: AuthSession): void {
  const serialized = JSON.stringify(session);
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
  if (session.rememberMe) {
    localStorage.setItem(SESSION_KEY, serialized);
  } else {
    sessionStorage.setItem(SESSION_KEY, serialized);
  }
}

export function clearStoredSession(): void {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
}

/**
 * Frontend-only demonstration authentication.
 * Matches exact configured demo accounts (admin, kitchen01, checkout01)
 * and any additional demo staff accounts added in localStorage during the session.
 */
export function authenticateDemoUser(
  identifier: string,
  password: string,
  extraStaffCredentials: { username: string; password: string; role: StaffRole; name: string; id: string; isActive: boolean }[] = []
): AuthUser {
  const cleanId = identifier.trim().toLowerCase();
  const cleanPass = password;

  const builtIn = DEMO_CREDENTIALS.find(
    (c) =>
      c.username.toLowerCase() === cleanId ||
      c.email.toLowerCase() === cleanId
  );

  if (builtIn) {
    if (builtIn.password !== cleanPass) {
      throw new Error('Incorrect password. Please check your credentials and try again.');
    }
    return {
      id: builtIn.id,
      username: builtIn.username,
      name: builtIn.name,
      email: builtIn.email,
      role: builtIn.role,
    };
  }

  const custom = extraStaffCredentials.find(
    (s) => s.username.toLowerCase() === cleanId
  );

  if (custom) {
    if (!custom.isActive) {
      throw new Error('This demo staff account is currently disabled.');
    }
    if (custom.password !== cleanPass) {
      throw new Error('Incorrect password for this staff account.');
    }
    return {
      id: custom.id,
      username: custom.username,
      name: custom.name,
      role: custom.role,
    };
  }

  throw new Error('No matching Login ID found. Use the demo credentials listed below.');
}
