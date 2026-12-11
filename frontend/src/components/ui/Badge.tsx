import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

/** Small pill-shaped label for statuses and tags. */
type BadgeTone = 'neutral' | 'primary' | 'sandbox' | 'success' | 'warning' | 'error'

const toneClasses: Record<BadgeTone, string> = {
  neutral: 'bg-surface-low text-on-surface-variant border-outline-variant',
  primary: 'bg-surface-container text-primary border-outline-variant',
  sandbox: 'bg-secondary-container text-on-secondary-container border-secondary/20',
  success: 'bg-success-container text-on-success-container border-success/20',
  warning: 'bg-warning-container text-on-warning-container border-warning/20',
  error: 'bg-error-container text-on-error-container border-error/20',
}

interface BadgeProps {
  tone?: BadgeTone
  icon?: ReactNode
  children: ReactNode
  className?: string
}

export function Badge({ tone = 'neutral', icon, children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-3 py-1 text-label-md whitespace-nowrap',
        toneClasses[tone],
        className,
      )}
    >
      {icon}
      {children}
    </span>
  )
}
