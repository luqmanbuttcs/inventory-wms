import { cn } from '@/utils/cn'

/**
 * Shared look for text inputs, selects and text areas, so they all match.
 * `hasError` switches the border to red.
 */
export function inputClasses(hasError?: boolean, extra?: string): string {
  return cn(
    'w-full rounded-md border bg-surface px-4 py-2 text-body-md text-on-surface',
    'placeholder:text-on-surface-variant/70 transition-colors duration-150',
    'focus:outline-none focus:ring-2',
    'disabled:cursor-not-allowed disabled:bg-surface-low',
    hasError
      ? 'border-error focus:border-error focus:ring-error/20'
      : 'border-outline-variant focus:border-primary focus:ring-primary/20',
    extra,
  )
}
