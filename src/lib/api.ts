/**
 * Centralized API client : all requests go to ElysiaJS backend.
 * Includes silent token refresh with request queuing and automatic retry.
 */

import { withDeadline } from './with-deadline';
import { env } from './env';
import { triggerGlobalRefresh } from './query-client';
import {
  clearVault,
  dashboardHref,
  getActiveAccount,
  listAccounts,
  removeAccount,
  setActiveAccount,
  updateAccountTokens,
} from '@/store/app-store/accounts';

const IS_LOCAL_API = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(env.NEXT_PUBLIC_API_URL);

/**
 * Call the backend directly (e.g. https://api.startintern.in) in production or when
 * targeting a remote API to avoid the extra Next.js/Netlify proxy hop.
 * Only use `/api/proxy` in local dev against localhost so LAN mobile testing still works.
 */
const API_BASE =
  typeof window !== 'undefined' && process.env.NODE_ENV !== 'production' && IS_LOCAL_API
    ? '/api/proxy'
    : env.NEXT_PUBLIC_API_URL;

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('school_token');
}

function setToken(token: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('school_token', token);
}

function getRefreshToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('school_refresh_token');
}

function setRefreshToken(token: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('school_refresh_token', token);
}

function getTenantId(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('schoolsaas_tenant_id');
}

function buildHeaders(isFormData: boolean = false, authToken?: string | null): Record<string, string> {
  const token = authToken ?? getToken();
  const tenantId = getTenantId();
  const headers: Record<string, string> = {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(tenantId ? { 'x-tenant-id': tenantId } : {}),
  };
  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }
  return headers;
}

// ── Refresh token logic with queue ──

type RefreshError = Error & { transient?: boolean };

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function transientError(message: string): RefreshError {
  const error = new Error(message) as RefreshError;
  error.transient = true;
  return error;
}

let isRefreshing = false;
let refreshFailed = false;
let refreshFailedTimer: ReturnType<typeof setTimeout> | null = null;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: Error) => void;
}> = [];

/**
 * Mark refresh as failed and auto-reset after 10 s so transient
 * failures (e.g. 409 race, network blip) don't permanently brick the session.
 */
function markRefreshFailed() {
  refreshFailed = true;
  if (refreshFailedTimer) clearTimeout(refreshFailedTimer);
  refreshFailedTimer = setTimeout(() => {
    refreshFailed = false;
    refreshFailedTimer = null;
  }, 10_000);
}

function processQueue(error: Error | null, token: string | null = null) {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error);
    } else {
      resolve(token!);
    }
  });
  failedQueue = [];
}

