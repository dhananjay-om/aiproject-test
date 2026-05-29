import { z } from 'zod';

const EnvSchema = z.object({
  VITE_API_BASE_URL: z.string().default('/api/v1'),
});

const parsed = EnvSchema.safeParse(import.meta.env);

if (!parsed.success) {
  console.error('Invalid frontend env:', parsed.error.flatten().fieldErrors);
}

export const env = parsed.success ? parsed.data : { VITE_API_BASE_URL: '/api/v1' };
