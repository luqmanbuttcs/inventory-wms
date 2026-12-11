import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router'
import { KeyRound, Lock, Mail, ShieldAlert, ShieldCheck } from 'lucide-react'
import { Checkbox } from '@/components/form/Checkbox'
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
import { superAdminLoginSchema, type SuperAdminLoginValues } from '../authSchemas'
import { SandboxDemoHint } from '../components/SandboxDemoHint'

/**
 * Screen 3 – Super Admin Login
 * Platform administrators sign in with email + password.
 */
export function SuperAdminLoginPage() {
  const navigate = useNavigate()
  const { environment } = useEnvironment()
  const { startSession } = useAuth()
  const toast = useToast()
  const [loginError, setLoginError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<SuperAdminLoginValues>({
    resolver: zodResolver(superAdminLoginSchema),
    defaultValues: { email: '', password: '', rememberMe: false },
  })

  async function onSubmit(values: SuperAdminLoginValues) {
    if (!environment) return
    setLoginError(null)
    try {
      const session = await authService.loginSuperAdmin(values, environment.id)
      startSession(session, values.rememberMe)
      toast.success(`Welcome back, ${session.user.fullName}.`, 'Signed in')
      navigate(getHomePathForRole(session.user.role), { replace: true })
    } catch (error) {
      setLoginError(getErrorMessage(error))
    }
  }

  function fillDemoCredentials() {
    setValue('email', SANDBOX_DEMO_CREDENTIALS.superAdmin.email, { shouldValidate: true })
    setValue('password', SANDBOX_DEMO_CREDENTIALS.superAdmin.password, { shouldValidate: true })
  }

  return (
    <AuthLayout headerRight={<EnvironmentBadge />}>
      <div className="flex flex-col gap-6">
        <Card className="flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 rounded-md bg-surface-container px-2 py-1 text-label-sm text-primary">
                <ShieldAlert className="size-3.5" aria-hidden="true" />
                Platform Administration
              </span>
              <span className="inline-flex items-center gap-1 text-label-sm text-success">
                <Lock className="size-3.5" aria-hidden="true" />
                Secure connection
              </span>
            </div>
            <h1 className="pt-1 font-display text-headline-md text-on-surface">Super Admin Sign In</h1>
            <p className="text-body-sm text-on-surface-variant">
              Manage companies, subscriptions, platform audit logs and system health.
            </p>
          </div>

          <Alert variant="warning" icon={KeyRound}>
            Restricted portal. All sign-ins are logged with IP address and time.
          </Alert>

          <SandboxDemoHint onUseDemo={fillDemoCredentials} />

          {loginError && <Alert variant="error">{loginError}</Alert>}

          {/* noValidate: we show our own validation messages instead of the browser's */}
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
            <FormField label="Administrator email" htmlFor="email" required error={errors.email?.message}>
              <TextInput
                id="email"
                type="email"
                autoComplete="username"
                placeholder="name@stockpulse.pk"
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

            <Checkbox label="Remember this trusted workstation for 12 hours" {...register('rememberMe')} />

            <Button
              type="submit"
              size="lg"
              fullWidth
              isLoading={isSubmitting}
              leftIcon={<ShieldCheck className="size-4" aria-hidden="true" />}
            >
              {isSubmitting ? 'Signing in...' : 'Sign In to Super Admin Console'}
            </Button>
          </form>
        </Card>

        <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-body-sm text-on-surface-variant">
          <span>Looking for a company workspace?</span>
          <Link to={PATHS.companyLogin} className="text-label-md text-primary hover:underline">
            Company Admin Login
          </Link>
        </div>
      </div>
    </AuthLayout>
  )
}
