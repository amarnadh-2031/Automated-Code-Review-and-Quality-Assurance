import axios from 'axios';

const configuredApiUrl = import.meta.env.VITE_API_BASE_URL?.trim();

// Resolve backend REST API base URL from Vite env or local/relative fallback
export const API_BASE_URL = configuredApiUrl
  ? configuredApiUrl.replace(/\/+$/, '')
  : (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
      ? 'http://localhost:8085/api'
      : '/api');

export const SERVER_BASE_URL = API_BASE_URL.startsWith('http')
  ? API_BASE_URL.replace(/\/api\/?$/, '')
  : window.location.origin;

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach Authorization Bearer token to request headers
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('codepulse_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Global response error handler
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('codepulse_token');
    }
    return Promise.reject(error);
  }
);

export default api;
