/**
 * Turn an arbitrary string into a URL-safe slug.
 * "Hello, World!" -> "hello-world"
 */
export function slugify(input) {
  return String(input)
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '') // strip accents
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Ensure a slug is unique within a collection by appending -2, -3, ... when needed.
 * `exists` is an async predicate (slug) => boolean.
 */
export async function uniqueSlug(base, exists) {
  let slug = slugify(base) || 'item';
  let candidate = slug;
  let n = 2;
  while (await exists(candidate)) {
    candidate = `${slug}-${n}`;
    n += 1;
  }
  return candidate;
}
