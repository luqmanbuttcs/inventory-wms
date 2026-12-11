import { useCallback, useState } from 'react'
import { Link } from 'react-router'
import { Download, Repeat } from 'lucide-react'
import { SelectInput } from '@/components/form/SelectInput'
import { PageHeader } from '@/components/layout/PageHeader'
import { DataTable, type Column } from '@/components/table/DataTable'
import { Pagination } from '@/components/table/Pagination'
import { TableToolbar } from '@/components/table/TableToolbar'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState, ErrorState } from '@/components/ui/DataStates'
import { useAsync } from '@/hooks/useAsync'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { usePermissions } from '@/hooks/usePermissions'
import { useToast } from '@/hooks/useToast'
import { superAdminPaths } from '@/routes/paths'
import { getErrorMessage } from '@/services/api/apiError'
import { subscriptionService } from '@/services/platform/subscriptionService'
import type { BillingCycle, SubscriptionRow, SubscriptionStatus } from '@/types/billing'
import { cn } from '@/utils/cn'
import { downloadCsv } from '@/utils/csv'
import { formatCurrency, formatDate } from '@/utils/format'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { toOptions } from '@/utils/options'
import { BILLING_CYCLE_LABELS, SUBSCRIPTION_STATUS } from '../platformOptions'
import { SUPER_ADMIN_CRUMB } from '../superAdminNav'
import { SubscriptionDetailsDrawer } from './SubscriptionDetailsDrawer'

/** Set 02, screen 5: every company's subscription, renewal date and status. */

const PAGE_SIZE = 8

