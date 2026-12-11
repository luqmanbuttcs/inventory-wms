import { useCallback, useState } from 'react'
import { Check, Minus, Pencil, Plus, Power } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { ErrorState, LoadingState } from '@/components/ui/DataStates'
import { SectionCard } from '@/components/ui/SectionCard'
import { useAsync } from '@/hooks/useAsync'
import { usePermissions } from '@/hooks/usePermissions'
import { useToast } from '@/hooks/useToast'
import { getErrorMessage } from '@/services/api/apiError'
import { planService, type PlanWithUsage } from '@/services/platform/planService'
import type { SubscriptionPlan } from '@/types/billing'
import { cn } from '@/utils/cn'
import { formatCurrency, formatLimit, formatStorage } from '@/utils/format'
import { PLAN_FEATURES } from '../platformOptions'
import { SUPER_ADMIN_CRUMB } from '../superAdminNav'
import { PlanFormModal } from './PlanFormModal'

/** Set 02, screen 6: SaaS plans, their prices, limits and features. */
export function PlansPage() {
  const { can } = usePermissions()
  const toast = useToast()

  const loadPlans = useCallback(() => planService.list(), [])
  const { data: plans, error, reload } = useAsync(loadPlans)

  // The form modal: closed, creating (plan = null) or editing a plan.
  const [form, setForm] = useState<{ open: boolean; plan: SubscriptionPlan | null }>({ open: false, plan: null })
  const [planToToggle, setPlanToToggle] = useState<PlanWithUsage | null>(null)
  const [isToggling, setIsToggling] = useState(false)

  async function handleToggle() {
    if (!planToToggle) return
    setIsToggling(true)
    try {
      await planService.setActive(planToToggle.id, !planToToggle.isActive)
      toast.success(`Plan "${planToToggle.name}" has been ${planToToggle.isActive ? 'deactivated' : 'activated'}.`)
      setPlanToToggle(null)
      reload()
    } catch (toggleError) {
      toast.error(getErrorMessage(toggleError))
    } finally {
      setIsToggling(false)
    }
  }

  const header = (
    <PageHeader
      breadcrumbs={[SUPER_ADMIN_CRUMB, { label: 'Plans' }]}
      title="Subscription Plans"
      description="Pricing tiers in PKR, with warehouse, branch, staff and product limits and included features."
      actions={
        can('plans', 'create') && (
          <Button leftIcon={<Plus className="size-4" aria-hidden="true" />} onClick={() => setForm({ open: true, plan: null })}>
            Create Plan
          </Button>
        )
      }
    />
  )

  if (error && !plans) return <>{header}<ErrorState message={error} onRetry={reload} /></>
  if (!plans) return <>{header}<LoadingState label="Loading plans…" /></>

  return (
    <>
      {header}

      <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-4">
        {plans.map((plan) => (
          <Card key={plan.id} padding="md" className={cn('flex flex-col gap-4', !plan.isActive && 'opacity-75')}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-display text-title-lg text-on-surface">{plan.name}</h2>
                <p className="text-label-md text-on-surface-variant">
                  {plan.companyCount} {plan.companyCount === 1 ? 'company' : 'companies'}
                </p>
              </div>
              <Badge tone={plan.isActive ? 'success' : 'neutral'}>{plan.isActive ? 'Active' : 'Inactive'}</Badge>
            </div>
            <div>
              <p className="font-display text-headline-md text-on-surface">
                {plan.monthlyPrice ? formatCurrency(plan.monthlyPrice) : 'Free'}
                {plan.monthlyPrice > 0 && <span className="text-body-md text-on-surface-variant"> / month</span>}
              </p>
              {plan.annualPrice > 0 && <p className="text-body-sm text-on-surface-variant">{formatCurrency(plan.annualPrice)} / year</p>}
            </div>
            <p className="text-body-sm text-on-surface-variant">{plan.description}</p>
            <ul className="flex flex-col gap-1 text-body-sm text-on-surface">
              <li>
                {formatLimit(plan.maxWarehouses)} warehouses · {formatLimit(plan.maxBranches)} branches
              </li>
              <li>Up to {formatLimit(plan.maxStaffUsers)} staff users</li>
              <li>
                {formatLimit(plan.maxProducts)} SKUs · {formatStorage(plan.storageGb)} storage
              </li>
              <li>{plan.trialDays ? `${plan.trialDays}-day free trial` : 'No trial'}</li>
            </ul>
            <div className="mt-auto flex flex-wrap gap-2">
              {can('plans', 'update') && (
                <Button size="sm" variant="secondary" leftIcon={<Pencil className="size-3.5" aria-hidden="true" />} onClick={() => setForm({ open: true, plan })}>
                  Edit Plan
                </Button>
              )}
              {can('plans', 'manage') && (
                <Button
                  size="sm"
                  variant="ghost"
                  leftIcon={<Power className="size-3.5" aria-hidden="true" />}
                  className={plan.isActive ? 'text-error hover:bg-error-container' : undefined}
                  onClick={() => setPlanToToggle(plan)}
                >
                  {plan.isActive ? 'Deactivate' : 'Activate'}
                </Button>
              )}
            </div>
          </Card>
        ))}
      </div>

      <SectionCard title="Plan Limits & Features" description="Side-by-side comparison of every plan." flush>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-body-md">
            <caption className="sr-only">Plan comparison</caption>
            <thead>
              <tr className="border-b border-outline-variant bg-surface-low">
                <th scope="col" className="px-4 py-3 text-label-md text-on-surface-variant">
                  Limit / Feature
                </th>
                {plans.map((plan) => (
                  <th key={plan.id} scope="col" className="px-4 py-3 text-label-md text-on-surface-variant">
                    {plan.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                { label: 'Warehouses / Branches', value: (plan: PlanWithUsage) => `${formatLimit(plan.maxWarehouses)} / ${formatLimit(plan.maxBranches)}` },
                { label: 'Staff users', value: (plan: PlanWithUsage) => formatLimit(plan.maxStaffUsers) },
                { label: 'Product SKUs', value: (plan: PlanWithUsage) => formatLimit(plan.maxProducts) },
                { label: 'Storage', value: (plan: PlanWithUsage) => formatStorage(plan.storageGb) },
              ].map((row) => (
                <tr key={row.label} className="border-b border-outline-variant">
                  <th scope="row" className="px-4 py-3 text-label-lg text-on-surface">
                    {row.label}
                  </th>
                  {plans.map((plan) => (
                    <td key={plan.id} className="px-4 py-3">
                      {row.value(plan)}
                    </td>
                  ))}
                </tr>
              ))}
              {PLAN_FEATURES.map((feature) => (
                <tr key={feature.key} className="border-b border-outline-variant last:border-b-0">
                  <th scope="row" className="px-4 py-3 text-label-lg text-on-surface">
                    {feature.label}
                  </th>
                  {plans.map((plan) => (
                    <td key={plan.id} className="px-4 py-3">
                      {plan.features.includes(feature.key) ? (
                        <Check className="size-4 text-success" aria-label="Included" />
                      ) : (
                        <Minus className="size-4 text-on-surface-variant" aria-label="Not included" />
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <PlanFormModal open={form.open} plan={form.plan} onClose={() => setForm({ open: false, plan: null })} onSaved={reload} />

      <ConfirmDialog
        open={planToToggle !== null}
        title={planToToggle?.isActive ? `Deactivate ${planToToggle.name}?` : `Activate ${planToToggle?.name}?`}
        message={
          planToToggle?.isActive
            ? `New companies won't be able to choose this plan. The ${planToToggle.companyCount} companies already on it keep it until they change plan.`
            : 'The plan will be available again for new and existing companies.'
        }
        confirmLabel={planToToggle?.isActive ? 'Deactivate plan' : 'Activate plan'}
        tone={planToToggle?.isActive ? 'danger' : 'primary'}
        isLoading={isToggling}
        onConfirm={handleToggle}
        onClose={() => setPlanToToggle(null)}
      />
    </>
  )
}
