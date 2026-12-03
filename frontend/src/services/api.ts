import axios from 'axios';
import { ApiResponse } from '../types';

const BASE_URL =
  (import.meta as any).env?.VITE_API_BASE_URL ||
  'https://onrender.com';

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: attach token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('gridmitra_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401 && !error.config._retry) {
      // If 401 on login/register, don't loop
      if (error.config.url?.includes('/auth/login') || error.config.url?.includes('/auth/register')) {
        return Promise.reject(error);
      }

      error.config._retry = true;
      const refreshToken = localStorage.getItem('gridmitra_refresh_token');
      if (refreshToken) {
        try {
          const res = await axios.post<ApiResponse<{ access_token: string }>>(
            `${BASE_URL}/auth/refresh`,
            { refresh_token: refreshToken }
          );
          const newToken = res.data.data.access_token;
          localStorage.setItem('gridmitra_token', newToken);
          error.config.headers.Authorization = `Bearer ${newToken}`;
          return api(error.config);
        } catch (refreshErr) {
          localStorage.removeItem('gridmitra_token');
          localStorage.removeItem('gridmitra_refresh_token');
          localStorage.removeItem('gridmitra_user');
          window.location.href = '/login';
        }
      } else {
        localStorage.removeItem('gridmitra_token');
        localStorage.removeItem('gridmitra_user');
      }
    }
    return Promise.reject(error);
  }
);

export default api;
