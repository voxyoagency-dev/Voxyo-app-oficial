import { create } from 'zustand';
import type { User } from '../types/user.types';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface AuthStore {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isOnboardingComplete: boolean;
  isProfessionalMode: boolean;

  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  setOnboardingComplete: (complete: boolean) => void;
  toggleProfessionalMode: () => void;
  updateUser: (data: Partial<User>) => void;
  logout: () => void;
  loadPersistedState: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  isOnboardingComplete: false,
  isProfessionalMode: false,

  setUser: (user) => {
    set({ user, isAuthenticated: !!user });
    if (user) {
      AsyncStorage.setItem('user', JSON.stringify(user));
    } else {
      AsyncStorage.removeItem('user');
    }
  },

  setLoading: (isLoading) => set({ isLoading }),

  setOnboardingComplete: (isOnboardingComplete) => {
    set({ isOnboardingComplete });
    AsyncStorage.setItem('onboarding_complete', JSON.stringify(isOnboardingComplete));
  },

  toggleProfessionalMode: () => {
    const current = get().isProfessionalMode;
    set({ isProfessionalMode: !current });
  },

  updateUser: (data) => {
    const currentUser = get().user;
    if (currentUser) {
      const updated = { ...currentUser, ...data };
      set({ user: updated });
      AsyncStorage.setItem('user', JSON.stringify(updated));
    }
  },

  logout: () => {
    set({
      user: null,
      isAuthenticated: false,
      isProfessionalMode: false,
    });
    AsyncStorage.removeItem('user');
  },

  loadPersistedState: async () => {
    try {
      const [userStr, onboardingStr] = await Promise.all([
        AsyncStorage.getItem('user'),
        AsyncStorage.getItem('onboarding_complete'),
      ]);
      const user = userStr ? JSON.parse(userStr) : null;
      const isOnboardingComplete = onboardingStr ? JSON.parse(onboardingStr) : false;
      set({
        user,
        isAuthenticated: !!user,
        isOnboardingComplete,
        isLoading: false,
      });
    } catch {
      set({ isLoading: false });
    }
  },
}));
