import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from './client';
import type { Settings } from '@/types';

type SettingsPatch = {
  identity?: Partial<Settings['identity']>;
  seo?: Partial<Omit<Settings['seo'], 'social'>> & { social?: Partial<Settings['seo']['social']> };
  appearance?: Partial<Settings['appearance']>;
};

export function useSettings() {
  return useQuery({
    queryKey: ['settings'],
    queryFn: async () => {
      const { data } = await api.get<{ settings: Settings }>('/settings');
      return data.settings;
    },
  });
}

export function useUpdateSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (patch: SettingsPatch) => {
      const { data } = await api.put<{ settings: Settings }>('/settings', patch);
      return data.settings;
    },
    onSuccess: (settings) => {
      qc.setQueryData(['settings'], settings);
    },
  });
}

export function useUploadImage() {
  return useMutation({
    mutationFn: async (file: File) => {
      const form = new FormData();
      form.append('image', file);
      const { data } = await api.post<{ url: string }>('/uploads/image', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data.url;
    },
  });
}
