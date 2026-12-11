import type { ComponentProps, ReactNode } from 'react'

/** Checkbox with its label text next to it. Clicking the text toggles the box. */
interface CheckboxProps extends Omit<ComponentProps<'input'>, 'type'> {
  label: ReactNode
}

export function Checkbox({ label, className, ...rest }: CheckboxProps) {
  return (
    <label className={`flex cursor-pointer items-start gap-2 ${className ?? ''}`}>
      <input
        type="checkbox"
        className="mt-0.5 size-4 shrink-0 cursor-pointer rounded border-outline-variant accent-primary"
        {...rest}
      />
      <span className="text-body-sm text-on-surface-variant">{label}</span>
    </label>
  )
}
