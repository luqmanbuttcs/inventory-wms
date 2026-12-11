import { CheckCircle2, Info, X, XCircle } from 'lucide-react'
import { cn } from '@/utils/cn'

/**
 * The visual part of toast notifications. The logic (adding/removing toasts)
 * lives in ToastContext; components use the useToast() hook.
 */
export type ToastVariant = 'success' | 'error' | 'info'

export interface ToastMessage {
  id: number
  variant: ToastVariant
  title?: string
  message: string
}

const variantStyles = {
  success: { icon: CheckCircle2, className: 'border-success/40 text-success' },
  error: { icon: XCircle, className: 'border-error/40 text-error' },
  info: { icon: Info, className: 'border-outline-variant text-primary' },
}

interface ToastViewportProps {
  toasts: ToastMessage[]
  onDismiss: (id: number) => void
}

export function ToastViewport({ toasts, onDismiss }: ToastViewportProps) {
  return (
    <div aria-live="polite" className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2">
      {toasts.map((toast) => {
        const { icon: Icon, className } = variantStyles[toast.variant]
        return (
          <div
            key={toast.id}
            role={toast.variant === 'error' ? 'alert' : 'status'}
            className={cn('pointer-events-auto flex items-start gap-3 rounded-lg border bg-surface p-4 shadow-lg', className)}
          >
            <Icon className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
            <div className="flex-1 text-on-surface">
              {toast.title && <p className="text-label-lg">{toast.title}</p>}
              <p className="text-body-sm text-on-surface-variant">{toast.message}</p>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="rounded p-1 text-on-surface-variant hover:bg-surface-low"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
