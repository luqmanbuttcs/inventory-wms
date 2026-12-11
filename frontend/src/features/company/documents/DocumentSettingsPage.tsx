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
import { companyProfileService } from '@/services/company/companyProfileService'
import { documentSettingsService } from '@/services/company/documentSettingsService'
import type { BusinessRules, CompanyProfile, DocumentSettings, TemplateDocumentType } from '@/types/workspace'
import { nextDocumentNumber } from '@/utils/numbering'
import { COMPANY_CRUMB, SETTINGS_CRUMB } from '../companyNav'
import { AlertsSection } from './AlertsSection'
import { BarcodeSection } from './BarcodeSection'
import { documentSettingsSchema, type DocumentSettingsInput, type DocumentSettingsValues } from './documentSettingsSchema'
import { NotificationMatrix } from './NotificationMatrix'
import { TemplatesSection } from './TemplatesSection'

/**
 * Set 03, screen 8: document templates, barcode labels, alert rules, notification preferences and reminders.
 * Template previews use the company profile (branding) and the numbering rules, so they show real values.
 */
export function DocumentSettingsPage() {
  const loadAll = useCallback(async () => {
    const [settings, profile, rules] = await Promise.all([
      documentSettingsService.get(),
      companyProfileService.get(),
      businessRulesService.get(),
    ])
    return { settings, profile, rules }
  }, [])
  const { data, error, reload } = useAsync(loadAll)

  return (
    <>
      <PageHeader
        breadcrumbs={[COMPANY_CRUMB, SETTINGS_CRUMB, { label: 'Documents & Alerts' }]}
        title="Document & Notification Settings"
        description="Printed documents, barcode labels, stock alerts and who gets notified."
      />
      {error && !data && <ErrorState message={error} onRetry={reload} />}
      {!data && !error && <LoadingState label="Loading settings…" />}
      {data && <SettingsForm key={JSON.stringify(data.settings)} {...data} onSaved={reload} />}
    </>
  )
}

interface SettingsFormProps {
  settings: DocumentSettings
  profile: CompanyProfile
  rules: BusinessRules
  onSaved: () => void
}

function SettingsForm({ settings, profile, rules, onSaved }: SettingsFormProps) {
  const { can } = usePermissions()
  const toast = useToast()
  const canEdit = can('settings', 'update')
  const [isDiscardOpen, setIsDiscardOpen] = useState(false)
  const form = useForm<DocumentSettingsInput, unknown, DocumentSettingsValues>({
    resolver: zodResolver(documentSettingsSchema),
    defaultValues: settings,
  })
  const {
    handleSubmit,
    reset,
    formState: { isDirty, isSubmitting },
  } = form

  // The next real document number for each template, e.g. INV-2026-05635.
  // (Templates use the same type names as the numbering series.)
  const documentNumbers: Partial<Record<TemplateDocumentType, string>> = {}
  for (const template of settings.templates) {
    const series = rules.numbering.find((item) => item.documentType === template.documentType)
    if (series) documentNumbers[template.documentType] = nextDocumentNumber(series)
  }

  async function onSubmit(values: DocumentSettingsValues) {
    try {
      await documentSettingsService.update(values)
      toast.success('Document and notification settings saved.')
      onSaved()
    } catch (saveError) {
      toast.error(getErrorMessage(saveError))
    }
  }

  return (
    <FormProvider {...form}>
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
        {!canEdit && (
          <Alert variant="info" icon={Lock}>
            You can view these settings, but only users allowed to change company settings can edit them.
          </Alert>
        )}
        <fieldset disabled={!canEdit || isSubmitting} className="flex min-w-0 flex-col gap-6">
          <legend className="sr-only">Document and notification settings</legend>
          <TemplatesSection company={profile.identity} branding={profile.branding} documentNumbers={documentNumbers} canEdit={canEdit} />
          <BarcodeSection />
          <div className="grid gap-6 xl:grid-cols-2">
            <AlertsSection />
            <NotificationMatrix />
          </div>
        </fieldset>

        {canEdit && (
          <div className="sticky bottom-0 z-10 -mx-4 flex items-center justify-end gap-3 border-t border-outline-variant bg-surface/95 px-4 py-3 backdrop-blur md:-mx-6 md:px-6 lg:-mx-8 lg:px-8">
            <span className="mr-auto text-body-sm text-on-surface-variant" aria-live="polite">
              {isDirty ? 'You have unsaved changes.' : 'All changes saved.'}
            </span>
            <Button variant="secondary" disabled={!isDirty || isSubmitting} onClick={() => setIsDiscardOpen(true)}>
              Discard
            </Button>
            <Button type="submit" isLoading={isSubmitting} disabled={!isDirty} leftIcon={<Save className="size-4" aria-hidden="true" />}>
              Save Settings
            </Button>
          </div>
        )}
      </form>
      <ConfirmDialog
        open={isDiscardOpen}
        title="Discard your changes?"
        message="All document and notification settings go back to the last saved values."
        confirmLabel="Discard changes"
        onConfirm={() => {
          reset(settings)
          setIsDiscardOpen(false)
        }}
        onClose={() => setIsDiscardOpen(false)}
      />
    </FormProvider>
  )
}
