import type { ComponentProps } from 'react'
import { ChevronDown } from 'lucide-react'
import type { SelectOption } from '@/types/common'
import { inputClasses } from './inputStyles'

/**
 * Drop-down for predefined choices.
 *
 * Example:
 *   <SelectInput options={COUNTRY_OPTIONS} placeholder="Select country" {...register('country')} />
 */
interface SelectInputProps extends ComponentProps<'select'> {
  options: SelectOption[]
  /** Shown as the first, empty choice. */
  placeholder?: string
  hasError?: boolean
}

export function SelectInput({ options, placeholder, hasError, className, id, ...rest }: SelectInputProps) {
  return (
    <div className="relative flex items-center">
      <select
        id={id}
        aria-invalid={hasError || undefined}
        aria-describedby={id ? (hasError ? `${id}-error` : `${id}-hint`) : undefined}
        className={inputClasses(hasError, `appearance-none pr-10 ${className ?? ''}`)}
        {...rest}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 size-4 text-on-surface-variant" aria-hidden="true" />
    </div>
  )
}
