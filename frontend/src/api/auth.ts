import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from './client';
import { useAuthStore } from '@/stores/authStore';
import type { User } from '@/types';

interface AuthResponse {
  user: User;
}

function syncStore(user: User | null) {
  useAuthStore.getState().setUser(
    user
      ? { userId: user.id, name: user.name, email: user.email, role: user.role, avatarUrl: user.avatarUrl }
      : null,
  );
}

export function useMe() {
  return useQuery({
    queryKey: ['me'],
    queryFn: async () => {
      const { data } = await api.get<AuthResponse>('/auth/me');
      syncStore(data.user);
      return data.user;
    },
    retry: false,
    staleTime: 5 * 60_000,
  });
}

export function useLogin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { email: string; password: string }) => {
      const { data } = await api.post<AuthResponse>('/auth/login', input);
      return data.user;
    },
    onSuccess: (user) => {
      syncStore(user);
      qc.setQueryData(['me'], user);
    },
  });
}

export function useGoogleLogin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (credential: string) => {
      const { data } = await api.post<AuthResponse>('/auth/google', { credential });
      return data.user;
    },
    onSuccess: (user) => {
      syncStore(user);
      qc.setQueryData(['me'], user);
    },
  });
}

export function useRegister() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { name: string; email: string; password: string }) => {
      const { data } = await api.post<AuthResponse>('/auth/register', input);
      return data.user;
    },
    onSuccess: (user) => {
      syncStore(user);
      qc.setQueryData(['me'], user);
    },
  });
}

export function useLogout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      await api.post('/auth/logout');
    },
    onSuccess: () => {
      syncStore(null);
      qc.clear();
    },
  });
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { name?: string; avatarUrl?: string | null }) => {
      const { data } = await api.patch<AuthResponse>('/auth/me', input);
      return data.user;
    },
    onSuccess: (user) => {
      syncStore(user);
      qc.setQueryData(['me'], user);
    },
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: async (input: { currentPassword: string; newPassword: string }) => {
      await api.patch('/auth/me/password', input);
    },
  });
}
