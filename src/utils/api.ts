import type { DatabaseState } from '../types.ts';

const API_BASE = '/api';

let currentToken: string | null = null;

export function setAuthToken(token: string | null) {
  currentToken = token;
  if (typeof window !== 'undefined') {
    if (token) {
      window.localStorage.setItem('silsilah_auth_token', token);
    } else {
      window.localStorage.removeItem('silsilah_auth_token');
    }
  }
}

export function loadSavedToken(): string | null {
  if (typeof window !== 'undefined') {
    const saved = window.localStorage.getItem('silsilah_auth_token');
    currentToken = saved;
    return saved;
  }
  return null;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (currentToken) {
    headers.Authorization = `Bearer ${currentToken}`;
  }
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Terjadi kesalahan (${res.status})`);
  }
  return data as T;
}

export interface BootstrapResponse {
  familyName: string;
  familyMotto: string;
  regions: DatabaseState['regions'];
  members: DatabaseState['members'];
  committee: DatabaseState['committee'];
  gallery: DatabaseState['gallery'];
  events: DatabaseState['events'];
  activityLogs: DatabaseState['activityLogs'];
  users: Omit<DatabaseState['users'][number], 'passwordHash'>[];
  currentUser: Omit<DatabaseState['users'][number], 'passwordHash'> | null;
}
