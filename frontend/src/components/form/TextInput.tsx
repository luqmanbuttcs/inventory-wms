import type { ComponentProps, ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/utils/cn'
import { inputClasses } from './inputStyles'

/**
 * Text input with an optional icon on the left and optional content on the right
 * (a fixed suffix like ".stockpulse.pk", or a button).
 *
 * Works directly with react-hook-form: <TextInput {...register('email')} />
 */
export interface TextInputProps extends ComponentProps<'input'> {
  leftIcon?: LucideIcon
  /** Text or element shown inside the input on the right. */
  rightSlot?: ReactNode
  hasError?: boolean
  /** Use the monospace font (for codes, slugs, references). */
  mono?: boolean
}

export function TextInput({ leftIcon: LeftIcon, rightSlot, hasError, mono, className, id, ...rest }: TextInputProps) {
  return (
    <div className="relative flex items-center">
      {LeftIcon && (
        <LeftIcon className="pointer-events-none absolute left-3 size-4 text-on-surface-variant" aria-hidden="true" />
      )}
      <input
        id={id}
        aria-invalid={hasError || undefined}
        aria-describedby={id ? (hasError ? `${id}-error` : `${id}-hint`) : undefined}
        className={inputClasses(
          hasError,
          cn(
            LeftIcon && 'pl-10',
            // Leave room for the right-hand content, unless the caller sets its own right padding (pr-...).
            rightSlot !== undefined && !className?.includes('pr-') && 'pr-10',
            mono && 'font-mono text-mono-md',
            className,
          ),
        )}
        {...rest}
      />
      {rightSlot !== undefined && <div className="absolute right-2 flex items-center">{rightSlot}</div>}
    </div>
  )
}
