import { create } from 'zustand';

export type AuthStatus = 'loading' | 'signedIn' | 'signedOut';

export interface AuthSessionUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  isAnonymous: boolean;
  emailVerified: boolean;
}

interface AuthStoreState {
  user: AuthSessionUser | null;
  status: AuthStatus;
  setSession: (user: AuthSessionUser | null) => void;
  setLoading: () => void;
}

export const useAuthStore = create<AuthStoreState>((set) => ({
  user: null,
  status: 'loading',
  setSession: (user) =>
    set({
      user,
      status: user ? 'signedIn' : 'signedOut',
    }),
  setLoading: () => set({ status: 'loading' }),
}));
