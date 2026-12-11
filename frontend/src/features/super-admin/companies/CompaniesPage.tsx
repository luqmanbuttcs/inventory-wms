import { useCallback, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Building2, Plus } from 'lucide-react'
import { SelectInput } from '@/components/form/SelectInput'
import { PageHeader } from '@/components/layout/PageHeader'
import { DataTable, type Column } from '@/components/table/DataTable'
import { Pagination } from '@/components/table/Pagination'
import { TableToolbar } from '@/components/table/TableToolbar'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState, ErrorState } from '@/components/ui/DataStates'
import { useAsync } from '@/hooks/useAsync'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { usePermissions } from '@/hooks/usePermissions'
import { PATHS, superAdminPaths } from '@/routes/paths'
import { companyService } from '@/services/platform/companyService'
import { planService } from '@/services/platform/planService'
import type { CompanyRow, CompanyStatus } from '@/types/company'
import { formatDate } from '@/utils/format'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { toOptions } from '@/utils/options'
import { COMPANY_STATUS } from '../platformOptions'
import { SUPER_ADMIN_CRUMB } from '../superAdminNav'
import { getStatusAction } from './companyStatusAction'
import { CompanyStatusDialog } from './CompanyStatusDialog'

/** Set 02, screen 2: all tenant companies, with search, filters and status actions. */

const PAGE_SIZE = 8

export function CompaniesPage() {
  const navigate = useNavigate()
  const { can } = usePermissions()

  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<CompanyStatus | ''>('')
  const [planId, setPlanId] = useState('')
  const [page, setPage] = useState(1)
  const [companyForStatus, setCompanyForStatus] = useState<CompanyRow | null>(null)

  const debouncedSearch = useDebouncedValue(search)
  const loadCompanies = useCallback(
    () => companyService.list({ search: debouncedSearch, status, planId, page, pageSize: PAGE_SIZE }),
    [debouncedSearch, status, planId, page],
  )
  const { data, isLoading, error, reload } = useAsync(loadCompanies)

  const loadPlans = useCallback(() => planService.list(), [])
  const { data: plans = [] } = useAsync(loadPlans)

  // Any filter change goes back to page 1.
  function updateFilter(update: () => void) {
    update()
    setPage(1)
  }

  const columns: Column<CompanyRow>[] = [
    {
      header: 'Company',
      cell: (company) => (
        <Link to={superAdminPaths.companyDetails(company.id)} className="flex flex-col hover:underline">
          <span className="text-label-lg text-on-surface">{company.name}</span>
          <span className="text-body-sm text-on-surface-variant">{company.slug}.stockpulse.pk</span>
        </Link>
      ),
    },
    { header: 'Company ID', cell: (company) => <span className="font-mono text-mono-sm">{company.code}</span> },
    { header: 'City', cell: (company) => company.city },
    { header: 'Branches', cell: (company) => company.branchCount, className: 'text-right' },
    { header: 'Plan', cell: (company) => company.planName },
    { header: 'Status', cell: (company) => <StatusBadge status={company.status} styles={COMPANY_STATUS} /> },
    { header: 'Registered', cell: (company) => <span className="whitespace-nowrap">{formatDate(company.registeredAt)}</span> },
    {
      header: 'Actions',
      hideHeader: true,
      cell: (company) => {
        const statusAction = getStatusAction(company.status)
        return (
          <div className="flex justify-end gap-1">
            <Button size="sm" variant="ghost" onClick={() => navigate(superAdminPaths.companyDetails(company.id))}>
              View
            </Button>
            {can('companies', 'update') && (
              <Button size="sm" variant="ghost" onClick={() => navigate(superAdminPaths.companyEdit(company.id))}>
                Edit
              </Button>
            )}
            {can('companies', statusAction.permission) && (
              <Button
                size="sm"
                variant="ghost"
                className={statusAction.tone === 'danger' ? 'text-error hover:bg-error-container' : undefined}
                onClick={() => setCompanyForStatus(company)}
              >
                {statusAction.label}
              </Button>
            )}
          </div>
        )
      },
    },
  ]

  return (
    <>
      <PageHeader
        breadcrumbs={[SUPER_ADMIN_CRUMB, { label: 'Companies' }]}
        title="Companies Management"
        description={
          data
            ? `Manage all ${data.total} matching companies, their plans and account status.`
            : 'Manage registered companies, their plans and account status.'
        }
        actions={
          can('companies', 'create') && (
            <ButtonLink to={PATHS.superAdminCompanyNew} leftIcon={<Plus className="size-4" aria-hidden="true" />}>
              Add Company
            </ButtonLink>
          )
        }
      />

      <Card padding="none">
        <TableToolbar
          search={search}
          onSearchChange={(value) => updateFilter(() => setSearch(value))}
          searchPlaceholder="Search by name, ID or city…"
        >
          <SelectInput
            aria-label="Filter by status"
            placeholder="All statuses"
            options={toOptions(COMPANY_STATUS)}
            value={status}
            onChange={(event) => updateFilter(() => setStatus(event.target.value as CompanyStatus | ''))}
          />
          <SelectInput
            aria-label="Filter by plan"
            placeholder="All plans"
            options={plans.map((plan) => ({ value: plan.id, label: plan.name }))}
            value={planId}
            onChange={(event) => updateFilter(() => setPlanId(event.target.value))}
          />
        </TableToolbar>

        {error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : (
          <>
            <DataTable
              caption="Registered companies"
              columns={columns}
              rows={data?.items ?? []}
              getRowId={(company) => company.id}
              isLoading={isLoading}
              emptyState={
                <EmptyState
                  icon={Building2}
                  title="No companies found"
                  message="Try a different search or clear the filters."
                />
              }
            />
            {data && data.total > 0 && (
              <Pagination page={page} pageSize={PAGE_SIZE} total={data.total} onPageChange={setPage} itemLabel="companies" />
            )}
          </>
        )}
      </Card>

      <CompanyStatusDialog company={companyForStatus} onClose={() => setCompanyForStatus(null)} onChanged={reload} />
    </>
  )
}
