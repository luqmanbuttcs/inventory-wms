import { useCallback, useState } from 'react'
import { Link } from 'react-router'
import { Boxes, Building2, Download, Plus, Repeat, TrendingUp, Warehouse, Wallet } from 'lucide-react'
import { SelectInput } from '@/components/form/SelectInput'
import { PageHeader } from '@/components/layout/PageHeader'
import { DataTable, type Column } from '@/components/table/DataTable'
import { ActivityFeed } from '@/components/ui/ActivityFeed'
import { Button, ButtonLink } from '@/components/ui/Button'
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/DataStates'
import { SectionCard } from '@/components/ui/SectionCard'
import { StatCard } from '@/components/ui/StatCard'
import { useAsync } from '@/hooks/useAsync'
import { usePermissions } from '@/hooks/usePermissions'
import { businessTypeLabel } from '@/features/registration/registrationOptions'
import { PATHS, superAdminPaths } from '@/routes/paths'
import { dashboardService } from '@/services/platform/dashboardService'
import type { CompanyRow } from '@/types/company'
import type { PlatformDashboardSummary } from '@/types/platform'
import { downloadCsv } from '@/utils/csv'
import { formatCompact, formatCurrency, formatDate, formatNumber } from '@/utils/format'
import { PLATFORM_ACTIVITY_ICONS } from '../components/activityIcons'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { COMPANY_STATUS } from '../platformOptions'
import { SUPER_ADMIN_CRUMB } from '../superAdminNav'
import { RevenueChart } from './RevenueChart'

/** Set 02, screen 1: platform-wide overview. */

const PERIOD_OPTIONS = [
  { value: '6', label: 'Last 6 months' },
  { value: '12', label: 'Last 12 months' },
]

const registrationColumns: Column<CompanyRow>[] = [
  {
    header: 'Company',
    cell: (company) => (
      <Link to={superAdminPaths.companyDetails(company.id)} className="flex flex-col hover:underline">
        <span className="text-label-lg text-on-surface">{company.name}</span>
        <span className="font-mono text-mono-sm text-on-surface-variant">{company.applicationReference || company.code}</span>
      </Link>
    ),
  },
  { header: 'Type', cell: (company) => businessTypeLabel(company.businessType) },
  { header: 'Warehouses', cell: (company) => company.warehouses.length, className: 'text-right' },
  { header: 'Plan', cell: (company) => company.planName },
  { header: 'Status', cell: (company) => <StatusBadge status={company.status} styles={COMPANY_STATUS} /> },
  { header: 'Registered', cell: (company) => formatDate(company.registeredAt) },
]

function exportSummary(summary: PlatformDashboardSummary) {
  downloadCsv(
    'platform-overview.csv',
    ['Metric', 'Value'],
    [
      ['Total companies', summary.totalCompanies],
      ['Active companies', summary.activeCompanies],
      ['Pending verification', summary.pendingCompanies],
      ['Suspended', summary.suspendedCompanies],
      ['Total warehouses', summary.totalWarehouses],
      ['Products managed', summary.totalProducts],
      ['Active subscriptions', summary.activeSubscriptions],
      ['Trial subscriptions', summary.trialSubscriptions],
      ...summary.revenueByMonth.map((item): [string, number] => [`Net revenue ${item.label} (PKR)`, item.revenue]),
    ],
  )
}

