import clsx, { type ClassValue } from 'clsx';

/** Thin wrapper around clsx for conditional class names. */
export function cx(...inputs: ClassValue[]): string {
  return clsx(inputs);
}
