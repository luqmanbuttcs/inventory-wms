import { Navigate, useNavigate } from 'react-router'
import { ArrowRight, CheckCircle2, Clock, Copy, FlaskConical } from 'lucide-react'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { EnvironmentBadge } from '@/components/layout/EnvironmentBadge'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { useEnvironment } from '@/hooks/useEnvironment'
import { useToast } from '@/hooks/useToast'
import { PATHS } from '@/routes/paths'
import { useRegistration } from '../useRegistration'

/**
 * Screen 10 – Registration Submitted / Pending Approval
 * Shows the application reference and what happens next.
 */
export function RegistrationSuccessPage() {
  const navigate = useNavigate()
  const toast = useToast()
  const { selectEnvironment } = useEnvironment()
  const { result } = useRegistration()

  // Nothing submitted yet: start the registration instead.
  if (!result) return <Navigate to={PATHS.registerProfile} replace />

  async function copyReference() {
    if (!result) return
    try {
      await navigator.clipboard.writeText(result.referenceNumber)
      toast.success('Reference number copied.')
    } catch {
      toast.error('Could not copy. Please select and copy the number manually.')
    }
  }

  function trySandbox() {
    selectEnvironment('sandbox')
    navigate(PATHS.companyLogin)
  }

  const nextSteps = [
    {
      title: 'Business & tax verification (1–2 business days)',
      detail: (
        <>
          Our onboarding team checks your NTN (<span className="font-mono">{result.taxNumber}</span>) and company
          details.
        </>
      ),
    },
    {
      title: 'Workspace set-up',
      detail: <>Your separate company workspace and {result.warehouseCount} warehouse(s) are prepared.</>,
    },
    {
      title: 'Admin activation email',
      detail: (
        <>
          We'll send an activation link to <strong>{result.ownerEmail}</strong> once approved.
        </>
      ),
    },
  ]

  return (
    <AuthLayout width="md" headerRight={<EnvironmentBadge showSwitch={false} />}>
      <Card className="flex flex-col gap-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-success-container text-success">
            <CheckCircle2 className="size-8" aria-hidden="true" />
          </span>
          <h1 className="font-display text-headline-md text-on-surface">Company registration submitted</h1>
          <p className="text-body-md text-on-surface-variant">
            Your application for <strong>{result.companyName}</strong> has been received and is waiting for review.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 rounded-md border border-outline-variant bg-surface-low p-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <span className="text-label-md text-on-surface-variant">Application reference number</span>
            <span className="flex items-center gap-2">
              <span className="font-mono text-title-md text-on-surface">{result.referenceNumber}</span>
              <button
                type="button"
                onClick={copyReference}
                aria-label="Copy reference number"
                className="rounded p-1 text-on-surface-variant hover:bg-surface-container hover:text-primary"
              >
                <Copy className="size-4" aria-hidden="true" />
              </button>
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-label-md text-on-surface-variant">Current status</span>
            <span role="status">
              <Badge tone="warning" icon={<Clock className="size-3.5" aria-hidden="true" />}>
                Pending Verification
              </Badge>
            </span>
          </div>
        </div>

        <section className="flex flex-col gap-4">
          <h2 className="font-display text-title-lg text-on-surface">What happens next</h2>
          <ol className="flex flex-col gap-4">
            {nextSteps.map((step, index) => (
              <li key={step.title} className="flex gap-3">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-surface-container text-label-md text-primary">
                  {index + 1}
                </span>
                <div className="flex flex-col gap-0.5">
                  <span className="text-label-lg text-on-surface">{step.title}</span>
                  <span className="text-body-sm text-on-surface-variant">{step.detail}</span>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <div className="flex flex-col-reverse items-stretch justify-between gap-4 border-t border-outline-variant pt-6 sm:flex-row sm:items-center">
          <Button
            variant="secondary"
            onClick={trySandbox}
            leftIcon={<FlaskConical className="size-4 text-safety-orange" aria-hidden="true" />}
          >
            Try Sandbox While Waiting
          </Button>
          <Button
            onClick={() => navigate(PATHS.companyLogin)}
            rightIcon={<ArrowRight className="size-4" aria-hidden="true" />}
          >
            Return to Login
          </Button>
        </div>
      </Card>
    </AuthLayout>
  )
}
