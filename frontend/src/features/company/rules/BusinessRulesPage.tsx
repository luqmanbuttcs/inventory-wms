import { useCallback, useState } from 'react'
import { FormProvider, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Lock, Save } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { ErrorState, LoadingState } from '@/components/ui/DataStates'
import { useAsync } from '@/hooks/useAsync'
import { usePermissions } from '@/hooks/usePermissions'
import { useToast } from '@/hooks/useToast'
import { getErrorMessage } from '@/services/api/apiError'
import { businessRulesService } from '@/services/company/businessRulesService'
import type { BusinessRules } from '@/types/workspace'
import { COMPANY_CRUMB, SETTINGS_CRUMB } from '../companyNav'
import { COSTING_METHODS } from '../companyOptions'
import { ApprovalRulesSection } from './ApprovalRulesSection'
import { buildRulesSchema, type RulesFormInput, type RulesFormValues } from './businessRulesSchema'
import { InventoryRulesSection } from './InventoryRulesSection'
import { NumberingSection } from './NumberingSection'

/**
 * Set 03, screen 7: document numbering, costing method, negative stock, reorder defaults and approval limits.
 * Purchasing, sales and inventory (later sets) follow these rules.
 */
export function BusinessRulesPage() {
  const loadRules = useCallback(() => businessRulesService.get(), [])
  const { data: rules, error, reload } = useAsync(loadRules)

  return (
    <>
      <PageHeader
        breadcrumbs={[COMPANY_CRUMB, SETTINGS_CRUMB, { label: 'Numbering & Rules' }]}
        title="Numbering, Costing & Approval Rules"
        description="How documents are numbered, how stock is valued and who approves what."
      />
      {error && !rules && <ErrorState message={error} onRetry={reload} />}
      {!rules && !error && <LoadingState label="Loading rules…" />}
      {rules && <RulesForm key={JSON.stringify(rules)} rules={rules} onSaved={reload} />}
    </>
  )
}

function RulesForm({ rules, onSaved }: { rules: BusinessRules; onSaved: () => void }) {
  const { can } = usePermissions()
  const toast = useToast()
  const canEdit = can('settings', 'update')
  const [pendingValues, setPendingValues] = useState<RulesFormValues | null>(null)
  const [isDiscardOpen, setIsDiscardOpen] = useState(false)
  const [isConfirming, setIsConfirming] = useState(false)

  const form = useForm<RulesFormInput, unknown, RulesFormValues>({ resolver: zodResolver(buildRulesSchema(rules)), defaultValues: rules })
  const {
    handleSubmit,
    reset,
    formState: { isDirty, isSubmitting },
  } = form

  async function save(values: RulesFormValues) {
    try {
      await businessRulesService.update(values)
      toast.success('Rules saved. New documents will follow them.')
      onSaved()
    } catch (saveError) {
      toast.error(getErrorMessage(saveError))
    }
  }

  // Changing the costing method changes stock values, so ask first.
  function onSubmit(values: RulesFormValues) {
    if (values.inventory.costingMethod !== rules.inventory.costingMethod) setPendingValues(values)
    else return save(values)
  }

  return (
    <FormProvider {...form}>
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
        {!canEdit && (
          <Alert variant="info" icon={Lock}>
            You can view these rules, but only users allowed to change company settings can edit them.
          </Alert>
        )}
        <fieldset disabled={!canEdit || isSubmitting} className="flex min-w-0 flex-col gap-6">
          <legend className="sr-only">Business rules</legend>
          <NumberingSection />
          <div className="grid gap-6 xl:grid-cols-2">
            <InventoryRulesSection />
            <ApprovalRulesSection />
          </div>
        </fieldset>

        {canEdit && (
          // Stays visible at the bottom of the screen while there are unsaved changes.
          <div className="sticky bottom-0 z-10 -mx-4 flex items-center justify-end gap-3 border-t border-outline-variant bg-surface/95 px-4 py-3 backdrop-blur md:-mx-6 md:px-6 lg:-mx-8 lg:px-8">
            <span className="mr-auto text-body-sm text-on-surface-variant" aria-live="polite">
              {isDirty ? 'You have unsaved changes.' : 'All changes saved.'}
            </span>
            <Button variant="secondary" disabled={!isDirty || isSubmitting} onClick={() => setIsDiscardOpen(true)}>
              Discard
            </Button>
            <Button type="submit" isLoading={isSubmitting} disabled={!isDirty} leftIcon={<Save className="size-4" aria-hidden="true" />}>
              Save Rules
            </Button>
          </div>
        )}
      </form>

      <ConfirmDialog
        open={pendingValues !== null}
        title="Change the costing method?"
        message={
          pendingValues
            ? `From today, stock will be valued with ${COSTING_METHODS[pendingValues.inventory.costingMethod].label}. Past documents keep their cost; stock value and margins in reports will change. Most companies change this only at the start of a fiscal year.`
            : ''
        }
        confirmLabel="Change costing method"
        tone="danger"
        isLoading={isConfirming}
        onConfirm={async () => {
          if (!pendingValues) return
          setIsConfirming(true)
          await save(pendingValues)
          setIsConfirming(false)
          setPendingValues(null)
        }}
        onClose={() => setPendingValues(null)}
      />
      <ConfirmDialog
        open={isDiscardOpen}
        title="Discard your changes?"
        message="All rules go back to the last saved values."
        confirmLabel="Discard changes"
        onConfirm={() => {
          reset(rules)
          setIsDiscardOpen(false)
        }}
        onClose={() => setIsDiscardOpen(false)}
      />
    </FormProvider>
  )
}
