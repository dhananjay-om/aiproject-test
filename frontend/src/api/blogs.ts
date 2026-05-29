import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from './client';
import type { Blog, BlogStatus, Pagination } from '@/types';

export interface BlogListParams {
  q?: string;
  status?: BlogStatus;
  categoryId?: string;
  page?: number;
  limit?: number;
}

export interface BlogInput {
  title: string;
  slug?: string;
  excerpt?: string;
  content?: string;
  coverImageUrl?: string | null;
  categoryId?: string | null;
  tags?: string[];
  status?: BlogStatus;
}

export function useBlogs(params: BlogListParams = {}) {
  return useQuery({
    queryKey: ['blogs', params],
    queryFn: async () => {
      const { data } = await api.get<{ blogs: Blog[]; pagination: Pagination }>('/blogs', {
        params,
      });
      return data;
    },
  });
}

export function useRecentBlogs(limit = 5) {
  return useQuery({
    queryKey: ['blogs', 'recent', limit],
    queryFn: async () => {
      const { data } = await api.get<{ blogs: Blog[] }>('/blogs/recent', { params: { limit } });
      return data.blogs;
    },
  });
}

export function useBlog(id: string | undefined) {
  return useQuery({
    queryKey: ['blogs', 'detail', id],
    enabled: Boolean(id),
    queryFn: async () => {
      const { data } = await api.get<{ blog: Blog }>(`/blogs/${id}`);
      return data.blog;
    },
  });
}

export function useCreateBlog() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: BlogInput) => {
      const { data } = await api.post<{ blog: Blog }>('/blogs', input);
      return data.blog;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['blogs'] });
      qc.invalidateQueries({ queryKey: ['stats'] });
      qc.invalidateQueries({ queryKey: ['categories'] });
    },
  });
}

export function useUpdateBlog() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...input }: BlogInput & { id: string }) => {
      const { data } = await api.patch<{ blog: Blog }>(`/blogs/${id}`, input);
      return data.blog;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['blogs'] });
      qc.invalidateQueries({ queryKey: ['stats'] });
      qc.invalidateQueries({ queryKey: ['categories'] });
    },
  });
}

export function useDeleteBlog() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/blogs/${id}`);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['blogs'] });
      qc.invalidateQueries({ queryKey: ['stats'] });
      qc.invalidateQueries({ queryKey: ['categories'] });
    },
  });
}
