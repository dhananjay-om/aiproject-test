import { create } from 'zustand';
import type { Role } from '@/types';

interface AuthState {
  userId: string | null;
  name: string | null;
  email: string | null;
  role: Role | null;
  avatarUrl: string | null;
  isAuthenticated: boolean;
  setUser: (
    user: { userId: string; name: string; email: string; role: Role; avatarUrl: string | null } | null,
  ) => void;
}

/**
 * Holds the current user's identity, mirrored from GET /auth/me.
 * Never stores tokens — those live in httpOnly cookies.
 */
export const useAuthStore = create<AuthState>((set) => ({
  userId: null,
  name: null,
  email: null,
  role: null,
  avatarUrl: null,
  isAuthenticated: false,
  setUser: (user) =>
    set(
      user
        ? {
            userId: user.userId,
            name: user.name,
            email: user.email,
            role: user.role,
            avatarUrl: user.avatarUrl,
            isAuthenticated: true,
          }
        : {
            userId: null,
            name: null,
            email: null,
            role: null,
            avatarUrl: null,
            isAuthenticated: false,
          },
    ),
}));
