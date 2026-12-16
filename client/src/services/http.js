import axios from 'axios';

const baseURL = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api').replace(/\/+$/, '');
const isMock = import.meta.env.VITE_USE_MOCK !== 'false';
export const ACCESS_TOKEN_KEY = 'lifepilot:auth_token';
export const HAS_REFRESH_SESSION_KEY = 'lifepilot:has_refresh_session';
export const AUTH_EXPIRED_EVENT = 'lifepilot:auth-expired';

export const http = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

http.interceptors.request.use((config) => {
  const token = localStorage.getItem(ACCESS_TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshRequest;

function normalizeError(error) {
  const message = error.response?.data?.error?.message;
  if (message) error.message = message;
  return error;
}

function isAuthEndpoint(url = '') {
  return /\/auth\/(login|register|refresh|logout|password)(\?|$)/.test(url);
}

http.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status !== 401
      || !originalRequest
      || originalRequest._retry
      || isAuthEndpoint(originalRequest.url)) {
      return Promise.reject(normalizeError(error));
    }

    originalRequest._retry = true;
    try {
      refreshRequest = refreshRequest || axios.post(
        `${baseURL}/auth/refresh`,
        {},
        { withCredentials: true }
      ).then((response) => {
        const token = response.data.data.accessToken;
        localStorage.setItem(ACCESS_TOKEN_KEY, token);
        localStorage.setItem(HAS_REFRESH_SESSION_KEY, 'true');
        return token;
      }).finally(() => {
        refreshRequest = null;
      });
      const token = await refreshRequest;
      originalRequest.headers = originalRequest.headers || {};
      originalRequest.headers.Authorization = `Bearer ${token}`;
      return http(originalRequest);
    } catch (refreshError) {
      if (refreshError.response?.status === 401) {
        localStorage.removeItem(ACCESS_TOKEN_KEY);
        localStorage.removeItem(HAS_REFRESH_SESSION_KEY);
        window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
      }
      return Promise.reject(normalizeError(refreshError));
    }
  }
);

export const USE_MOCK = isMock;

export function setAccessToken(token) {
  localStorage.setItem(ACCESS_TOKEN_KEY, token);
}

export function clearAccessToken() {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(HAS_REFRESH_SESSION_KEY);
}
