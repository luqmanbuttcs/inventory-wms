import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useSearchParams } from 'react-router'
import { Check, CheckCircle2, KeyRound, LockKeyhole, ShieldCheck } from 'lucide-react'
import { FormField } from '@/components/form/FormField'
import { PasswordInput } from '@/components/form/PasswordInput'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { EnvironmentBadge } from '@/components/layout/EnvironmentBadge'
import { Alert } from '@/components/ui/Alert'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { useToast } from '@/hooks/useToast'
import { PATHS } from '@/routes/paths'
import { getErrorMessage } from '@/services/api/apiError'
import { authService } from '@/services/authService'
import { resetPasswordSchema, type ResetPasswordValues } from '../authSchemas'
import { PasswordStrength } from '../components/PasswordStrength'

/**
 * Screen 6 – Reset Password
 * Opened from the emailed link: /reset-password?token=...
 * The user sets a new password that meets all the rules, then signs in again.
 */
export function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') ?? ''
  const toast = useToast()
  const [isDone, setIsDone] = useState(false)
  const [resetError, setResetError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { newPassword: '', confirmPassword: '' },
  })

  // useWatch re-renders the component as the user types, so the meter stays live.
  const newPassword = useWatch({ control, name: 'newPassword' })
  const confirmPassword = useWatch({ control, name: 'confirmPassword' })
  const passwordsMatch = confirmPassword.length > 0 && confirmPassword === newPassword

  async function onSubmit(values: ResetPasswordValues) {
    setResetError(null)
    try {
      await authService.resetPassword({ token, newPassword: values.newPassword })
      setIsDone(true)
      toast.success('Your password has been updated.', 'Password changed')
    } catch (error) {
      setResetError(getErrorMessage(error))
    }
  }

  return (
    <AuthLayout headerRight={<EnvironmentBadge showSwitch={false} />}>
      <Card className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <span className="flex size-10 items-center justify-center rounded-md bg-surface-container text-primary">
            <KeyRound className="size-5" aria-hidden="true" />
          </span>
          <h1 className="font-display text-headline-md text-on-surface">Create a new password</h1>
          <p className="text-body-sm text-on-surface-variant">Choose a strong password you don't use anywhere else.</p>
        </div>

        {/* No token in the link: nothing to reset. */}
        {!token && (
          <Alert variant="error" title="Invalid reset link">
            This link is missing its security token or has expired.{' '}
            <Link to={PATHS.forgotPassword} className="font-semibold underline">
              Request a new link
            </Link>
            .
          </Alert>
        )}

        {isDone ? (
          <div className="flex flex-col gap-4">
            <Alert variant="success" icon={CheckCircle2} title="Password updated">
              You can now sign in with your new password.
            </Alert>
            <ButtonLink to={PATHS.companyLogin} size="lg" fullWidth>
              Go to Sign In
            </ButtonLink>
          </div>
        ) : (
          token && (
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
              {resetError && <Alert variant="error">{resetError}</Alert>}

              <FormField label="New password" htmlFor="newPassword" required error={errors.newPassword?.message}>
                <PasswordInput
                  id="newPassword"
                  autoComplete="new-password"
                  placeholder="Enter new password"
                  hasError={!!errors.newPassword}
                  {...register('newPassword')}
                />
              </FormField>

              <PasswordStrength password={newPassword} />

              <FormField
                label="Confirm new password"
                htmlFor="confirmPassword"
                required
                error={errors.confirmPassword?.message}
              >
                <PasswordInput
                  id="confirmPassword"
                  autoComplete="new-password"
                  placeholder="Re-enter new password"
                  leftIcon={LockKeyhole}
                  hasError={!!errors.confirmPassword}
                  {...register('confirmPassword')}
                />
              </FormField>

              {passwordsMatch && !errors.confirmPassword && (
                <p className="flex items-center gap-1 text-body-sm text-success">
                  <Check className="size-4" aria-hidden="true" />
                  Passwords match
                </p>
              )}

              <Button
                type="submit"
                size="lg"
                fullWidth
                isLoading={isSubmitting}
                leftIcon={<ShieldCheck className="size-4" aria-hidden="true" />}
              >
                {isSubmitting ? 'Updating...' : 'Update Password'}
              </Button>
            </form>
          )
        )}
      </Card>
    </AuthLayout>
  )
}
