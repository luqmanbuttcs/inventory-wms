import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router'
import { ArrowRight, Building2, Mail } from 'lucide-react'
import { FormField } from '@/components/form/FormField'
import { PasswordInput } from '@/components/form/PasswordInput'
import { TextInput } from '@/components/form/TextInput'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { EnvironmentBadge } from '@/components/layout/EnvironmentBadge'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { useAuth } from '@/hooks/useAuth'
import { useEnvironment } from '@/hooks/useEnvironment'
import { useToast } from '@/hooks/useToast'
import { SANDBOX_DEMO_CREDENTIALS } from '@/mocks/data/users'
import { getHomePathForRole, PATHS } from '@/routes/paths'
import { getErrorMessage } from '@/services/api/apiError'
import { authService } from '@/services/authService'
import type { CompanyWorkspaceSummary } from '@/types/auth'
import { companyLoginSchema, type CompanyLoginValues } from '../authSchemas'
import { SandboxDemoHint } from '../components/SandboxDemoHint'

/**
 * Screen 4 – Company Admin Login
 * Company users sign in with their company identifier (workspace slug), email and password.
 * When the identifier is filled in, the left panel shows that company's workspace details.
 */
export function CompanyLoginPage() {
  const navigate = useNavigate()
  const { environment } = useEnvironment()
  const { startSession } = useAuth()
  const toast = useToast()
  const [loginError, setLoginError] = useState<string | null>(null)
  const [workspace, setWorkspace] = useState<CompanyWorkspaceSummary | null>(null)

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CompanyLoginValues>({
    resolver: zodResolver(companyLoginSchema),
    defaultValues: { companyIdentifier: '', email: '', password: '' },
  })

  /** Look up the company when the identifier field loses focus. */
  async function lookupWorkspace(identifier: string) {
    if (!environment || !identifier.trim()) {
      setWorkspace(null)
      return
    }
    try {
      setWorkspace(await authService.findCompanyWorkspace(identifier, environment.id))
    } catch {
      setWorkspace(null)
    }
  }

  async function onSubmit(values: CompanyLoginValues) {
    if (!environment) return
    setLoginError(null)
    try {
      const session = await authService.loginCompanyUser(values, environment.id)
      startSession(session, false)
      toast.success(`Welcome back, ${session.user.fullName}.`, 'Signed in')
      navigate(getHomePathForRole(session.user.role), { replace: true })
    } catch (error) {
      setLoginError(getErrorMessage(error))
    }
  }

  function fillDemoCredentials() {
    const demo = SANDBOX_DEMO_CREDENTIALS.companyAdmin
    setValue('companyIdentifier', demo.companyIdentifier, { shouldValidate: true })
    setValue('email', demo.email, { shouldValidate: true })
    setValue('password', demo.password, { shouldValidate: true })
    void lookupWorkspace(demo.companyIdentifier)
  }

  const identifierField = register('companyIdentifier')

  return (
    <AuthLayout width="lg" headerRight={<EnvironmentBadge />}>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:gap-8">
        <WorkspacePanel workspace={workspace} />

        <Card className="flex flex-col justify-between gap-6 md:col-span-7">
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-1">
              <h1 className="font-display text-headline-md text-on-surface">Company Portal Sign In</h1>
              <p className="text-body-sm text-on-surface-variant">
                Enter your company identifier, then sign in with your staff email and password.
              </p>
            </div>

            <SandboxDemoHint onUseDemo={fillDemoCredentials} />

            {loginError && <Alert variant="error">{loginError}</Alert>}

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
              <FormField
                label="Company identifier or domain"
                htmlFor="companyIdentifier"
                required
                hint="Your company's workspace name, e.g. al-noor-distributors."
                error={errors.companyIdentifier?.message}
              >
                <TextInput
                  id="companyIdentifier"
                  placeholder="company-name"
                  autoComplete="organization"
                  leftIcon={Building2}
                  mono
                  className="pr-36"
                  hasError={!!errors.companyIdentifier}
                  rightSlot={<span className="pr-1 font-mono text-mono-sm text-on-surface-variant">.stockpulse.pk</span>}
                  {...identifierField}
                  onBlur={(event) => {
                    void identifierField.onBlur(event) // keep react-hook-form's own blur handling
                    void lookupWorkspace(event.target.value)
                  }}
                />
              </FormField>

              <FormField label="Work email" htmlFor="email" required error={errors.email?.message}>
                <TextInput
                  id="email"
                  type="email"
                  autoComplete="username"
                  placeholder="you@company.pk"
                  leftIcon={Mail}
                  hasError={!!errors.email}
                  {...register('email')}
                />
              </FormField>

              <FormField
                label="Password"
                htmlFor="password"
                required
                error={errors.password?.message}
                labelAction={
                  <Link to={PATHS.forgotPassword} className="text-label-md text-primary hover:underline">
                    Forgot password?
                  </Link>
                }
              >
                <PasswordInput
                  id="password"
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  hasError={!!errors.password}
                  {...register('password')}
                />
              </FormField>

              <Button
                type="submit"
                size="lg"
                fullWidth
                isLoading={isSubmitting}
                rightIcon={<ArrowRight className="size-4" aria-hidden="true" />}
              >
                {isSubmitting ? 'Signing in...' : 'Sign In to Company Workspace'}
              </Button>
            </form>
          </div>

          <div className="flex flex-col gap-2 border-t border-outline-variant pt-4 text-body-sm text-on-surface-variant">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span>New organization?</span>
              <Link to={PATHS.registerProfile} className="text-label-md text-primary hover:underline">
                Register a Company
              </Link>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span>Platform administrator?</span>
              <Link to={PATHS.superAdminLogin} className="text-label-md text-primary hover:underline">
                Super Admin Login
              </Link>
            </div>
          </div>
        </Card>
      </div>
    </AuthLayout>
  )
}

