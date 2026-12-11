import { SearchX } from 'lucide-react'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { PATHS } from '@/routes/paths'

/** Shown for any URL that doesn't match a route. */
export function NotFoundPage() {
  return (
    <AuthLayout>
      <Card className="flex flex-col items-center gap-4 text-center">
        <SearchX className="size-10 text-on-surface-variant" aria-hidden="true" />
        <h1 className="font-display text-headline-md text-on-surface">Page not found</h1>
        <p className="text-body-md text-on-surface-variant">The page you're looking for doesn't exist or has moved.</p>
        <ButtonLink to={PATHS.home}>Back to home</ButtonLink>
      </Card>
    </AuthLayout>
  )
}
