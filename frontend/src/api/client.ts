import axios, { AxiosError } from 'axios';
import { env } from '@/env';

export const api = axios.create({
  baseURL: env.VITE_API_BASE_URL,
  withCredentials: true,
});

// Endpoints that must NOT trigger the refresh-retry loop.
const NO_REFRESH = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/me'];

let refreshing: Promise<void> | null = null;

async function runRefresh() {
  if (!refreshing) {
    refreshing = api.post('/auth/refresh').then(
      () => undefined,
      (err) => {
        throw err;
      },
    );
    refreshing.finally(() => {
      refreshing = null;
    });
  }
  return refreshing;
}

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as (typeof error.config & { _retried?: boolean }) | undefined;
    const status = error.response?.status;
    const url = original?.url ?? '';

    const shouldRefresh =
      status === 401 &&
      original &&
      !original._retried &&
      !NO_REFRESH.some((p) => url.includes(p));

    if (shouldRefresh) {
      try {
        await runRefresh();
        original._retried = true;
        return api(original);
      } catch {
        // fall through to reject
      }
    }

    return Promise.reject(error);
  },
);

/** Extract a human-readable message from an axios error. */
export function errorMessage(error: unknown, fallback = 'Something went wrong'): string {
  if (axios.isAxiosError(error)) {
    return (
      (error.response?.data as { error?: { message?: string } } | undefined)?.error?.message ??
      error.message ??
      fallback
    );
  }
  if (error instanceof Error) return error.message;
  return fallback;
}
