import { z } from 'zod';

const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id');

export const createCategorySchema = z.object({
  body: z.object({
    name: z.string().trim().min(1, 'Name is required').max(120),
    description: z.string().max(500).optional(),
  }),
});

export const updateCategorySchema = z.object({
  params: z.object({ id: objectId }),
  body: z.object({
    name: z.string().trim().min(1).max(120).optional(),
    description: z.string().max(500).optional(),
  }),
});

export const idParamSchema = z.object({
  params: z.object({ id: objectId }),
});
