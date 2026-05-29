import { z } from 'zod';

const EnvSchema = z.object({
  VITE_API_BASE_URL: z.string().default('/api/v1'),
  // Optional: enables "Login with Google" when set (the OAuth Web client ID).
  VITE_GOOGLE_CLIENT_ID: z.string().default(''),
});

const parsed = EnvSchema.safeParse(import.meta.env);

if (!parsed.success) {
  console.error('Invalid frontend env:', parsed.error.flatten().fieldErrors);
}

export const env = parsed.success
  ? parsed.data
  : { VITE_API_BASE_URL: '/api/v1', VITE_GOOGLE_CLIENT_ID: '' };

export const isGoogleConfigured = env.VITE_GOOGLE_CLIENT_ID.length > 0;
