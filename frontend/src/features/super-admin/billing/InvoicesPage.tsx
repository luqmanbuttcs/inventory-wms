import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router'
import { FileText } from 'lucide-react'
import { SelectInput } from '@/components/form/SelectInput'
import { PageHeader } from '@/components/layout/PageHeader'
import { DataTable, type Column } from '@/components/table/DataTable'
import { Pagination } from '@/components/table/Pagination'
import { TableToolbar } from '@/components/table/TableToolbar'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState, ErrorState } from '@/components/ui/DataStates'
import { StatCard } from '@/components/ui/StatCard'
import { useAsync } from '@/hooks/useAsync'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { superAdminPaths } from '@/routes/paths'
import { invoiceService } from '@/services/platform/invoiceService'
import type { Invoice, InvoiceStatus } from '@/types/billing'
import { formatCurrency, formatDate } from '@/utils/format'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { toOptions } from '@/utils/options'
import { INVOICE_STATUS } from '../platformOptions'
import { SUPER_ADMIN_CRUMB } from '../superAdminNav'
import { InvoiceDetailsModal } from './InvoiceDetailsModal'

/** Set 02, screen 7: all platform invoices, with preview and print. */

const PAGE_SIZE = 10

export function InvoicesPage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<InvoiceStatus | ''>('')
  const [page, setPage] = useState(1)
  const [openInvoice, setOpenInvoice] = useState<Invoice | null>(null)

  const debouncedSearch = useDebouncedValue(search)
  const loadInvoices = useCallback(
    () => invoiceService.list({ search: debouncedSearch, status, page, pageSize: PAGE_SIZE }),
    [debouncedSearch, status, page],
  )
  const { data, isLoading, error, reload } = useAsync(loadInvoices)
  const loadSummary = useCallback(() => invoiceService.summary(), [])
  const { data: summary, reload: reloadSummary } = useAsync(loadSummary)

  const columns: Column<Invoice>[] = [
    { header: 'Invoice Number', cell: (invoice) => <span className="font-mono text-mono-sm">{invoice.number}</span> },
    { header: 'Company', cell: (invoice) => invoice.companyName },
    { header: 'Amount', cell: (invoice) => formatCurrency(invoice.total), className: 'text-right whitespace-nowrap' },
    { header: 'Issue Date', cell: (invoice) => <span className="whitespace-nowrap">{formatDate(invoice.issueDate)}</span> },
    { header: 'Due Date', cell: (invoice) => <span className="whitespace-nowrap">{formatDate(invoice.dueDate)}</span> },
    { header: 'Status', cell: (invoice) => <StatusBadge status={invoice.status} styles={INVOICE_STATUS} /> },
    {
      header: 'Actions',
      hideHeader: true,
      className: 'text-right',
      cell: (invoice) => (
        <div className="flex justify-end gap-1">
          <Button size="sm" variant="ghost" onClick={() => setOpenInvoice(invoice)}>
            Preview
          </Button>
          <Button size="sm" variant="ghost" onClick={() => navigate(superAdminPaths.invoicePrint(invoice.id))}>
            Print / PDF
          </Button>
        </div>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        breadcrumbs={[SUPER_ADMIN_CRUMB, { label: 'Billing & Invoices' }]}
        title="Billing & Invoices"
        description="Subscription invoices for every company, with due dates and collection status. Amounts include 16% sales tax."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Collected This Month" value={summary ? formatCurrency(summary.collectedThisMonth) : '–'} />
        <StatCard label="Pending" value={summary ? formatCurrency(summary.pending) : '–'} hint="Not yet due" />
        <StatCard label="Overdue" value={summary ? formatCurrency(summary.overdue) : '–'} hint="Past the due date" />
        <StatCard label="Refunded" value={summary ? formatCurrency(summary.refunded) : '–'} />
      </div>

      <Card padding="none">
        <TableToolbar
          search={search}
          onSearchChange={(value) => {
            setSearch(value)
            setPage(1)
          }}
          searchPlaceholder="Search invoice number or company…"
        >
          <SelectInput
            aria-label="Filter by status"
            placeholder="All statuses"
            options={toOptions(INVOICE_STATUS)}
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as InvoiceStatus | '')
              setPage(1)
            }}
          />
        </TableToolbar>

        {error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : (
          <>
            <DataTable
              caption="Platform invoices"
              columns={columns}
              rows={data?.items ?? []}
              getRowId={(invoice) => invoice.id}
              isLoading={isLoading}
              emptyState={<EmptyState icon={FileText} title="No invoices found" message="Try a different search or clear the filter." />}
            />
            {data && data.total > 0 && (
              <Pagination page={page} pageSize={PAGE_SIZE} total={data.total} onPageChange={setPage} itemLabel="invoices" />
            )}
          </>
        )}
      </Card>

      <InvoiceDetailsModal
        invoice={openInvoice}
        onClose={() => setOpenInvoice(null)}
        onChanged={() => {
          reload()
          reloadSummary()
        }}
      />
    </>
  )
}
