import { useNavigate } from 'react-router'
import { Construction, LogOut } from 'lucide-react'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { EnvironmentBadge } from '@/components/layout/EnvironmentBadge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/hooks/useToast'
import { PATHS } from '@/routes/paths'

/**
 * Temporary landing page after sign-in, so the login flow can be tested end to end.
 * Replaced by the Super Admin dashboard (Set 02) and Company Admin dashboard (Set 03).
 */
export function ComingSoonDashboardPage({ area, nextSet }: { area: string; nextSet: string }) {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const toast = useToast()

  async function handleLogout() {
    // Leave the protected page first; otherwise its guard would redirect to the login screen.
    navigate(PATHS.home, { replace: true })
    await logout()
    toast.info('You have been signed out.')
  }

  return (
    <AuthLayout width="md" headerRight={<EnvironmentBadge />}>
      <Card className="flex flex-col items-center gap-4 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-surface-container text-primary">
          <Construction className="size-6" aria-hidden="true" />
        </span>
        <h1 className="font-display text-headline-md text-on-surface">{area}</h1>
        <p className="text-body-md text-on-surface-variant">
          Signed in as <strong>{user?.fullName}</strong> ({user?.email})
          {user?.companyName && (
            <>
              {' '}
              for <strong>{user.companyName}</strong>
            </>
          )}
          .
        </p>
        <p className="text-body-sm text-on-surface-variant">This dashboard will be built in {nextSet}.</p>
        <Button variant="secondary" onClick={handleLogout} leftIcon={<LogOut className="size-4" aria-hidden="true" />}>
          Log out
        </Button>
      </Card>
    </AuthLayout>
  )
}
