import { Factory, PackageOpen, Store, Truck, Warehouse, type LucideIcon } from 'lucide-react'
import type { SelectOption } from '@/types/common'
import type { BusinessType } from '@/types/registration'

/**
 * Fixed choices for the registration form, kept in one file so the form
 * and the review screen always show the same labels.
 */

export const BUSINESS_TYPES: Array<{ value: BusinessType; label: string; icon: LucideIcon }> = [
  { value: 'wholesaler', label: 'Wholesaler', icon: PackageOpen },
  { value: 'distributor', label: 'Distributor', icon: Truck },
  { value: 'retailer', label: 'Retailer', icon: Store },
  { value: 'manufacturer', label: 'Manufacturer', icon: Factory },
  { value: 'logistics', label: 'Logistics provider', icon: Warehouse },
]

/** Pakistan first: it is our main market. */
export const COUNTRY_OPTIONS: SelectOption[] = [
  { value: 'Pakistan', label: 'Pakistan' },
  { value: 'United Arab Emirates', label: 'United Arab Emirates' },
  { value: 'Saudi Arabia', label: 'Saudi Arabia' },
  { value: 'United Kingdom', label: 'United Kingdom' },
  { value: 'United States', label: 'United States' },
]

export const STAFF_RANGE_OPTIONS: SelectOption[] = [
  { value: '1-25', label: '1 – 25 staff' },
  { value: '26-100', label: '26 – 100 staff' },
  { value: '101-500', label: '101 – 500 staff' },
  { value: '500+', label: '500+ staff' },
]

export const SKU_RANGE_OPTIONS: SelectOption[] = [
  { value: 'under-1000', label: 'Under 1,000 SKUs' },
  { value: '1000-5000', label: '1,000 – 5,000 SKUs' },
  { value: '5001-25000', label: '5,001 – 25,000 SKUs' },
  { value: '25000+', label: '25,000+ SKUs' },
]

export const INDUSTRY_OPTIONS: string[] = [
  'FMCG & Groceries',
  'Pharmaceuticals',
  'Textiles & Garments',
  'Electronics',
  'Auto Parts',
  'Building Materials',
  'Food & Beverage',
  'Agriculture',
  'Chemicals',
  'E-commerce',
]

/** Look up the display label for a stored value, e.g. '26-100' -> '26 – 100 staff'. */
export function labelFor(options: SelectOption[], value: string): string {
  return options.find((option) => option.value === value)?.label ?? value
}

export function businessTypeLabel(value: BusinessType): string {
  return BUSINESS_TYPES.find((type) => type.value === value)?.label ?? value
}