async function postRefresh(refreshToken: string): Promise<Response | null> {
  return fetch(`${API_BASE}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  }).catch(() => null);
}

/**
 * A 409 means another request holds the rotation lock and will write the new pair locally.
 * Re-posting our own token would read as replay to the server and revoke that user's sessions,
 * so we wait for its result instead. With the vault we watch the OWNER's stored pair, never the
 * globals: an account switch also rewrites the globals, and that is not a rotation of this session.
 * ponytail: 10 s ceiling, matching markRefreshFailed's auto-reset; a lock holder that died
 * mid-refresh costs the waiter ~10 s of polling before the transient retry fires.
 */
export async function adoptConcurrentRotation(
  ownerId: string | null,
  previous: string,
  maxWaitMs = 10_000
): Promise<string | null> {
  for (let waited = 0; waited < maxWaitMs; waited += 250) {
    await sleep(250);
    if (!ownerId) {
      const rotated = getRefreshToken();
      if (rotated && rotated !== previous) return getToken();
      continue;
    }
    const account = listAccounts().find((a) => a.user.id === ownerId);
    if (!account) return null; // the owner was signed out mid-race; nothing to adopt
    if (account.refreshToken && account.refreshToken !== previous) return account.token;
  }
  return null;
}

async function refreshAccessToken(ownerId: string | null): Promise<string> {
  const account = ownerId ? listAccounts().find((a) => a.user.id === ownerId) ?? null : null;
  const refreshToken = account ? account.refreshToken : getRefreshToken();
  if (!refreshToken) {
    throw new Error('No refresh token available');
  }

  const res = await postRefresh(refreshToken);
  if (!res) throw transientError('Refresh request did not reach the server');
  if (res.status === 429) throw transientError('Too many refresh attempts');
  // 503 is the server saying it could not consult the denylist, not that this
  // token is bad — the same token works again once Redis answers.
  if (res.status === 503) throw transientError('Server is temporarily unavailable');
  if (res.status === 409) {
    const token = await adoptConcurrentRotation(ownerId, refreshToken);
    if (token) return token;
    throw transientError('Refresh already in progress');
  }
  if (!res.ok) throw new Error('Refresh failed');

  const data = await res.json();
  persistRotation(data.token, data.refreshToken, ownerId);
  return data.token;
}

/** The rotated pair belongs to one vault entry; the globals only mirror whoever is active. */
export function persistRotation(token: string, refreshToken: string, ownerId: string | null = null): void {
  if (ownerId) {
    updateAccountTokens(ownerId, token, refreshToken);
    if (getActiveAccount()?.user.id !== ownerId) return;
  } else {
    const active = getActiveAccount();
    if (active) updateAccountTokens(active.user.id, token, refreshToken);
  }
  setToken(token);
  setRefreshToken(refreshToken);

  if (typeof document !== 'undefined') {
    const d = new Date();
    d.setTime(d.getTime() + 30 * 24 * 60 * 60 * 1000);
    document.cookie = `school_token=${token};expires=${d.toUTCString()};path=/;SameSite=Lax`;
  }
}

let isForcingLogout = false;

export function forceLogout() {
  if (typeof window === 'undefined') return;
  // One dead session must not empty the vault. Navigation is async, so every
  // in-flight 401 reaches this before the page unloads, and each call would drop
  // another account instead of handing over the one that actually died.
  if (isForcingLogout) return;
  isForcingLogout = true;

  const active = getActiveAccount();
  if (active) {
    const { next } = removeAccount(active.user.id);
    if (next) {
      setActiveAccount(next.user.id);
      window.location.href = dashboardHref(next.user);
      return;
    }
    clearVault();
  }

  localStorage.clear();
  sessionStorage.clear();
  const cookies = document.cookie.split(';');
  for (let i = 0; i < cookies.length; i++) {
    const cookie = cookies[i];
    const [name] = cookie.split('=');
    document.cookie = name.trim() + '=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/';
  }
  window.location.replace("/");
}

/**
 * Unified token refresh function:
 * Safe for concurrent callers across REST and GraphQL with automatic queuing.
 */
export async function getValidTokenOrRefresh(): Promise<string> {
  if (refreshFailed) {
    forceLogout();
    throw new Error('Session expired');
  }

  if (isRefreshing) {
    return new Promise<string>((resolve, reject) => {
      failedQueue.push({ resolve, reject });
    });
  }

  const ownerId = getActiveAccount()?.user.id ?? null;
  isRefreshing = true;
  try {
    const newToken = await refreshAccessToken(ownerId);
    isRefreshing = false;
    refreshFailed = false;
    // The failed requests already retry with this token. Rotation changes no school data.
    processQueue(null, newToken);
    return newToken;
  } catch (err) {
    isRefreshing = false;
    processQueue(err as Error);
    // A blip or a rate limit costs an account nothing; a rejected token drops just that one.
    if (!(err as RefreshError).transient) {
      // If the user already switched, the dead session is parked in its vault slot and
      // surfaces when someone switches back — it must not log out the new active session.
      if (!ownerId || getActiveAccount()?.user.id === ownerId) {
        markRefreshFailed();
        forceLogout();
      }
    }
    throw err;
  }
}

/**
 * Central request function. On 401 it will:
 *  1. Queue if a refresh is already in progress
 *  2. Otherwise attempt one refresh, then RETRY the original request once
 *  3. On refresh failure, force logout
 *
 * The `attempt` param prevents infinite retry loops (max 2 attempts).
 */
async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  options?: { params?: Record<string, any>; signal?: AbortSignal },
  attempt: number = 0,
  authToken?: string
): Promise<T> {
  let url = `${API_BASE}${path}`;
  if (options?.params) {
    const searchParams = new URLSearchParams();
    Object.entries(options.params).forEach(([key, val]) => {
      if (val !== undefined && val !== null) {
        searchParams.append(key, String(val));
      }
    });
    const queryString = searchParams.toString();
    if (queryString) {
      url += (url.includes('?') ? '&' : '?') + queryString;
    }
  }

  const isFormData = body instanceof FormData;
  const res = await fetch(url, {
    method,
    headers: buildHeaders(isFormData, authToken),
    signal: options?.signal,
    body: isFormData ? (body as FormData) : (body ? JSON.stringify(body) : undefined),
    keepalive: true,
  });

  // ── 401 → silent refresh + retry ──
  if (res.status === 401 && attempt < 2) {
    try {
      const refreshed = await getValidTokenOrRefresh();
      return request<T>(method, path, body, options, attempt + 1, refreshed);
    } catch (err) {
      // A transient refresh failure (blip, 429, 503, lost lock race) leaves the
      // session alone on purpose. Labeling it "Session expired" would put a
      // logout's words on a page that never logged out.
      if ((err as RefreshError).transient) throw err;
      throw new Error('Session expired');
    }
  }

  // A brand-new access token that is still refused means the server rejects this
  // session for a reason refreshing cannot fix (deactivated user, revoked row).
  // Leaving it in place only loops the page against the same answer.
  if (res.status === 401) {
    markRefreshFailed();
    forceLogout();
    throw new Error('Session expired');
  }

  // ── Other errors ──
  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({ error: res.statusText }));
    const error = new Error(extractApiErrorMessage(errorBody, res.status));
    (error as any).status = res.status;
    (error as any).body = errorBody;
    throw error;
  }

  return res.json();
}

function extractApiErrorMessage(body: any, status: number): string {
  if (typeof body?.error === 'string' && body.error) return body.error;
  if (typeof body?.error?.message === 'string' && body.error.message) return body.error.message;
  if (typeof body?.message === 'string' && body.message) return body.message;
  return `API Error ${status}`;
}

// ── Public API ──

export const api = {
  get: async <T = any>(path: string, options?: { params?: Record<string, any>; signal?: AbortSignal }): Promise<T> => {
    return request<T>('GET', path, undefined, options);
  },

  post: async <T = any>(path: string, body?: unknown): Promise<T> => {
    const result = await request<T>('POST', path, body);
    // Live coordinates expire on the server and do not change admin data.
    if (path !== '/school-operations' || (body as { kind?: string } | undefined)?.kind !== 'position') {
      triggerGlobalRefresh(path);
    }
    return result;
  },

  put: async <T = any>(path: string, body?: unknown): Promise<T> => {
    const result = await request<T>('PUT', path, body);
    triggerGlobalRefresh(path);
    return result;
  },

  patch: async <T = any>(path: string, body?: unknown): Promise<T> => {
    const result = await request<T>('PATCH', path, body);
    triggerGlobalRefresh(path);
    return result;
  },

  del: async <T = any>(path: string): Promise<T> => {
    const result = await request<T>('DELETE', path);
    triggerGlobalRefresh(path);
    return result;
  },

  /** Raw fetch for FormData uploads etc. */
  raw: async (path: string, init: RequestInit): Promise<any> => {
    const res = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers: {
        ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
        ...(init.headers || {}),
      },
    });
    if (!res.ok) {
      const errorBody = await res.json().catch(() => ({ error: res.statusText }));
      const error = new Error(extractApiErrorMessage(errorBody, res.status));
      (error as any).status = res.status;
      (error as any).body = errorBody;
      throw error;
    }
    const result = await res.json();
    if (init.method && ['POST', 'PUT', 'DELETE', 'PATCH'].includes(init.method.toUpperCase())) {
      triggerGlobalRefresh(path);
    }
    return result;
  },
};

/** Login via Elysia : returns token + user data */
export async function loginWithElysia(email: string, password: string) {
  return withDeadline(20000, signal => submitLogin(email, password, signal));
}

async function submitLogin(email: string, password: string, signal: AbortSignal) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    signal,
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    const error = new Error(extractApiErrorMessage(body, res.status));
    (error as any).status = res.status;
    throw error;
  }
  return res.json();
}

/**
 * Best-effort server-side revocation for one session's own tokens. Removing an account from this
 * browser must not leave its refresh token valid for the rest of the week.
 */
export async function revokeSession(token: string, refreshToken?: string): Promise<void> {
  if (!token) return;
  try {
    await fetch(`${API_BASE}/auth/logout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ refreshToken: refreshToken || undefined }),
      keepalive: true,
    });
  } catch {
    // The local sign-out happens regardless.
  }
}

