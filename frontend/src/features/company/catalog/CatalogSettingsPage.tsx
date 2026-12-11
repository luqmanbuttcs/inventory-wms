import { useCallback } from 'react'
import { useSearchParams } from 'react-router'
import { Lock } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Alert } from '@/components/ui/Alert'
import { ErrorState, LoadingState } from '@/components/ui/DataStates'
import { Tabs } from '@/components/ui/Tabs'
import { useAsync } from '@/hooks/useAsync'
import { usePermissions } from '@/hooks/usePermissions'
import { catalogSettingsService } from '@/services/company/catalogSettingsService'
import { COMPANY_CRUMB, SETTINGS_CRUMB } from '../companyNav'
import { CategoriesSection } from './CategoriesSection'
import { GeneralSettingsForm } from './GeneralSettingsForm'
import { SampleProductCard } from './SampleProductCard'
import { TaxesSection } from './TaxesSection'
import { UnitsSection } from './UnitsSection'

/**
 * Set 03, screen 6: units of measure, categories, brands, taxes, currency and rounding.
 * Products, orders and invoices (later sets) read these same settings.
 */
const TABS = [
  { id: 'units', label: 'Units of Measure' },
  { id: 'categories', label: 'Categories & Brands' },
  { id: 'taxes', label: 'Taxes' },
  { id: 'currency', label: 'Currency & Rounding' },
]

export function CatalogSettingsPage() {
  const { can } = usePermissions()
  const canEdit = can('settings', 'update')
  const [searchParams, setSearchParams] = useSearchParams()
  const activeTab = TABS.some((tab) => tab.id === searchParams.get('tab')) ? (searchParams.get('tab') as string) : 'units'

  const loadSettings = useCallback(() => catalogSettingsService.get(), [])
  const { data: settings, error, reload } = useAsync(loadSettings)

  return (
    <>
      <PageHeader
        breadcrumbs={[COMPANY_CRUMB, SETTINGS_CRUMB, { label: 'Units, Categories & Tax' }]}
        title="Units, Categories & Tax Settings"
        description="How products are measured, grouped and taxed. Products, orders and invoices all use these settings."
      />
      {error && !settings && <ErrorState message={error} onRetry={reload} />}
      {!settings && !error && <LoadingState label="Loading settings…" />}
      {settings && (
        <div className="grid gap-6 xl:grid-cols-3">
          <div className="flex min-w-0 flex-col gap-4 xl:col-span-2">
            {!canEdit && (
              <Alert variant="info" icon={Lock}>
                You can view these settings, but only users allowed to change company settings can edit them.
              </Alert>
            )}
            <Tabs
              tabs={TABS}
              activeId={activeTab}
              onChange={(id) => setSearchParams({ tab: id }, { replace: true })}
              idPrefix="catalog"
              label="Settings sections"
            />
            <div role="tabpanel" id={`catalog-panel-${activeTab}`} aria-labelledby={`catalog-tab-${activeTab}`}>
              {activeTab === 'units' && <UnitsSection units={settings.units} canEdit={canEdit} onChanged={reload} />}
              {activeTab === 'categories' && (
                <CategoriesSection categories={settings.categories} brands={settings.brands} canEdit={canEdit} onChanged={reload} />
              )}
              {activeTab === 'taxes' && <TaxesSection taxes={settings.taxes} canEdit={canEdit} onChanged={reload} />}
              {activeTab === 'currency' && (
                <GeneralSettingsForm key={JSON.stringify(settings.general)} general={settings.general} canEdit={canEdit} onSaved={reload} />
              )}
            </div>
          </div>
          <aside className="xl:sticky xl:top-20 xl:self-start" aria-label="Sample product calculation">
            <SampleProductCard settings={settings} />
          </aside>
        </div>
      )}
    </>
  )
}
