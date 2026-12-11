import { useCallback, useState } from 'react'
import { useParams, useSearchParams } from 'react-router'
import { Boxes, Pencil, Users, Wallet, Warehouse } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { ActivityFeed } from '@/components/ui/ActivityFeed'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ErrorState, LoadingState } from '@/components/ui/DataStates'
import { SectionCard } from '@/components/ui/SectionCard'
import { StatCard } from '@/components/ui/StatCard'
import { Tabs } from '@/components/ui/Tabs'
import { businessTypeLabel } from '@/features/registration/registrationOptions'
import { useAsync } from '@/hooks/useAsync'
import { usePermissions } from '@/hooks/usePermissions'
import { PATHS, superAdminPaths } from '@/routes/paths'
import { companyService } from '@/services/platform/companyService'
import { formatCurrency, formatDate, formatLimit, formatNumber, initialsOf } from '@/utils/format'
import { PLATFORM_ACTIVITY_ICONS } from '../components/activityIcons'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { BILLING_CYCLE_LABELS, COMPANY_STATUS } from '../platformOptions'
import { SUPER_ADMIN_CRUMB } from '../superAdminNav'
import { CompanyBillingTab } from './tabs/CompanyBillingTab'
import { CompanySubscriptionTab } from './tabs/CompanySubscriptionTab'
import { CompanyUsersTab } from './tabs/CompanyUsersTab'
import { getStatusAction } from './companyStatusAction'
import { CompanyStatusDialog } from './CompanyStatusDialog'
import { DetailList } from '@/components/ui/DetailList'

/**
 * Set 02, screen 3: one company's profile, subscription, counts and status.
 * The open tab is kept in the URL (?tab=billing) so refresh and Back keep it.
 */

const TAB_IDS = ['overview', 'users', 'subscription', 'billing', 'activity'] as const
type TabId = (typeof TAB_IDS)[number]

