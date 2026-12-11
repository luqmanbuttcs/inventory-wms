import type { SelectOption } from '@/types/common'

/** Pakistan-specific choices used by forms in every portal. */

export const PROVINCE_OPTIONS: SelectOption[] = [
  'Punjab',
  'Sindh',
  'Khyber Pakhtunkhwa',
  'Balochistan',
  'Islamabad Capital Territory',
  'Gilgit-Baltistan',
  'Azad Jammu and Kashmir',
].map((name) => ({ value: name, label: name }))
