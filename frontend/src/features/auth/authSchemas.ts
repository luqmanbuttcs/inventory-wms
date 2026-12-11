import { z } from 'zod'
import { PASSWORD_RULES } from '@/utils/passwordRules'

/**
 * Validation rules for the authentication forms (Zod schemas).
 * react-hook-form uses these through zodResolver(), and the inferred types
 * below describe each form's values.
 */

const emailField = z
  .string()
  .trim()
  .min(1, 'Email is required.')
  .pipe(z.email('Enter a valid email address.'))

export const superAdminLoginSchema = z.object({
  email: emailField,
  password: z.string().min(1, 'Password is required.'),
  rememberMe: z.boolean(),
})
export type SuperAdminLoginValues = z.infer<typeof superAdminLoginSchema>

export const companyLoginSchema = z.object({
  companyIdentifier: z
    .string()
    .trim()
    .min(1, 'Company identifier is required.')
    .regex(/^[a-z0-9-]+(\.stockpulse\.pk)?$/i, 'Use letters, numbers and hyphens only, e.g. al-noor-distributors.'),
  email: emailField,
  password: z.string().min(1, 'Password is required.'),
})
export type CompanyLoginValues = z.infer<typeof companyLoginSchema>

export const forgotPasswordSchema = z.object({
  email: emailField,
})
export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>

export const resetPasswordSchema = z
  .object({
    newPassword: z
      .string()
      .min(1, 'New password is required.')
      .refine((value) => PASSWORD_RULES.every((rule) => rule.test(value)), {
        message: 'Password does not meet all the requirements below.',
      }),
    confirmPassword: z.string().min(1, 'Please confirm your new password.'),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  })
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>