export function SubscriptionsPage() {
  const { can } = usePermissions()
  const toast = useToast()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<SubscriptionStatus | ''>('')
  const [billingCycle, setBillingCycle] = useState<BillingCycle | ''>('')
  const [page, setPage] = useState(1)
  const [openSubscriptionId, setOpenSubscriptionId] = useState<string | null>(null)
  const [isExporting, setIsExporting] = useState(false)

  const debouncedSearch = useDebouncedValue(search)
  const loadSubscriptions = useCallback(
    () => subscriptionService.list({ search: debouncedSearch, status, billingCycle, page, pageSize: PAGE_SIZE }),
    [debouncedSearch, status, billingCycle, page],
  )
  const { data, isLoading, error, reload } = useAsync(loadSubscriptions)
  const loadCounts = useCallback(() => subscriptionService.statusCounts(), [])
  const { data: counts } = useAsync(loadCounts)

  function changeStatus(next: SubscriptionStatus | '') {
    setStatus(next)
    setPage(1)
  }

  async function handleExport() {
    setIsExporting(true)
    try {
      const rows = await subscriptionService.exportAll({ search: debouncedSearch, status, billingCycle })
      downloadCsv(
        'subscriptions.csv',
        ['Subscription ID', 'Company', 'Company ID', 'Plan', 'Billing cycle', 'Amount (PKR)', 'Start date', 'Renewal date', 'Status'],
        rows.map((row) => [
          row.id,
          row.companyName,
          row.companyCode,
          row.planName,
          BILLING_CYCLE_LABELS[row.billingCycle],
          row.amount,
          formatDate(row.startDate),
          formatDate(row.renewalDate),
          SUBSCRIPTION_STATUS[row.status].label,
        ]),
      )
      toast.success(`${rows.length} subscriptions exported.`)
    } catch (exportError) {
      toast.error(getErrorMessage(exportError))
    } finally {
      setIsExporting(false)
    }
  }

  const columns: Column<SubscriptionRow>[] = [
    {
      header: 'Company',
      cell: (row) => (
        <Link
          to={superAdminPaths.companyDetails(row.companyId)}
          onClick={(event) => event.stopPropagation()}
          className="flex flex-col hover:underline"
        >
          <span className="text-label-lg">{row.companyName}</span>
          <span className="font-mono text-mono-sm text-on-surface-variant">{row.companyCode}</span>
        </Link>
      ),
    },
    { header: 'Plan', cell: (row) => row.planName },
    { header: 'Billing Cycle', cell: (row) => BILLING_CYCLE_LABELS[row.billingCycle] },
    { header: 'Amount', cell: (row) => formatCurrency(row.amount), className: 'text-right whitespace-nowrap' },
    { header: 'Start Date', cell: (row) => <span className="whitespace-nowrap">{formatDate(row.startDate)}</span> },
    { header: 'Renewal Date', cell: (row) => <span className="whitespace-nowrap">{formatDate(row.renewalDate)}</span> },
    { header: 'Status', cell: (row) => <StatusBadge status={row.status} styles={SUBSCRIPTION_STATUS} /> },
    {
      header: 'Details',
      hideHeader: true,
      cell: (row) => (
        <Button
          size="sm"
          variant="ghost"
          onClick={(event) => {
            event.stopPropagation()
            setOpenSubscriptionId(row.id)
          }}
        >
          Details
        </Button>
      ),
      className: 'text-right',
    },
  ]

  return (
    <>
      <PageHeader
        breadcrumbs={[SUPER_ADMIN_CRUMB, { label: 'Subscriptions' }]}
        title="Subscription Management"
        description="Every company's plan, billing cycle, renewal date and payment status."
        actions={
          can('subscriptions', 'export') && (
            <Button variant="secondary" isLoading={isExporting} leftIcon={<Download className="size-4" aria-hidden="true" />} onClick={handleExport}>
              Export CSV
            </Button>
          )
        }
      />

      {/* Status counts double as quick filters. */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {(Object.keys(SUBSCRIPTION_STATUS) as SubscriptionStatus[]).map((key) => {
          const isSelected = status === key
          return (
            <button
              key={key}
              type="button"
              aria-pressed={isSelected}
              onClick={() => changeStatus(isSelected ? '' : key)}
              className={cn(
                'flex flex-col gap-1 rounded-lg border bg-surface p-4 text-left shadow-card transition-colors hover:border-primary',
                isSelected ? 'border-primary ring-2 ring-primary/20' : 'border-outline-variant',
              )}
            >
              <span className="text-label-md text-on-surface-variant">{SUBSCRIPTION_STATUS[key].label}</span>
              <span className="font-display text-headline-sm text-on-surface">{counts?.[key] ?? '–'}</span>
            </button>
          )
        })}
      </div>

      <Card padding="none">
        <TableToolbar
          search={search}
          onSearchChange={(value) => {
            setSearch(value)
            setPage(1)
          }}
          searchPlaceholder="Search company, plan or subscription ID…"
        >
          <SelectInput
            aria-label="Filter by status"
            placeholder="All statuses"
            options={toOptions(SUBSCRIPTION_STATUS)}
            value={status}
            onChange={(event) => changeStatus(event.target.value as SubscriptionStatus | '')}
          />
          <SelectInput
            aria-label="Filter by billing cycle"
            placeholder="All billing cycles"
            options={toOptions(BILLING_CYCLE_LABELS)}
            value={billingCycle}
            onChange={(event) => {
              setBillingCycle(event.target.value as BillingCycle | '')
              setPage(1)
            }}
          />
        </TableToolbar>

        {error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : (
          <>
            <DataTable
              caption="Company subscriptions"
              columns={columns}
              rows={data?.items ?? []}
              getRowId={(row) => row.id}
              isLoading={isLoading}
              onRowClick={(row) => setOpenSubscriptionId(row.id)}
              selectedRowId={openSubscriptionId ?? undefined}
              emptyState={<EmptyState icon={Repeat} title="No subscriptions found" message="Try a different search or clear the filters." />}
            />
            {data && data.total > 0 && (
              <Pagination page={page} pageSize={PAGE_SIZE} total={data.total} onPageChange={setPage} itemLabel="subscriptions" />
            )}
          </>
        )}
      </Card>

      <SubscriptionDetailsDrawer subscriptionId={openSubscriptionId} onClose={() => setOpenSubscriptionId(null)} />
    </>
  )
}
