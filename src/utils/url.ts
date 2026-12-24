/**
 * Cleanly joins Astro's configured BASE_URL with any internal route or public asset path.
 * Ensures no double slashes and preserves external URLs untouched.
 */
export function withBase(path: string): string {
  if (!path) return import.meta.env.BASE_URL || '/';
  if (/^https?:\/\//i.test(path) || path.startsWith('mailto:') || path.startsWith('#')) {
    return path;
  }
  const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
  const cleanPath = path.replace(/^\/+/, '');
  if (!cleanPath) return `${base}/`;
  return `${base}/${cleanPath}`;
}
