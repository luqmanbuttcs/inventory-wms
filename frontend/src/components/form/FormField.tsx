import type { ReactNode } from 'react'
import { AlertCircle } from 'lucide-react'
import { cn } from '@/utils/cn'

/**
 * Wraps any input with a label, an optional hint and a validation error.
 *
 * Example:
 *   <FormField label="Email" htmlFor="email" required error={errors.email?.message}>
 *     <TextInput id="email" {...register('email')} />
 *   </FormField>
 */
interface FormFieldProps {
  label: string
  /** Must match the input's id so clicking the label focuses the input. */
  htmlFor: string
  required?: boolean
  hint?: string
  error?: string
  /** Optional element on the right of the label, e.g. a "Forgot password?" link. */
  labelAction?: ReactNode
  children: ReactNode
  className?: string
}

export function FormField({ label, htmlFor, required, hint, error, labelAction, children, className }: FormFieldProps) {
  return (
    <div className={cn('flex w-full flex-col gap-1', className)}>
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={htmlFor} className="text-label-md text-on-surface">
          {label}
          {required && (
            <span className="text-error" aria-hidden="true">
              {' '}
              *
            </span>
          )}
        </label>
        {labelAction}
      </div>

      {children}

      {error ? (
        <p id={`${htmlFor}-error`} className="flex items-center gap-1 text-body-sm text-error">
          <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${htmlFor}-hint`} className="text-body-sm text-on-surface-variant">
            {hint}
          </p>
        )
      )}
    </div>
  )
}