export function CompanyDetailsPage() {
  const { companyId = '' } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const { can } = usePermissions()
  const [isStatusDialogOpen, setIsStatusDialogOpen] = useState(false)

  const requestedTab = searchParams.get('tab') as TabId | null
  const activeTab: TabId = requestedTab && TAB_IDS.includes(requestedTab) ? requestedTab : 'overview'

  const loadDetails = useCallback(() => companyService.get(companyId), [companyId])
  const { data: details, error, reload } = useAsync(loadDetails)

  const loadActivity = useCallback(() => companyService.listActivity(companyId), [companyId])
  const { data: activity = [], reload: reloadActivity } = useAsync(loadActivity)

  const breadcrumbs = [SUPER_ADMIN_CRUMB, { label: 'Companies', to: PATHS.superAdminCompanies }]

  if (error && !details) {
    return (
      <>
        <PageHeader breadcrumbs={[...breadcrumbs, { label: 'Not found' }]} title="Company not found" />
        <ErrorState message={error} />
        <ButtonLink to={PATHS.superAdminCompanies} variant="secondary" className="self-start">
          Back to companies
        </ButtonLink>
      </>
    )
  }
  if (!details) return <LoadingState label="Loading company…" />

  const { company, plan, subscription, activeUserCount } = details
  const statusAction = getStatusAction(company.status)

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'users', label: 'Users', count: company.staffCount },
    { id: 'subscription', label: 'Subscription' },
    { id: 'billing', label: 'Billing' },
    { id: 'activity', label: 'Activity' },
  ]

  return (
    <>
      <PageHeader
        breadcrumbs={[...breadcrumbs, { label: company.code }]}
        title={
          <span className="flex flex-wrap items-center gap-3">
            <span className="flex size-12 items-center justify-center rounded-lg bg-primary text-title-lg text-on-primary">
              {initialsOf(company.name)}
            </span>
            {company.name}
            <StatusBadge status={company.status} styles={COMPANY_STATUS} />
          </span>
        }
        description={
          <>
            <span className="font-mono">{company.code}</span> · {businessTypeLabel(company.businessType)} · {company.city},{' '}
            {company.country} · {company.slug}.stockpulse.pk
          </>
        }
        actions={
          <>
            {can('companies', 'update') && (
              <ButtonLink to={superAdminPaths.companyEdit(company.id)} variant="secondary" leftIcon={<Pencil className="size-4" aria-hidden="true" />}>
                Edit Company
              </ButtonLink>
            )}
            {can('companies', statusAction.permission) && (
              <Button variant={statusAction.tone === 'danger' ? 'danger' : 'primary'} onClick={() => setIsStatusDialogOpen(true)}>
                {statusAction.label === 'Suspend' ? 'Suspend Account' : `${statusAction.label} Company`}
              </Button>
            )}
          </>
        }
      />

      <Tabs
        idPrefix="company"
        label="Company sections"
        tabs={tabs}
        activeId={activeTab}
        onChange={(id) => setSearchParams(id === 'overview' ? {} : { tab: id }, { replace: true })}
      />

      <div role="tabpanel" id={`company-panel-${activeTab}`} aria-labelledby={`company-tab-${activeTab}`} className="flex flex-col gap-6">
        {activeTab === 'overview' && (
          <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                label="Warehouses"
                icon={Warehouse}
                value={company.warehouses.length}
                hint={`${company.branchCount} branches · limit ${formatLimit(plan?.maxWarehouses ?? null)}`}
              />
              <StatCard
                label="Staff Users"
                icon={Users}
                value={company.staffCount}
                hint={`${activeUserCount} active · limit ${formatLimit(plan?.maxStaffUsers ?? null)}`}
              />
              <StatCard
                label="Products (SKUs)"
                icon={Boxes}
                value={formatNumber(company.productCount)}
                hint={`Limit ${formatLimit(plan?.maxProducts ?? null)}`}
              />
              <StatCard
                label="Subscription"
                icon={Wallet}
                value={subscription ? formatCurrency(subscription.amount) : '—'}
                hint={plan && subscription ? `${plan.name} · ${BILLING_CYCLE_LABELS[subscription.billingCycle]}` : 'No subscription'}
              />
            </div>

            <div className="grid gap-6 xl:grid-cols-3">
              <SectionCard title="Company Profile & Contact" className="xl:col-span-2">
                <DetailList
                  items={[
                    { label: 'Primary account owner', value: `${company.owner.fullName} (${company.owner.title})` },
                    { label: 'Owner email', value: company.owner.email },
                    { label: 'Business email', value: company.email },
                    { label: 'Phone', value: company.phone },
                    { label: 'Headquarters', value: [company.address, company.city, company.province, company.country].filter(Boolean).join(', ') },
                    { label: 'NTN (tax number)', value: <span className="font-mono">{company.taxNumber || '—'}</span> },
                    { label: 'Website', value: company.website || '—' },
                    { label: 'Registered', value: formatDate(company.registeredAt) },
                    ...(company.applicationReference
                      ? [{ label: 'Application reference', value: <span className="font-mono">{company.applicationReference}</span> }]
                      : []),
                  ]}
                />
              </SectionCard>

              <SectionCard title="Recent Activity">
                <ActivityFeed events={activity.slice(0, 5)} icons={PLATFORM_ACTIVITY_ICONS} />
              </SectionCard>
            </div>

            <SectionCard title="Warehouses" description="Locations set up for this company.">
              {company.warehouses.length === 0 ? (
                <p className="text-body-sm text-on-surface-variant">No warehouses yet. They are added during onboarding.</p>
              ) : (
                <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                  {company.warehouses.map((warehouse) => (
                    <li key={warehouse.code}>
                      <Card padding="md" className="flex items-center justify-between gap-3 shadow-none">
                        <div className="flex flex-col">
                          <span className="text-label-lg text-on-surface">{warehouse.name}</span>
                          <span className="font-mono text-mono-sm text-on-surface-variant">
                            {warehouse.code} · {warehouse.type === 'primary' ? 'Primary' : 'Regional'}
                          </span>
                        </div>
                        <StatusBadge
                          status={warehouse.isActive ? 'active' : 'inactive'}
                          styles={{ active: { label: 'Active', tone: 'success' }, inactive: { label: 'Inactive', tone: 'neutral' } }}
                        />
                      </Card>
                    </li>
                  ))}
                </ul>
              )}
            </SectionCard>
          </>
        )}

        {activeTab === 'users' && <CompanyUsersTab companyId={company.id} />}
        {activeTab === 'subscription' && <CompanySubscriptionTab company={company} plan={plan} subscription={subscription} />}
        {activeTab === 'billing' && <CompanyBillingTab companyId={company.id} />}
        {activeTab === 'activity' && (
          <SectionCard title="Activity" description="Everything that happened to this company's account.">
            <ActivityFeed events={activity} icons={PLATFORM_ACTIVITY_ICONS} />
          </SectionCard>
        )}
      </div>

      <CompanyStatusDialog
        company={isStatusDialogOpen ? company : null}
        onClose={() => setIsStatusDialogOpen(false)}
        onChanged={() => {
          reload()
          reloadActivity()
        }}
      />
    </>
  )
}
