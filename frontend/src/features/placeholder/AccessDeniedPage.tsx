import { ShieldOff } from 'lucide-react'
import { ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { PATHS } from '@/routes/paths'

/** Shown inside a portal when the user's role doesn't allow the page they opened. */
export function AccessDeniedPage() {
  return (
    <Card className="mx-auto flex max-w-lg flex-col items-center gap-3 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-error-container text-error">
        <ShieldOff className="size-6" aria-hidden="true" />
      </span>
      <h1 className="font-display text-headline-sm text-on-surface">Access denied</h1>
      <p className="text-body-md text-on-surface-variant">
        Your role doesn't include access to this page. Ask a Super Admin if you need it.
      </p>
      <ButtonLink to={PATHS.superAdminDashboard} variant="secondary">
        Back to dashboard
      </ButtonLink>
    </Card>
  )
}
