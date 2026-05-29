import { z } from 'zod';

const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id');

const blogBody = {
  title: z.string().trim().min(1, 'Title is required').max(200),
  slug: z.string().trim().max(200).optional(),
  excerpt: z.string().max(500).optional(),
  content: z.string().optional(),
  coverImageUrl: z.string().url().nullable().optional(),
  categoryId: z.union([objectId, z.literal(''), z.null()]).optional(),
  tags: z.array(z.string().trim().min(1)).max(20).optional(),
  status: z.enum(['draft', 'published']).optional(),
};

export const listBlogsSchema = z.object({
  query: z.object({
    q: z.string().trim().optional(),
    status: z.enum(['draft', 'published']).optional(),
    categoryId: objectId.optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(10),
  }),
});

export const recentBlogsSchema = z.object({
  query: z.object({
    limit: z.coerce.number().int().positive().max(50).default(5),
  }),
});

export const createBlogSchema = z.object({
  body: z.object(blogBody),
});

export const updateBlogSchema = z.object({
  params: z.object({ id: objectId }),
  body: z.object(blogBody).partial(),
});

export const idParamSchema = z.object({
  params: z.object({ id: objectId }),
});
