import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'smartcrm_token';

const configuredApiUrl = import.meta.env?.VITE_API_URL?.trim();
const isProduction = Boolean(import.meta.env?.PROD);

if (isProduction && !configuredApiUrl) {
  console.error(
    'VITE_API_URL is not configured for production. Set VITE_API_URL to your Render backend /api URL.'
  );
}

// Never embed localhost URLs into production builds; use VITE_API_URL from environment
const baseURL = (
  configuredApiUrl || (isProduction ? '/api' : 'http://localhost:5000/api')
).replace(/\/+$/, '');

// Shared Axios client configured with backend base URL from Vite env
const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: attach JWT Bearer token if saved in localStorage
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: normalize backend/network errors and handle 401 unauthorized state
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message =
      error.response?.data?.message ||
      (!error.response && error.request
        ? 'Unable to reach server. Please ensure the backend is running.'
        : error.message) ||
      'An unexpected error occurred';

    // Notify AuthContext when an authenticated request fails with 401 (expired/invalid token)
    const requestUrl = error.config?.url || '';
    const isAuthAttempt =
      requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register');
    const hasAuthHeader = Boolean(
      error.config?.headers?.Authorization ||
        error.config?.headers?.get?.('Authorization')
    );

    if (status === 401 && hasAuthHeader && !isAuthAttempt) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      window.dispatchEvent(new CustomEvent('smartcrm:unauthorized'));
    }

    const normalizedError = new Error(message);
    normalizedError.status = status;
    normalizedError.data = error.response?.data;
    return Promise.reject(normalizedError);
  }
);

export default api;
