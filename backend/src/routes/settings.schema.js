import { z } from 'zod';

const urlOrNull = z.string().url().nullable().optional();

export const updateSettingsSchema = z.object({
  body: z.object({
    identity: z
      .object({
        siteName: z.string().trim().min(1).max(120).optional(),
        tagline: z.string().max(200).optional(),
        description: z.string().max(1000).optional(),
        logoUrl: urlOrNull,
        faviconUrl: urlOrNull,
      })
      .optional(),
    seo: z
      .object({
        metaTitle: z.string().max(200).optional(),
        metaDescription: z.string().max(500).optional(),
        ogImageUrl: urlOrNull,
        social: z
          .object({
            twitter: z.string().max(300).optional(),
            facebook: z.string().max(300).optional(),
            instagram: z.string().max(300).optional(),
            linkedin: z.string().max(300).optional(),
          })
          .optional(),
      })
      .optional(),
    appearance: z
      .object({
        defaultTheme: z.enum(['light', 'dark']).optional(),
        brandColor: z
          .string()
          .regex(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i, 'Must be a hex color')
          .optional(),
        postsPerPage: z.coerce.number().int().min(1).max(100).optional(),
      })
      .optional(),
  }),
});
