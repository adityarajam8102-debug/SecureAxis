import { create } from 'zustand';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  xp: number;
  level: number;
  coins: number;
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  setAuth: (user: User, token: string) => void;
  clearAuth: () => void;
  updateUserStats: (xp: number, level: number, coins: number) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  setAuth: (user, token) => set({ user, accessToken: token }),
  clearAuth: () => set({ user: null, accessToken: null }),
  updateUserStats: (xp, level, coins) =>
    set((state) => ({
      user: state.user ? { ...state.user, xp, level, coins } : null
    }))
}));
