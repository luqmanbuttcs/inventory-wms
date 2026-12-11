import { Check } from 'lucide-react'
import { SectionCard } from '@/components/ui/SectionCard'
import type { Subscription, SubscriptionPlan } from '@/types/billing'
import type { Company } from '@/types/company'
import { formatCurrency, formatDate, formatLimit, formatNumber } from '@/utils/format'
import { DetailList } from '../../components/DetailList'
import { StatusBadge } from '../../components/StatusBadge'
import { BILLING_CYCLE_LABELS, PLAN_FEATURES, SUBSCRIPTION_STATUS } from '../../platformOptions'

/** The company's plan, billing dates and how much of each plan limit it uses. */
interface CompanySubscriptionTabProps {
  company: Company
  plan: SubscriptionPlan | null
  subscription: Subscription | null
}

function UsageBar({ label, used, limit }: { label: string; used: number; limit: number | null }) {
  const percent = limit === null ? 0 : Math.min(100, Math.round((used / Math.max(limit, 1)) * 100))
  const isNearLimit = limit !== null && percent >= 90
  return (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between text-label-md">
        <span className="text-on-surface">{label}</span>
        <span className="text-on-surface-variant">
          {formatNumber(used)} / {formatLimit(limit)}
          {isNearLimit && <span className="ml-1 text-error">(near limit)</span>}
        </span>
      </div>
      <div className="h-2 rounded-full bg-surface-low" aria-hidden="true">
        {limit !== null && (
          <div className={`h-2 rounded-full ${isNearLimit ? 'bg-error' : 'bg-primary'}`} style={{ width: `${percent}%` }} />
        )}
      </div>
    </div>
  )
}

export function CompanySubscriptionTab({ company, plan, subscription }: CompanySubscriptionTabProps) {
  if (!plan || !subscription) {
    return (
      <SectionCard title="Subscription">
        <p className="text-body-md text-on-surface-variant">This company has no subscription yet.</p>
      </SectionCard>
    )
  }

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <SectionCard title={`${plan.name} Plan`} description={plan.description} action={<StatusBadge status={subscription.status} styles={SUBSCRIPTION_STATUS} />}>
        <DetailList
          items={[
            { label: 'Billing cycle', value: BILLING_CYCLE_LABELS[subscription.billingCycle] },
            { label: 'Amount per cycle', value: `${formatCurrency(subscription.amount)} + 16% sales tax` },
            { label: 'Start date', value: formatDate(subscription.startDate) },
            { label: subscription.status === 'trial' ? 'Trial ends' : 'Next renewal', value: formatDate(subscription.renewalDate) },
            { label: 'Auto-renew', value: subscription.autoRenew ? 'On' : 'Off' },
            { label: 'Subscription ID', value: <span className="font-mono">{subscription.id}</span> },
          ]}
        />
      </SectionCard>

      <SectionCard title="Plan Usage" description="Current usage against the plan's limits.">
        <div className="flex flex-col gap-4">
          <UsageBar label="Warehouses" used={company.warehouses.length} limit={plan.maxWarehouses} />
          <UsageBar label="Branches" used={company.branchCount} limit={plan.maxBranches} />
          <UsageBar label="Staff users" used={company.staffCount} limit={plan.maxStaffUsers} />
          <UsageBar label="Products (SKUs)" used={company.productCount} limit={plan.maxProducts} />
        </div>
      </SectionCard>

      <SectionCard title="Included Features" className="xl:col-span-2">
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {PLAN_FEATURES.filter((feature) => plan.features.includes(feature.key)).map((feature) => (
            <li key={feature.key} className="flex items-center gap-2 text-body-md text-on-surface">
              <Check className="size-4 text-success" aria-hidden="true" />
              {feature.label}
            </li>
          ))}
        </ul>
      </SectionCard>
    </div>
  )
}
