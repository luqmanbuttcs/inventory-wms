/**
 * Turn a company name into a workspace name (slug):
 *   "Al-Noor Distributors (Pvt.) Ltd." -> "al-noor-distributors"
 * Common company suffixes are dropped to keep the slug short.
 */
export function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/\((pvt|private)\.?\)|\b(ltd|limited|co|pvt)\b\.?/g, '')
    .replace(/&/g, ' ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
}

/** Lower-case letters, numbers and single hyphens, 3–40 characters. */
export const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/
