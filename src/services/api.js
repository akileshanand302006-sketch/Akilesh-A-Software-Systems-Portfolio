/**
 * API Client for interacting with the portfolio backend.
 * Uses local proxy in development and VITE_API_URL in production.
 */

const isDev = import.meta.env.DEV;
const rawBase = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || '';
let defaultBase = isDev ? '/api' : (rawBase ? rawBase.replace(/\/+$/, '') : '/api');

if (!isDev && defaultBase.startsWith('http') && !defaultBase.endsWith('/api')) {
  defaultBase = `${defaultBase}/api`;
}

class ApiClient {
  constructor(baseUrl) {
    this.baseUrl = baseUrl.replace(/\/+$/, '');
    this.inFlightGets = new Map();
  }

  async request(endpoint, options = {}) {
    let cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    if (this.baseUrl.endsWith('/api') && cleanEndpoint.startsWith('/api/')) {
      cleanEndpoint = cleanEndpoint.replace(/^\/api/, '');
    }

    const url = `${this.baseUrl}${cleanEndpoint}`;
    const method = (options.method || 'GET').toUpperCase();

    if (method === 'GET' && this.inFlightGets.has(url)) {
      return this.inFlightGets.get(url);
    }

    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    const config = {
      ...options,
      method,
      headers,
    };

    // Extended timeout + single Render cold-start retry in production only
    const timeoutMs = options.timeout || 75000;
    const maxAttempts = isDev || options.retryOnWake === false ? 1 : 2;

    const execute = async () => {
      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

        try {
          const response = await fetch(url, {
            ...config,
            signal: controller.signal,
          });
          clearTimeout(timeoutId);

          const data = await response.json().catch(() => null);

          if ((response.status === 502 || response.status === 503 || response.status === 504) && attempt < maxAttempts) {
            await new Promise((resolve) => setTimeout(resolve, 2500));
            continue;
          }

          if (!response.ok) {
            throw new Error(data?.message || `HTTP ${response.status}: ${response.statusText}`);
          }

          return data;
        } catch (error) {
          clearTimeout(timeoutId);
          const isTransientNetwork =
            error?.name === 'TypeError' || /failed to fetch|network/i.test(error?.message || '');
          if (isTransientNetwork && attempt < maxAttempts) {
            await new Promise((resolve) => setTimeout(resolve, 2000));
            continue;
          }
          throw error;
        }
      }
    };

    if (method !== 'GET') {
      return execute();
    }

    const promise = execute().finally(() => {
      this.inFlightGets.delete(url);
    });
    this.inFlightGets.set(url, promise);
    return promise;
  }

  get(endpoint, options = {}) {
    return this.request(endpoint, { ...options, method: 'GET' });
  }

  post(endpoint, body, options = {}) {
    return this.request(endpoint, {
      ...options,
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  getFileUrl(fileId, fallbackUrl = '') {
    if (!fileId) return fallbackUrl;
    return `${this.baseUrl}/files/${fileId}`;
  }

  getResumeUrl(download = false, type = 'sde') {
    return `${this.baseUrl}/resume?type=${type}${download ? '&download=true' : ''}`;
  }
}

export const api = new ApiClient(defaultBase);
export default api;
