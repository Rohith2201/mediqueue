import type { AuthUser } from '../types';

const KEY = 'mediqueue.auth';

export function saveAuth(auth: AuthUser): void {
  localStorage.setItem(KEY, JSON.stringify(auth));
}

export function readAuth(): AuthUser | null {
  const raw = localStorage.getItem(KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    localStorage.removeItem(KEY);
    return null;
  }
}

export function clearAuth(): void {
  localStorage.removeItem(KEY);
}