/**
 * Logout: call server to invalidate tokens, then clear local storage.
 */
export async function logoutWithElysia(): Promise<void> {
  await revokeSession(getToken() || '', getRefreshToken() || undefined);
}

/**
 * Drop-in replacement for fetch("/api/...").
 * On 401 it silently refreshes the access token (shared queue with
 * `api.get/post/...`) and retries the request once. If the refresh fails we
 * return the original 401 Response untouched, so callers that inspect
 * `res.status` keep working exactly as before.
 */
export async function apiFetch(path: string, init?: RequestInit, attempt: number = 0, authToken?: string): Promise<Response> {
  let cleanPath = path.startsWith('/api') ? path.slice(4) : path;
  if (!cleanPath.startsWith('/')) cleanPath = '/' + cleanPath;

  const normalizedBase = API_BASE.endsWith('/') ? API_BASE.slice(0, -1) : API_BASE;
  const url = `${normalizedBase}${cleanPath}`;

  const token = authToken ?? getToken();
  const tenantId = getTenantId();
  const headers: Record<string, string> = {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(tenantId ? { 'x-tenant-id': tenantId } : {}),
  };

  if (init?.headers) {
    const initHeaders = init.headers as Record<string, string>;
    Object.assign(headers, initHeaders);
  } else if (init?.body && typeof init.body === 'string') {
    headers['Content-Type'] = 'application/json';
  }

  let res: Response;
  try {
    res = await fetch(url, {
      ...init,
      headers,
    });
  } catch (err) {
    // An intentional abort (e.g. closing the QR kiosk cancels its long-poll) is not a
    // failure worth alarming the console over — rethrow silently so callers handle it.
    if ((err as Error)?.name === 'AbortError' || init?.signal?.aborted) throw err;
    console.error(`Fetch failed for ${url}:`, err);
    throw err;
  }

  // ── 401 → silent refresh + retry once ──
  if (res.status === 401 && attempt < 1 && getRefreshToken()) {
    try {
      const refreshed = await getValidTokenOrRefresh();
      return apiFetch(path, init, attempt + 1, refreshed);
    } catch {
      // A terminal failure has already been ended by forceLogout; a transient
      // one has not. Either way the caller keeps its 401 to read the status from.
    }
  }

  if (path !== '/api/fee-documents' && res.ok && init?.method && ['POST', 'PUT', 'DELETE', 'PATCH'].includes(init.method.toUpperCase())) {
    triggerGlobalRefresh(path);
  }
  return res;
}

// Re-export helpers for use in login screen
export { setToken, setRefreshToken, getToken, getRefreshToken };

export { API_BASE };

/**
 * Fetch ALL students for a given classId (or all classes if omitted),
 * automatically paginating through every server page.
 *
 * The server hard-caps each page at MAX_STUDENT_LIMIT=100, so never pass a
 * big limit — just let this function loop until `hasMore` is false.
 */
export async function fetchAllStudents(params: {
  classId?: string;
  status?: string;
  search?: string;
} = {}, signal?: AbortSignal): Promise<any[]> {
  let page = 1;
  const all: any[] = [];
  while (true) {
    const qs = new URLSearchParams({ mode: 'min', count: 'false', limit: '100', page: String(page) });
    if (params.classId) qs.set('classId', params.classId);
    if (params.status)  qs.set('status',  params.status);
    if (params.search)  qs.set('search',  params.search);

    const res = await apiFetch(`/api/students?${qs.toString()}`, { signal });
    if (!res.ok) throw new Error("Could not load students.");
    const data = await res.json();
    const items: any[] = Array.isArray(data) ? data : (data?.items ?? []);
    all.push(...items);
    if (!data?.hasMore || items.length === 0) break;
    page++;
  }
  return all;
}
