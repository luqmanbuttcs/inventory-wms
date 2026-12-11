/**
 * Password requirements, defined once and used by:
 *  - the validation schema (blocks weak passwords)
 *  - the checklist and strength meter on the Reset Password screen
 */
export interface PasswordRule {
  id: string
  label: string
  test: (password: string) => boolean
}

export const PASSWORD_RULES: PasswordRule[] = [
  { id: 'length', label: 'At least 12 characters long', test: (value) => value.length >= 12 },
  {
    id: 'case',
    label: 'Contains uppercase and lowercase letters',
    test: (value) => /[a-z]/.test(value) && /[A-Z]/.test(value),
  },
  { id: 'number', label: 'Includes at least one number (0–9)', test: (value) => /\d/.test(value) },
  {
    id: 'special',
    label: 'Includes a special character (!@#$%^&*)',
    test: (value) => /[^A-Za-z0-9]/.test(value),
  },
]

export type PasswordStrength = 'Too weak' | 'Weak' | 'Fair' | 'Good' | 'Strong'

const STRENGTH_LABELS: PasswordStrength[] = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong']

/** Returns how many rules pass (0–4) and a matching label. */
export function getPasswordStrength(password: string): { score: number; label: PasswordStrength } {
  const score = PASSWORD_RULES.filter((rule) => rule.test(password)).length
  return { score, label: STRENGTH_LABELS[score] }
}
