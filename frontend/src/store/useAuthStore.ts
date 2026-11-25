import { create } from 'zustand';
import api from '../services/api';
import { User, ApiResponse } from '../types';

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  fetchMe: () => Promise<void>;
  setUser: (user: User | null) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: (() => {
    try {
      const saved = localStorage.getItem('gridmitra_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  })(),
  token: localStorage.getItem('gridmitra_token'),
  isLoading: false,
  error: null,

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const res = await api.post<ApiResponse<{ user: User; access_token: string; refresh_token: string }>>(
        '/auth/login',
        { email, password }
      );
      const { user, access_token, refresh_token } = res.data.data;
      localStorage.setItem('gridmitra_token', access_token);
      localStorage.setItem('gridmitra_refresh_token', refresh_token);
      localStorage.setItem('gridmitra_user', JSON.stringify(user));
      set({ user, token: access_token, isLoading: false, error: null });
      return true;
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Login failed';
      set({ isLoading: false, error: msg });
      return false;
    }
  },

  logout: () => {
    try {
      api.post('/auth/logout').catch(() => {});
    } finally {
      localStorage.removeItem('gridmitra_token');
      localStorage.removeItem('gridmitra_refresh_token');
      localStorage.removeItem('gridmitra_user');
      set({ user: null, token: null });
    }
  },

  fetchMe: async () => {
    const token = localStorage.getItem('gridmitra_token');
    if (!token) return;
    try {
      const res = await api.get<ApiResponse<User>>('/auth/me');
      set({ user: res.data.data });
      localStorage.setItem('gridmitra_user', JSON.stringify(res.data.data));
    } catch {
      // If failed, token might be invalid
    }
  },

  setUser: (user) => set({ user }),
}));
