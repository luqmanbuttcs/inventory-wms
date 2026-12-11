import type { ComponentProps } from 'react'
import { cn } from '@/utils/cn'

/**
 * White card with a thin border and soft shadow: the basic content container.
 * Pass `padding="none"` when the content handles its own spacing.
 */
interface CardProps extends ComponentProps<'div'> {
  padding?: 'none' | 'md' | 'lg'
}

const paddingClasses = {
  none: '',
  md: 'p-6',
  lg: 'p-6 sm:p-8',
}

export function Card({ padding = 'lg', className, ...rest }: CardProps) {
  return (
    <div
      className={cn('rounded-lg border border-outline-variant bg-surface shadow-card', paddingClasses[padding], className)}
      {...rest}
    />
  )
}
