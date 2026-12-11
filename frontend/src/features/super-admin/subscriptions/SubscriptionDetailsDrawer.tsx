import { useCallback } from 'react'
import { Link } from 'react-router'
import { ButtonLink } from '@/components/ui/Button'
import { ErrorState, LoadingState } from '@/components/ui/DataStates'
import { Drawer } from '@/components/ui/Modal'
import { useAsync } from '@/hooks/useAsync'
import { usePermissions } from '@/hooks/usePermissions'
import { superAdminPaths } from '@/routes/paths'
import { subscriptionService } from '@/services/platform/subscriptionService'
import { formatCurrency, formatDate } from '@/utils/format'
import { DetailList } from '@/components/ui/DetailList'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { BILLING_CYCLE_LABELS, INVOICE_STATUS, SUBSCRIPTION_STATUS } from '../platformOptions'

/** Side panel with one subscription's details and its invoices. */
export function SubscriptionDetailsDrawer({ subscriptionId, onClose }: { subscriptionId: string | null; onClose: () => void }) {
  const { can } = usePermissions()
  const loadDetails = useCallback(
    () => (subscriptionId ? subscriptionService.get(subscriptionId) : Promise.resolve(null)),
    [subscriptionId],
  )
  const { data, error, isLoading } = useAsync(loadDetails)

  return (
    <Drawer
      open={subscriptionId !== null}
      onClose={onClose}
      title="Subscription Details"
      description={subscriptionId ? <span className="font-mono">{subscriptionId}</span> : undefined}
      footer={
        data && (
          <ButtonLink to={superAdminPaths.companyDetails(data.subscription.companyId)} variant="secondary">
            Open company
          </ButtonLink>
        )
      }
    >
      {error && <ErrorState message={error} />}
      {isLoading && !data && <LoadingState />}
      {data && (
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between gap-3">
            <p className="text-title-md text-on-surface">{data.subscription.companyName}</p>
            <StatusBadge status={data.subscription.status} styles={SUBSCRIPTION_STATUS} />
          </div>
          <DetailList
            items={[
              { label: 'Plan', value: data.subscription.planName },
              { label: 'Billing cycle', value: BILLING_CYCLE_LABELS[data.subscription.billingCycle] },
              { label: 'Amount per cycle', value: formatCurrency(data.subscription.amount) },
              { label: 'Auto-renew', value: data.subscription.autoRenew ? 'On' : 'Off' },
              { label: 'Start date', value: formatDate(data.subscription.startDate) },
              {
                label: data.subscription.status === 'trial' ? 'Trial ends' : 'Renewal date',
                value: formatDate(data.subscription.renewalDate),
              },
            ]}
          />

          {can('billing', 'view') && (
            <div className="flex flex-col gap-2">
              <h3 className="text-title-md text-on-surface">Invoices</h3>
              {data.invoices.length === 0 ? (
                <p className="text-body-sm text-on-surface-variant">No invoices for this subscription yet.</p>
              ) : (
                <ul className="flex flex-col divide-y divide-outline-variant rounded-md border border-outline-variant">
                  {data.invoices.map((invoice) => (
                    <li key={invoice.id} className="flex items-center justify-between gap-3 px-3 py-2">
                      <Link to={superAdminPaths.invoicePrint(invoice.id)} className="flex flex-col hover:underline">
                        <span className="font-mono text-mono-sm text-on-surface">{invoice.number}</span>
                        <span className="text-body-sm text-on-surface-variant">{formatDate(invoice.issueDate)}</span>
                      </Link>
                      <span className="text-label-lg">{formatCurrency(invoice.total)}</span>
                      <StatusBadge status={invoice.status} styles={INVOICE_STATUS} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      )}
    </Drawer>
  )
}
