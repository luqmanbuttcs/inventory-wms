import { CheckCircle2, Circle } from 'lucide-react'
import { getPasswordStrength, PASSWORD_RULES } from '@/utils/passwordRules'
import { cn } from '@/utils/cn'

/**
 * Strength meter (4 bars) and requirement checklist for a password.
 * Updates live as the user types.
 */
const BAR_COLOURS = ['bg-error', 'bg-error', 'bg-warning', 'bg-primary-container', 'bg-success']
const LABEL_COLOURS = ['text-error', 'text-error', 'text-warning', 'text-primary', 'text-success']

export function PasswordStrength({ password }: { password: string }) {
  const { score, label } = getPasswordStrength(password)

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between">
          <span className="text-label-md text-on-surface-variant">Password strength</span>
          <span className={cn('text-label-md', LABEL_COLOURS[score])}>{password ? label : '—'}</span>
        </div>
        <div
          className="grid grid-cols-4 gap-1"
          role="meter"
          aria-label="Password strength"
          aria-valuemin={0}
          aria-valuemax={4}
          aria-valuenow={score}
          aria-valuetext={label}
        >
          {[1, 2, 3, 4].map((bar) => (
            <span
              key={bar}
              className={cn('h-1.5 rounded-full', bar <= score ? BAR_COLOURS[score] : 'bg-outline-variant')}
            />
          ))}
        </div>
      </div>

      <ul className="flex flex-col gap-1">
        {PASSWORD_RULES.map((rule) => {
          const passed = rule.test(password)
          const Icon = passed ? CheckCircle2 : Circle
          return (
            <li
              key={rule.id}
              className={cn('flex items-center gap-2 text-body-sm', passed ? 'text-success' : 'text-on-surface-variant')}
            >
              <Icon className="size-4 shrink-0" aria-hidden="true" />
              {rule.label}
              <span className="sr-only">{passed ? '(met)' : '(not met)'}</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
