import { Link, useLocation, useNavigate } from 'react-router'
import { ArrowLeft, ArrowRight, CheckCircle2, DatabaseZap, FlaskConical, ShieldCheck, type LucideIcon } from 'lucide-react'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { Alert } from '@/components/ui/Alert'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ENVIRONMENTS } from '@/config/environments'
import { useAuth } from '@/hooks/useAuth'
import { useEnvironment } from '@/hooks/useEnvironment'
import { useToast } from '@/hooks/useToast'
import { PATHS } from '@/routes/paths'
import type { EnvironmentId } from '@/types/environment'
import { cn } from '@/utils/cn'

/**
 * Screen 2 – Environment Selection
 * The user picks Sandbox or Production. The choice is saved for this browser
 * session and shown at the top of every following screen.
 */

const ENVIRONMENT_DETAILS: Record<EnvironmentId, { icon: LucideIcon; description: string; points: string[] }> = {
  sandbox: {
    icon: FlaskConical,
    description:
      'A safe workspace for product demos, trying out workflows, API testing and staff training, with no risk to real operations.',
    points: [
      'Pre-loaded with sample SKUs, warehouses and orders',
      'Test data can be reset with no impact on live stock',
      'No billing or company verification required',
    ],
  },
  production: {
    icon: ShieldCheck,
    description:
      'The live environment for verified companies managing real warehouse stock, supplier purchasing and customer deliveries.',
    points: [
      'Real-time multi-warehouse ledger with full audit logs',
      'Role-based access for admins, staff, suppliers and customers',
      'Encrypted daily backups and high availability',
    ],
  },
}

/** Pages we may return to after choosing (anything else falls back to the company login). */
const ALLOWED_RETURN_PATHS: string[] = [
  PATHS.superAdminLogin,
  PATHS.companyLogin,
  PATHS.forgotPassword,
  PATHS.resetPassword,
  PATHS.registerProfile,
  PATHS.registerOperations,
  PATHS.registerReview,
]

export function EnvironmentSelectionPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { environment: currentEnvironment, selectEnvironment } = useEnvironment()
  const { session, logout } = useAuth()
  const toast = useToast()

  // If a guard sent the user here, it stored the page they wanted in location.state.from.
  const requestedPath = (location.state as { from?: string } | null)?.from
  const nextPath = requestedPath && ALLOWED_RETURN_PATHS.includes(requestedPath) ? requestedPath : PATHS.companyLogin

  async function handleSelect(id: EnvironmentId) {
    // Environments don't share accounts, so a session from the other environment must end.
    if (session && session.environment !== id) {
      await logout()
      toast.info('You were signed out because accounts are separate in each environment.')
    }
    selectEnvironment(id)
    toast.success(`${ENVIRONMENTS[id].label} environment selected.`)
    navigate(nextPath)
  }

  return (
    <AuthLayout
      width="lg"
      headerRight={
        <Link
          to={PATHS.home}
          className="inline-flex items-center gap-1 text-label-md text-on-surface-variant hover:text-primary"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to Platform Home
        </Link>
      }
    >
      <div className="flex flex-col gap-8">
        <div className="flex flex-col items-center gap-2 text-center">
          <h1 className="font-display text-headline-md text-on-surface sm:text-headline-lg">
            Choose your platform environment
          </h1>
          <p className="max-w-xl text-body-md text-on-surface-variant">
            Try things out in an isolated demo workspace, or sign in to your company's live operations.
          </p>
        </div>

        <Alert variant="info" icon={DatabaseZap} title="Complete data isolation">
          Sandbox and Production are fully separate. They do not share user accounts, stock ledgers, SKUs or order
          history.
        </Alert>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {(['sandbox', 'production'] as const).map((id) => (
            <EnvironmentCard
              key={id}
              id={id}
              isCurrent={currentEnvironment?.id === id}
              onSelect={() => handleSelect(id)}
            />
          ))}
        </div>

        <p className="text-center text-body-sm text-on-surface-variant">
          New to StockPulse?{' '}
          <button
            type="button"
            onClick={() => {
              selectEnvironment('production')
              navigate(PATHS.registerProfile)
            }}
            className="text-label-md text-primary hover:underline"
          >
            Register your company for Production
          </button>{' '}
          or try it right away in Sandbox.
        </p>
      </div>
    </AuthLayout>
  )
}

function EnvironmentCard({ id, isCurrent, onSelect }: { id: EnvironmentId; isCurrent: boolean; onSelect: () => void }) {
  const config = ENVIRONMENTS[id]
  const { icon: Icon, description, points } = ENVIRONMENT_DETAILS[id]
  const isSandbox = id === 'sandbox'

  return (
    <Card
      className={cn(
        'flex h-full flex-col justify-between gap-6 border-2',
        isSandbox ? 'border-safety-orange/40' : 'border-primary',
      )}
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                'flex size-10 items-center justify-center rounded-md',
                isSandbox ? 'bg-secondary-container text-secondary' : 'bg-surface-container text-primary',
              )}
            >
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <h2 className="font-display text-headline-sm text-on-surface">{config.label}</h2>
          </div>
          <Badge tone={isSandbox ? 'sandbox' : 'primary'}>{config.tagline}</Badge>
        </div>
        <p className="text-body-md text-on-surface-variant">{description}</p>
        <ul className="flex flex-col gap-2">
          {points.map((point) => (
            <li key={point} className="flex items-start gap-2 text-body-sm text-on-surface">
              <CheckCircle2
                className={cn('mt-0.5 size-4 shrink-0', isSandbox ? 'text-safety-orange' : 'text-primary')}
                aria-hidden="true"
              />
              {point}
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-col gap-2 border-t border-outline-variant pt-4">
        <span className="font-mono text-mono-sm text-on-surface-variant">Endpoint: {config.endpointLabel}</span>
        {isCurrent && <span className="text-label-md text-success">Currently selected</span>}
        <Button
          variant={isSandbox ? 'sandbox' : 'primary'}
          size="lg"
          fullWidth
          onClick={onSelect}
          rightIcon={<ArrowRight className="size-4" aria-hidden="true" />}
        >
          Continue to {config.label}
        </Button>
      </div>
    </Card>
  )
}
