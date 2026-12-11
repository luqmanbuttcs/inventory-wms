import type { ReactNode } from 'react'
import { Check } from 'lucide-react'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { EnvironmentBadge } from '@/components/layout/EnvironmentBadge'
import { cn } from '@/utils/cn'

/**
 * Layout for registration steps 1–3: the auth layout plus a progress stepper
 * in the header and a "Step X of 3" page heading.
 */
const STEPS = ['Company Profile', 'Operations & Owner', 'Review & Submit']

interface RegistrationLayoutProps {
  /** 1, 2 or 3 */
  currentStep: number
  title: string
  description: string
  children: ReactNode
}

export function RegistrationLayout({ currentStep, title, description, children }: RegistrationLayoutProps) {
  return (
    <AuthLayout
      width="lg"
      centered={false}
      headerCenter={<RegistrationStepper currentStep={currentStep} />}
      headerRight={<EnvironmentBadge />}
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <span className="text-label-md text-secondary">
            Step {currentStep} of {STEPS.length}
          </span>
          <h1 className="font-display text-headline-md text-on-surface sm:text-headline-lg">{title}</h1>
          <p className="text-body-md text-on-surface-variant">{description}</p>
        </div>
        {children}
      </div>
    </AuthLayout>
  )
}

function RegistrationStepper({ currentStep }: { currentStep: number }) {
  return (
    <nav aria-label="Registration progress" className="order-last w-full md:order-none md:w-auto">
      <ol className="flex items-center gap-2">
        {STEPS.map((label, index) => {
          const stepNumber = index + 1
          const isDone = stepNumber < currentStep
          const isCurrent = stepNumber === currentStep
          return (
            <li key={label} className="flex items-center gap-2" aria-current={isCurrent ? 'step' : undefined}>
              <span
                className={cn(
                  'flex size-6 shrink-0 items-center justify-center rounded-full text-label-md',
                  isDone && 'bg-success text-white',
                  isCurrent && 'bg-primary text-on-primary',
                  !isDone && !isCurrent && 'border border-outline-variant bg-surface text-on-surface-variant',
                )}
              >
                {isDone ? <Check className="size-3.5" aria-hidden="true" /> : stepNumber}
              </span>
              <span
                className={cn(
                  'hidden text-label-md lg:inline',
                  isCurrent ? 'text-on-surface' : 'text-on-surface-variant',
                )}
              >
                {label}
              </span>
              {stepNumber < STEPS.length && <span className="h-px w-6 bg-outline-variant" aria-hidden="true" />}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
