import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from 'react-router'
import { ArrowLeft, CheckCircle2, Mail, MailQuestion, Send } from 'lucide-react'
import { FormField } from '@/components/form/FormField'
import { TextInput } from '@/components/form/TextInput'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { EnvironmentBadge } from '@/components/layout/EnvironmentBadge'
import { Alert } from '@/components/ui/Alert'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { USE_MOCK_API } from '@/config/app'
import { useToast } from '@/hooks/useToast'
import { PATHS } from '@/routes/paths'
import { getErrorMessage } from '@/services/api/apiError'
import { authService, MOCK_RESET_TOKEN } from '@/services/authService'
import { forgotPasswordSchema, type ForgotPasswordValues } from '../authSchemas'

/**
 * Screen 5 – Forgot Password
 * Sends a reset link. The confirmation message is the same whether or not the
 * account exists, so this page can't be used to discover registered emails.
 */

const RESEND_WAIT_SECONDS = 45

export function ForgotPasswordPage() {
  const toast = useToast()
  const [sentToEmail, setSentToEmail] = useState<string | null>(null)
  const [secondsLeft, setSecondsLeft] = useState(0)
  const [isResending, setIsResending] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  })

  // Count down once per second until the user may resend.
  useEffect(() => {
    if (secondsLeft <= 0) return
    const timer = setTimeout(() => setSecondsLeft((seconds) => seconds - 1), 1000)
    return () => clearTimeout(timer)
  }, [secondsLeft])

  async function sendResetLink(email: string) {
    await authService.requestPasswordReset(email)
    setSentToEmail(email)
    setSecondsLeft(RESEND_WAIT_SECONDS)
  }

  async function onSubmit(values: ForgotPasswordValues) {
    try {
      await sendResetLink(values.email)
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  async function handleResend() {
    if (!sentToEmail) return
    setIsResending(true)
    try {
      await sendResetLink(sentToEmail)
      toast.success('A new reset link has been requested.')
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setIsResending(false)
    }
  }

  const countdown = `00:${String(secondsLeft).padStart(2, '0')}`

  return (
    <AuthLayout
      headerRight={
        <div className="flex flex-wrap items-center gap-4">
          <EnvironmentBadge showSwitch={false} />
          <Link
            to={PATHS.companyLogin}
            className="inline-flex items-center gap-1 text-label-md text-on-surface-variant hover:text-primary"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to Sign In
          </Link>
        </div>
      }
    >
      <Card className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <span className="flex size-10 items-center justify-center rounded-md bg-surface-container text-primary">
            <MailQuestion className="size-5" aria-hidden="true" />
          </span>
          <h1 className="font-display text-headline-md text-on-surface">Reset your password</h1>
          <p className="text-body-sm text-on-surface-variant">
            Enter the work email linked to your StockPulse account. We'll send a one-time reset link that is valid for
            30 minutes.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
          <FormField
            label="Registered work email"
            htmlFor="email"
            required
            hint="Sign in again in the same environment (Sandbox or Production) you are using now."
            error={errors.email?.message}
          >
            <TextInput
              id="email"
              type="email"
              autoComplete="email"
              placeholder="name@company.pk"
              leftIcon={Mail}
              hasError={!!errors.email}
              {...register('email')}
            />
          </FormField>

          <Button
            type="submit"
            size="lg"
            fullWidth
            isLoading={isSubmitting}
            leftIcon={<Send className="size-4" aria-hidden="true" />}
          >
            {isSubmitting ? 'Sending...' : 'Send Reset Link'}
          </Button>
        </form>

        {sentToEmail && (
          <Alert variant="success" icon={CheckCircle2} title="Reset link sent">
            If an account exists for <strong>{sentToEmail}</strong>, we've sent a recovery email. Check your spam folder
            too.{' '}
            {secondsLeft > 0 ? (
              <span>You can resend in {countdown}.</span>
            ) : (
              <button
                type="button"
                onClick={handleResend}
                disabled={isResending}
                className="font-semibold underline disabled:opacity-60"
              >
                {isResending ? 'Resending...' : 'Resend link'}
              </button>
            )}
          </Alert>
        )}

        {/* No real email is sent in mock mode, so offer a shortcut to the reset screen. */}
        {sentToEmail && USE_MOCK_API && (
          <ButtonLink to={`${PATHS.resetPassword}?token=${MOCK_RESET_TOKEN}`} variant="secondary" fullWidth>
            Open reset link (demo mode)
          </ButtonLink>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-outline-variant pt-4">
          <Link to={PATHS.companyLogin} className="text-label-md text-primary hover:underline">
            Return to Company Admin Login
          </Link>
          <Link to={PATHS.superAdminLogin} className="text-label-md text-on-surface-variant hover:text-primary">
            Super Admin Login
          </Link>
        </div>
      </Card>
    </AuthLayout>
  )
}
