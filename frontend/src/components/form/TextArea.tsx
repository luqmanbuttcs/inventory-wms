import type { ComponentProps } from 'react'
import { inputClasses } from './inputStyles'

/** Multi-line text input, styled like TextInput. */
interface TextAreaProps extends ComponentProps<'textarea'> {
  hasError?: boolean
}

export function TextArea({ hasError, className, id, rows = 3, ...rest }: TextAreaProps) {
  return (
    <textarea
      id={id}
      rows={rows}
      aria-invalid={hasError || undefined}
      aria-describedby={id ? (hasError ? `${id}-error` : `${id}-hint`) : undefined}
      className={inputClasses(hasError, `resize-y ${className ?? ''}`)}
      {...rest}
    />
  )
}
