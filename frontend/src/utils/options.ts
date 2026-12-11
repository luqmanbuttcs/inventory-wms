import type { SelectOption } from '@/types/common'

/** Turn a status map into drop-down options: [{ value: 'active', label: 'Active' }, ...]. */
export function toOptions(map: Record<string, { label: string } | string>): SelectOption[] {
  return Object.entries(map).map(([value, entry]) => ({ value, label: typeof entry === 'string' ? entry : entry.label }))
}
