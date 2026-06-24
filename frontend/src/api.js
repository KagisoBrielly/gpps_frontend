import axios from 'axios';

/**
 * Shared axios instance for the entire app.
 *
 * All API calls should use this instead of importing axios directly so that:
 *  - Request/response logging is centralised
 *  - Base URL and credentials are set in one place
 */
const api = axios.create({
  withCredentials: true, // send cookies on every request (session auth)
});

// ── Request interceptor ────────────────────────────────────────────────────────
api.interceptors.request.use(
  (config) => {
    const { method, url, params, data } = config;
    console.groupCollapsed(
      `%c→ ${method?.toUpperCase()} ${url}`,
      'color: #7c3aed; font-weight: bold;'
    );
    if (params && Object.keys(params).length) console.log('params:', params);
    if (data) console.log('body:  ', sanitize(data));
    console.groupEnd();
    return config;
  },
  (error) => {
    console.error('✖ Request error:', error.message);
    return Promise.reject(error);
  }
);

// ── Response interceptor ───────────────────────────────────────────────────────
api.interceptors.response.use(
  (response) => {
    const { status, config, data } = response;
    const color = status < 300 ? '#16a34a' : status < 400 ? '#0891b2' : '#d97706';
    console.groupCollapsed(
      `%c← ${status} ${config.method?.toUpperCase()} ${config.url}`,
      `color: ${color}; font-weight: bold;`
    );
    console.log('data:  ', data);
    console.groupEnd();
    return response;
  },
  (error) => {
    const status = error.response?.status ?? '(no response)';
    const url    = error.config?.url ?? '';
    const method = error.config?.method?.toUpperCase() ?? '';
    console.groupCollapsed(
      `%c✖ ${status} ${method} ${url}`,
      'color: #dc2626; font-weight: bold;'
    );
    if (error.response?.data) console.log('error:', error.response.data);
    else console.log('message:', error.message);
    console.groupEnd();
    return Promise.reject(error);
  }
);

export default api;

/**
 * Redacts sensitive fields before logging request bodies.
 */
function sanitize(data) {
  if (!data || typeof data !== 'object') return data;
  const SENSITIVE = ['password', 'token', 'secret', 'authorization', 'creditCard'];
  return Object.fromEntries(
    Object.entries(data).map(([k, v]) => [
      k,
      SENSITIVE.some((s) => k.toLowerCase().includes(s)) ? '***' : v,
    ])
  );
}
