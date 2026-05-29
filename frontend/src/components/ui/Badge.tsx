import { cx } from '@/lib/cx';
import type { BlogStatus } from '@/types';

export function StatusBadge({ status }: { status: BlogStatus }) {
  return (
    <span
      className={cx(
        'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium',
        status === 'published'
          ? 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300'
          : 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
      )}
    >
      {status === 'published' ? 'Published' : 'Draft'}
    </span>
  );
}
