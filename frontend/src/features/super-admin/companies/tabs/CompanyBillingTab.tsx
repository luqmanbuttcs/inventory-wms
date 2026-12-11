import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router'
import { FileText } from 'lucide-react'
import { DataTable, type Column } from '@/components/table/DataTable'
import { Pagination } from '@/components/table/Pagination'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState, ErrorState } from '@/components/ui/DataStates'
import { useAsync } from '@/hooks/useAsync'
import { usePermissions } from '@/hooks/usePermissions'
import { superAdminPaths } from '@/routes/paths'
import { invoiceService } from '@/services/platform/invoiceService'
import type { Invoice } from '@/types/billing'
import { formatCurrency, formatDate } from '@/utils/format'
import { StatusBadge } from '../../components/StatusBadge'
import { INVOICE_STATUS } from '../../platformOptions'

/** Invoices of ONE company. Needs the billing:view permission. */

const PAGE_SIZE = 8

export function CompanyBillingTab({ companyId }: { companyId: string }) {
  const { can } = usePermissions()
  const navigate = useNavigate()
  const [page, setPage] = useState(1)
  const canViewBilling = can('billing', 'view')

  const loadInvoices = useCallback(
    () =>
      canViewBilling
        ? invoiceService.list({ companyId, page, pageSize: PAGE_SIZE })
        : Promise.resolve({ items: [], total: 0, page: 1, pageSize: PAGE_SIZE }),
    [canViewBilling, companyId, page],
  )
  const { data, isLoading, error, reload } = useAsync(loadInvoices)

  if (!canViewBilling) {
    return (
      <Card>
        <p className="text-body-md text-on-surface-variant">Your role doesn't include access to billing records.</p>
      </Card>
    )
  }

  const columns: Column<Invoice>[] = [
    { header: 'Invoice', cell: (invoice) => <span className="font-mono text-mono-sm">{invoice.number}</span> },
    { header: 'Period', cell: (invoice) => `${formatDate(invoice.periodStart)} – ${formatDate(invoice.periodEnd)}` },
    { header: 'Total', cell: (invoice) => formatCurrency(invoice.total), className: 'text-right' },
    { header: 'Due', cell: (invoice) => formatDate(invoice.dueDate) },
    { header: 'Status', cell: (invoice) => <StatusBadge status={invoice.status} styles={INVOICE_STATUS} /> },
    {
      header: 'Actions',
      hideHeader: true,
      cell: (invoice) => (
        <Button size="sm" variant="ghost" onClick={() => navigate(superAdminPaths.invoicePrint(invoice.id))}>
          View / Print
        </Button>
      ),
      className: 'text-right',
    },
  ]

  return (
    <Card padding="none">
      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : (
        <>
          <DataTable
            caption="Company invoices"
            columns={columns}
            rows={data?.items ?? []}
            getRowId={(invoice) => invoice.id}
            isLoading={isLoading}
            emptyState={<EmptyState icon={FileText} title="No invoices yet" message="Invoices appear after the trial ends or on paid plans." />}
          />
          {data && data.total > 0 && (
            <Pagination page={page} pageSize={PAGE_SIZE} total={data.total} onPageChange={setPage} itemLabel="invoices" />
          )}
        </>
      )}
    </Card>
  )
}
