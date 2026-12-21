const BASE_URL = import.meta.env.VITE_API_URL || '';
const TOKEN_KEY = 'spendwise_token';

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

/** Error thrown for any non-2xx response, carrying the server's field-level details. */
export class ApiError extends Error {
  constructor(status, message, details = []) {
    super(message);
    this.status = status;
    this.details = details;
  }

  /** { fieldName: message } for showing errors next to form inputs. */
  fieldErrors() {
    return Object.fromEntries(this.details.map((d) => [d.field, d.message]));
  }
}

// The free Render instance sleeps when idle; while it wakes, the proxy fails or answers 502/503/504.
export const SERVER_WAKING_MESSAGE =
  'The server is waking up. This can take up to a minute on the free plan. Please try again shortly.';
const WAKING_STATUSES = new Set([502, 503, 504]);

/** Fire-and-forget request so a sleeping server starts waking while the user is still typing. */
export function wakeServer() {
  fetch(new URL(`${BASE_URL}/api/health`, window.location.origin)).catch(() => {});
}

let onUnauthorized = () => {};
export const setUnauthorizedHandler = (fn) => {
  onUnauthorized = fn;
};

export async function request(path, { method = 'GET', body, query } = {}) {
  const url = new URL(`${BASE_URL}/api${path}`, window.location.origin);
  if (query) {
    Object.entries(query).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v);
    });
  }

  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = tokenStore.get();
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
  } catch {
    throw new ApiError(0, SERVER_WAKING_MESSAGE);
  }

  if (WAKING_STATUSES.has(res.status)) throw new ApiError(res.status, SERVER_WAKING_MESSAGE);
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);

  if (!res.ok) {
    // An expired or invalid session logs the user out everywhere, except on the login call itself.
    if (res.status === 401 && token) onUnauthorized();
    throw new ApiError(res.status, data?.error?.message || `Request failed (${res.status})`, data?.error?.details);
  }
  return data;
}

export const api = {
  register: (payload) => request('/auth/register', { method: 'POST', body: payload }),
  login: (payload) => request('/auth/login', { method: 'POST', body: payload }),
  me: () => request('/auth/me'),
  updateBudget: (monthlyBudget) => request('/auth/me/budget', { method: 'PATCH', body: { monthlyBudget } }),

  categories: () => request('/categories'),
  listExpenses: (query) => request('/expenses', { query }),
  summary: (month) => request('/expenses/summary', { query: { month } }),
  createExpense: (payload) => request('/expenses', { method: 'POST', body: payload }),
  updateExpense: (id, payload) => request(`/expenses/${id}`, { method: 'PATCH', body: payload }),
  deleteExpense: (id) => request(`/expenses/${id}`, { method: 'DELETE' }),
};
