import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import api from '../api/axiosClient';
import type { User } from '../types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  loading: boolean;
  error: string | null;
  setUser: (user: User | null) => void;
  checkAuth: () => Promise<void>;
  fetchCurrentUser: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  devtools(
    persist(
      (set, get) => ({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        loading: false,
        error: null,
        setUser(user) {
          set({ user, isAuthenticated: !!user });
        },
        async checkAuth() {
          await get().fetchCurrentUser();
        },
        async fetchCurrentUser() {
          set({ loading: true, isLoading: true, error: null });
          try {
            const res = await api.get('/auth/me');
            const userData = res.data?.data?.user ?? res.data?.data ?? null;
            set({
              user: userData,
              isAuthenticated: !!userData,
              loading: false,
              isLoading: false,
            });
          } catch (e: any) {
            set({
              user: null,
              isAuthenticated: false,
              loading: false,
              isLoading: false,
              error: e?.message || 'Auth check failed',
            });
          }
        },
        async login(email: string, password: string) {
          set({ loading: true, isLoading: true, error: null });
          try {
            await api.post('/auth/login', { email, password });
            await get().fetchCurrentUser();
          } catch (e: any) {
            set({
              error: e?.response?.data?.error?.message || e?.response?.data?.message || e?.message,
              loading: false,
              isLoading: false,
            });
            throw e;
          }
        },
        async logout() {
          set({ loading: true, isLoading: true, error: null });
          try {
            await api.post('/auth/logout');
          } catch {
            // Even if API logout fails, clear local state
          } finally {
            set({ user: null, isAuthenticated: false, loading: false, isLoading: false });
          }
        },
      }),
      { name: 'auth-storage' }
    )
  )
);