export function SuperAdminDashboardPage() {
  const { can } = usePermissions()
  const [months, setMonths] = useState(6)

  const loadSummary = useCallback(() => dashboardService.getSummary(months), [months])
  const { data: summary, isLoading, error, reload } = useAsync(loadSummary)

  const header = (
    <PageHeader
      breadcrumbs={[SUPER_ADMIN_CRUMB, { label: 'Platform Dashboard' }]}
      title="Platform Overview"
      description="Companies, subscriptions, revenue and warehouse capacity across the whole platform."
      actions={
        <>
          <Button
            variant="secondary"
            leftIcon={<Download className="size-4" aria-hidden="true" />}
            disabled={!summary}
            onClick={() => summary && exportSummary(summary)}
          >
            Export Report
          </Button>
          {can('companies', 'create') && (
            <ButtonLink to={PATHS.superAdminCompanyNew} leftIcon={<Plus className="size-4" aria-hidden="true" />}>
              Add Company
            </ButtonLink>
          )}
        </>
      }
    />
  )

  if (error && !summary) return <>{header}<ErrorState message={error} onRetry={reload} /></>
  if (!summary) return <>{header}<LoadingState label="Loading platform overview…" /></>

  const inactive = summary.pendingCompanies + summary.suspendedCompanies
  const activeRate = summary.totalCompanies ? Math.round((summary.activeCompanies / summary.totalCompanies) * 100) : 0
  const maxPlanCount = Math.max(1, ...summary.companiesByPlan.map((plan) => plan.count))

  return (
    <>
      {header}

      <section aria-label="Key figures" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        <StatCard label="Total Companies" icon={Building2} value={formatNumber(summary.totalCompanies)} hint={`+${summary.newCompaniesLast30Days} in the last 30 days`} />
        <StatCard
          label="Active / Inactive"
          icon={TrendingUp}
          value={`${summary.activeCompanies} / ${inactive}`}
          hint={`${activeRate}% active · ${summary.pendingCompanies} pending`}
        />
        <StatCard
          label="Total Warehouses"
          icon={Warehouse}
          value={formatNumber(summary.totalWarehouses)}
          hint={`Avg ${(summary.totalWarehouses / Math.max(summary.totalCompanies, 1)).toFixed(1)} per company`}
        />
        <StatCard label="Products Managed" icon={Boxes} value={formatCompact(summary.totalProducts)} hint="SKUs across all companies" />
        <StatCard
          label="Revenue (Month to Date)"
          icon={Wallet}
          value={formatCurrency(summary.revenueThisMonth)}
          hint={`Last month: ${formatCurrency(summary.revenueLastMonth)}`}
        />
        <StatCard label="Active Subscriptions" icon={Repeat} value={formatNumber(summary.activeSubscriptions)} hint={`${summary.trialSubscriptions} in trial`} />
      </section>

      <div className="grid gap-6 xl:grid-cols-3">
        <SectionCard
          className="xl:col-span-2"
          title="Monthly Revenue"
          description="Net subscription revenue (before 16% sales tax) from invoices paid each month."
          action={
            <div className="w-44">
              <SelectInput
                aria-label="Revenue period"
                options={PERIOD_OPTIONS}
                value={String(months)}
                onChange={(event) => setMonths(Number(event.target.value))}
              />
            </div>
          }
        >
          <div className={isLoading ? 'opacity-60 transition-opacity' : undefined}>
            <RevenueChart data={summary.revenueByMonth} />
          </div>
        </SectionCard>

        <SectionCard title="Recent Platform Activity">
          <ActivityFeed events={summary.recentActivity} icons={PLATFORM_ACTIVITY_ICONS} />
        </SectionCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <SectionCard title="Companies by Plan" description="How many companies are on each plan today.">
          <ul className="flex flex-col gap-4">
            {summary.companiesByPlan.map((plan) => (
              <li key={plan.planId} className="flex flex-col gap-1">
                <div className="flex justify-between text-label-lg">
                  <span className="text-on-surface">{plan.planName}</span>
                  <span className="text-on-surface-variant">{plan.count}</span>
                </div>
                <div className="h-2 rounded-full bg-surface-low" aria-hidden="true">
                  <div className="h-2 rounded-full bg-primary" style={{ width: `${(plan.count / maxPlanCount) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </SectionCard>

        <SectionCard
          className="xl:col-span-2"
          flush
          title="New Company Registrations"
          description="Latest companies to join, including applications waiting for verification."
          action={
            can('companies', 'view') && (
              <Link to={PATHS.superAdminCompanies} className="text-label-lg text-primary hover:underline">
                View all companies
              </Link>
            )
          }
        >
          <DataTable
            caption="Latest company registrations"
            columns={registrationColumns}
            rows={summary.latestRegistrations}
            getRowId={(company) => company.id}
            emptyState={<EmptyState title="No registrations yet" />}
          />
        </SectionCard>
      </div>
    </>
  )
}