/** Left-hand blue panel: generic text until a company is found, then that company's details. */
function WorkspacePanel({ workspace }: { workspace: CompanyWorkspaceSummary | null }) {
  const statusLabel = {
    operational: { text: 'Operational', dot: 'bg-success' },
    suspended: { text: 'Suspended', dot: 'bg-error' },
    pending: { text: 'Pending approval', dot: 'bg-warning' },
  }

  return (
    <aside className="flex flex-col justify-between gap-8 rounded-lg bg-primary p-6 text-on-primary shadow-card sm:p-8 md:col-span-5">
      <div className="flex flex-col gap-6">
        <div className="flex items-center gap-4">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-md bg-surface font-display text-title-lg text-primary">
            {workspace ? workspace.initials : <Building2 className="size-6" aria-hidden="true" />}
          </div>
          <div className="flex min-w-0 flex-col">
            <span className="font-display text-title-lg">{workspace ? workspace.name : 'Your company workspace'}</span>
            <span className="truncate font-mono text-mono-sm text-on-primary-container">
              {workspace ? `${workspace.slug}.stockpulse.pk` : 'company-name.stockpulse.pk'}
            </span>
          </div>
        </div>
        <div className="flex flex-col gap-2 border-t border-on-primary/20 pt-4">
          <span className="text-label-md text-on-primary-container">
            {workspace ? 'Verified Tenant Workspace' : 'Company Portal'}
          </span>
          <p className="text-body-md text-on-primary/90">
            Sign in to manage your warehouses, purchase orders, stock transfers and staff permissions.
          </p>
        </div>
      </div>

      {workspace && (
        <div className="flex flex-col gap-1 rounded-md bg-primary-container p-4">
          <div className="flex items-center justify-between">
            <span className="text-label-md">Active Warehouses</span>
            <span className="font-mono text-mono-md tabular-nums">
              {String(workspace.activeWarehouses).padStart(2, '0')}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-label-md">Workspace Status</span>
            <span className="inline-flex items-center gap-1 text-label-sm text-on-primary-container">
              <span className={`size-2 rounded-full ${statusLabel[workspace.status].dot}`} aria-hidden="true" />
              {statusLabel[workspace.status].text}
            </span>
          </div>
        </div>
      )}
    </aside>
  )
}
