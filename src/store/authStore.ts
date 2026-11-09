import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AdminUser } from '@/types';

interface AuthState {
  user: AdminUser | null;
  token: string | null;
  refreshToken: string | null;
  setAuth: (user: AdminUser, token: string, refreshToken: string) => void;
  updateUser: (user: AdminUser) => void;
  logout: () => void;
  isAuthenticated: () => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      refreshToken: null,

      setAuth: (user, token, refreshToken) => {
        set({ user, token, refreshToken });
      },

      updateUser: (user) => set({ user }),

      logout: () => {
        set({ user: null, token: null, refreshToken: null });
      },

      isAuthenticated: () => {
        return !!get().token;
      },
    }),
    {
      name: 'fish-dock-admin-auth',
    }
  )
);

