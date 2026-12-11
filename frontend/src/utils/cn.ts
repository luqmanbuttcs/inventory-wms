/**
 * Join CSS class names, skipping empty values.
 *
 * Example:
 *   cn('btn', isActive && 'btn-active', undefined)  ->  "btn btn-active"
 */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ')
}
