export type Role = 'admin' | 'editor';
export type BlogStatus = 'draft' | 'published';
export type Theme = 'light' | 'dark';

export type AuthProvider = 'local' | 'google';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatarUrl: string | null;
  provider?: AuthProvider;
  googleId?: string | null;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  postCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryRef {
  id: string;
  name: string;
  slug: string;
}

export interface AuthorRef {
  id: string;
  name: string;
  email: string;
}

export interface Blog {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImageUrl: string | null;
  categoryId: CategoryRef | string | null;
  authorId: AuthorRef | string | null;
  status: BlogStatus;
  tags: string[];
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export interface DashboardStats {
  totalBlogs: number;
  published: number;
  drafts: number;
  categories: number;
}

export interface Settings {
  id: string;
  identity: {
    siteName: string;
    tagline: string;
    description: string;
    logoUrl: string | null;
    faviconUrl: string | null;
  };
  seo: {
    metaTitle: string;
    metaDescription: string;
    ogImageUrl: string | null;
    social: {
      twitter: string;
      facebook: string;
      instagram: string;
      linkedin: string;
    };
  };
  appearance: {
    defaultTheme: Theme;
    brandColor: string;
    postsPerPage: number;
  };
}
