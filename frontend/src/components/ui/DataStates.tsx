import type { ReactNode } from 'react'
import { AlertTriangle, Inbox, Loader2, type LucideIcon } from 'lucide-react'
import { Button } from './Button'

/** Shown while a page or section is loading for the first time. */
export function LoadingState({ label = 'Loading…' }: { label?: string }) {
  return (
    <div role="status" className="flex items-center justify-center gap-2 py-16 text-body-md text-on-surface-variant">
      <Loader2 className="size-5 animate-spin" aria-hidden="true" />
      {label}
    </div>
  )
}

/** Shown when loading failed, with a retry button. */
export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 py-16 text-center">
      <AlertTriangle className="size-8 text-error" aria-hidden="true" />
      <p className="text-body-md text-on-surface">{message}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  )
}

/** Shown when a list has no rows (e.g. no search results). */
export function EmptyState({
  title,
  message,
  icon: Icon = Inbox,
  action,
}: {
  title: string
  message?: string
  icon?: LucideIcon
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center gap-2 px-4 py-12 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-surface-container text-primary">
        <Icon className="size-6" aria-hidden="true" />
      </span>
      <p className="text-title-md text-on-surface">{title}</p>
      {message && <p className="max-w-sm text-body-sm text-on-surface-variant">{message}</p>}
      {action}
    </div>
  )
}
