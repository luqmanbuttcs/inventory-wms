import type { ReactNode } from 'react'
import { AlertTriangle, CheckCircle2, Info, XCircle, type LucideIcon } from 'lucide-react'
import { cn } from '@/utils/cn'

/**
 * Inline message box (not a popup). Colour is always paired with an icon,
 * so the meaning is clear without relying on colour alone.
 */
type AlertVariant = 'info' | 'success' | 'warning' | 'error'

const styles: Record<AlertVariant, { box: string; icon: LucideIcon }> = {
  info: { box: 'bg-info-container text-on-info-container border-outline-variant', icon: Info },
  success: { box: 'bg-success-container text-on-success-container border-success/30', icon: CheckCircle2 },
  warning: { box: 'bg-warning-container text-on-warning-container border-warning/30', icon: AlertTriangle },
  error: { box: 'bg-error-container text-on-error-container border-error/30', icon: XCircle },
}

interface AlertProps {
  variant?: AlertVariant
  title?: string
  children: ReactNode
  /** Replace the default icon. */
  icon?: LucideIcon
  className?: string
}

export function Alert({ variant = 'info', title, children, icon, className }: AlertProps) {
  const Icon = icon ?? styles[variant].icon
  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={cn('flex items-start gap-3 rounded-md border p-4', styles[variant].box, className)}
    >
      <Icon className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
      <div className="flex flex-col gap-1">
        {title && <span className="text-label-lg">{title}</span>}
        <div className="text-body-sm">{children}</div>
      </div>
    </div>
  )
}
