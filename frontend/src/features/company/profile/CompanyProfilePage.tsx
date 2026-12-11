import { useCallback, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Check, Lock, Save } from 'lucide-react'
import { FormField } from '@/components/form/FormField'
import { LogoUpload } from '@/components/form/LogoUpload'
import { SelectInput } from '@/components/form/SelectInput'
import { TextInput } from '@/components/form/TextInput'
import { PageHeader } from '@/components/layout/PageHeader'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { ErrorState, LoadingState } from '@/components/ui/DataStates'
import { SectionCard } from '@/components/ui/SectionCard'
import { PROVINCE_OPTIONS } from '@/config/pakistan'
import { useAsync } from '@/hooks/useAsync'
import { usePermissions } from '@/hooks/usePermissions'
import { useToast } from '@/hooks/useToast'
import { useWorkspace } from '@/hooks/useWorkspace'
import { ApiError, getErrorMessage } from '@/services/api/apiError'
import { companyProfileService } from '@/services/company/companyProfileService'
import type { CompanyProfile, TemplateDocumentType } from '@/types/workspace'
import { cn } from '@/utils/cn'
import { ACCENT_COLORS } from '../companyOptions'
import { COMPANY_CRUMB, SETTINGS_CRUMB } from '../companyNav'
import { DocumentPreview } from '../components/DocumentPreview'
import { profileSchema, type ProfileFormValues } from './companyProfileSchema'

/** Set 03, screen 2: company identity, tax registration, contact details and document branding. */
export function CompanyProfilePage() {
  const loadProfile = useCallback(() => companyProfileService.get(), [])
  const { data: profile, error, reload } = useAsync(loadProfile)

  return (
    <>
      <PageHeader
        breadcrumbs={[COMPANY_CRUMB, SETTINGS_CRUMB, { label: 'Company Profile' }]}
        title="Company Profile & Branding"
        description="Your company's identity, tax registration and how your printed documents look."
      />
      {error && !profile && <ErrorState message={error} onRetry={reload} />}
      {!profile && !error && <LoadingState label="Loading profile…" />}
      {/* key: start the form again from fresh values after each save. */}
      {profile && <ProfileForm key={JSON.stringify(profile)} profile={profile} onSaved={reload} />}
    </>
  )
}

const PREVIEW_TABS: Array<{ id: TemplateDocumentType; label: string }> = [
  { id: 'sales_invoice', label: 'Invoice' },
  { id: 'purchase_order', label: 'Purchase Order' },
  { id: 'delivery_note', label: 'Delivery Note' },
]

function toFormValues(profile: CompanyProfile): ProfileFormValues {
  const { name, email, phone, website, address, city, province, taxNumber } = profile.identity
  return { identity: { name, email, phone, website, address, city, province, taxNumber }, branding: { ...profile.branding } }
}

function ProfileForm({ profile, onSaved }: { profile: CompanyProfile; onSaved: () => void }) {
  const { can } = usePermissions()
  const toast = useToast()
  const { reloadWorkspace } = useWorkspace()
  const canEdit = can('settings', 'update')
  const [previewType, setPreviewType] = useState<TemplateDocumentType>('sales_invoice')
  const [isDiscardOpen, setIsDiscardOpen] = useState(false)

  const {
    register,
    handleSubmit,
    control,
    setValue,
    setError,
    reset,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<ProfileFormValues>({ resolver: zodResolver(profileSchema), defaultValues: toFormValues(profile) })

  // useWatch re-renders the preview as the user types.
  const values = useWatch({ control })
  const identity = { ...profile.identity, ...values.identity }
  const branding = { ...profile.branding, ...values.branding }

  async function onSubmit(formValues: ProfileFormValues) {
    try {
      await companyProfileService.update({
        ...formValues,
        branding: { ...formValues.branding, salesTaxNumber: formValues.branding.salesTaxNumber.replace(/[\s-]/g, '') },
      })
      toast.success('Company profile saved.')
      reloadWorkspace() // the top bar shows the name and logo
      onSaved()
    } catch (saveError) {
      if (saveError instanceof ApiError && saveError.code === 'NAME_TAKEN') {
        setError('identity.name', { message: saveError.message })
      } else {
        toast.error(getErrorMessage(saveError))
      }
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="grid gap-6 lg:grid-cols-5">
      <fieldset disabled={!canEdit || isSubmitting} className="flex flex-col gap-6 lg:col-span-3">
        <legend className="sr-only">Company profile</legend>
        {!canEdit && (
          <Alert variant="info" icon={Lock}>
            You can view the profile, but only users allowed to change company settings can edit it.
          </Alert>
        )}

        <SectionCard title="Identity & Logo">
          <div className="flex flex-col gap-4">
            <LogoUpload
              dataUrl={branding.logoDataUrl}
              fileName={branding.logoFileName}
              onChange={(dataUrl, fileName) => {
                setValue('branding.logoDataUrl', dataUrl, { shouldDirty: true })
                setValue('branding.logoFileName', fileName, { shouldDirty: true })
              }}
            />
            <FormField label="Company name" htmlFor="identity.name" required error={errors.identity?.name?.message}>
              <TextInput id="identity.name" hasError={!!errors.identity?.name} {...register('identity.name')} />
            </FormField>
            <FormField
              label="Tagline"
              htmlFor="branding.tagline"
              hint="Printed under your name on documents."
              error={errors.branding?.tagline?.message}
            >
              <TextInput id="branding.tagline" hasError={!!errors.branding?.tagline} {...register('branding.tagline')} />
            </FormField>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <FormField label="Workspace name" htmlFor="slug" hint="Used to sign in. Contact StockPulse support to change it.">
                  <TextInput id="slug" value={`${profile.identity.slug}.stockpulse.pk`} readOnly mono />
                </FormField>
              </div>
              <FormField label="Company code" htmlFor="code">
                <TextInput id="code" value={profile.identity.code} readOnly mono />
              </FormField>
            </div>
          </div>
        </SectionCard>

        <SectionCard title="Tax, Contact & Address">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="NTN (National Tax Number)" htmlFor="identity.taxNumber" required error={errors.identity?.taxNumber?.message}>
              <TextInput
                id="identity.taxNumber"
                mono
                placeholder="4219876-3"
                hasError={!!errors.identity?.taxNumber}
                {...register('identity.taxNumber')}
              />
            </FormField>
            <FormField
              label="STRN (Sales Tax Registration)"
              htmlFor="branding.salesTaxNumber"
              hint="Optional. 13 digits, from FBR."
              error={errors.branding?.salesTaxNumber?.message}
            >
              <TextInput
                id="branding.salesTaxNumber"
                mono
                placeholder="3277876112345"
                hasError={!!errors.branding?.salesTaxNumber}
                {...register('branding.salesTaxNumber')}
              />
            </FormField>
            <FormField label="Business email" htmlFor="identity.email" required error={errors.identity?.email?.message}>
              <TextInput id="identity.email" type="email" hasError={!!errors.identity?.email} {...register('identity.email')} />
            </FormField>
            <FormField label="Phone" htmlFor="identity.phone" required error={errors.identity?.phone?.message}>
              <TextInput
                id="identity.phone"
                type="tel"
                placeholder="+92 42 35761234"
                hasError={!!errors.identity?.phone}
                {...register('identity.phone')}
              />
            </FormField>
            <FormField label="Website" htmlFor="identity.website" error={errors.identity?.website?.message}>
              <TextInput
                id="identity.website"
                type="url"
                placeholder="https://www.company.pk"
                hasError={!!errors.identity?.website}
                {...register('identity.website')}
              />
            </FormField>
            <FormField label="Social media link" htmlFor="branding.socialLink" error={errors.branding?.socialLink?.message}>
              <TextInput
                id="branding.socialLink"
                type="url"
                placeholder="https://facebook.com/yourcompany"
                hasError={!!errors.branding?.socialLink}
                {...register('branding.socialLink')}
              />
            </FormField>
            <div className="sm:col-span-2">
              <FormField label="Registered address" htmlFor="identity.address" required error={errors.identity?.address?.message}>
                <TextInput id="identity.address" hasError={!!errors.identity?.address} {...register('identity.address')} />
              </FormField>
            </div>
            <FormField label="City" htmlFor="identity.city" required error={errors.identity?.city?.message}>
              <TextInput id="identity.city" hasError={!!errors.identity?.city} {...register('identity.city')} />
            </FormField>
            <FormField label="Province" htmlFor="identity.province" required error={errors.identity?.province?.message}>
              <SelectInput
                id="identity.province"
                options={PROVINCE_OPTIONS}
                placeholder="Select province"
                hasError={!!errors.identity?.province}
                {...register('identity.province')}
              />
            </FormField>
          </div>
        </SectionCard>

        <SectionCard title="Document Colour" description="Used for headings and lines on printed documents.">
          <div role="radiogroup" aria-label="Document accent colour" className="flex flex-wrap gap-3">
            {ACCENT_COLORS.map((color) => {
              const isSelected = branding.accentColor === color.value
              return (
                <button
                  key={color.value}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  aria-label={color.label}
                  title={color.label}
                  onClick={() => setValue('branding.accentColor', color.value, { shouldDirty: true })}
                  className={cn(
                    'flex size-9 items-center justify-center rounded-full ring-offset-2 transition-shadow',
                    isSelected ? 'ring-2 ring-on-surface' : 'hover:ring-2 hover:ring-outline-variant',
                  )}
                  style={{ backgroundColor: color.value }}
                >
                  {isSelected && <Check className="size-4 text-white" aria-hidden="true" />}
                </button>
              )
            })}
          </div>
        </SectionCard>

        {canEdit && (
          <div className="flex justify-end gap-3">
            <Button variant="secondary" disabled={!isDirty || isSubmitting} onClick={() => setIsDiscardOpen(true)}>
              Discard changes
            </Button>
            <Button type="submit" isLoading={isSubmitting} disabled={!isDirty} leftIcon={<Save className="size-4" aria-hidden="true" />}>
              Save Changes
            </Button>
          </div>
        )}
      </fieldset>

      <aside className="lg:col-span-2" aria-label="Document branding preview">
        <SectionCard title="Document Branding Preview" description="Updates as you type." className="lg:sticky lg:top-20">
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap gap-1 rounded-md bg-surface-low p-1" role="group" aria-label="Preview document">
              {PREVIEW_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={previewType === tab.id}
                  onClick={() => setPreviewType(tab.id)}
                  className={cn(
                    'flex-1 rounded px-3 py-1.5 text-label-md',
                    previewType === tab.id ? 'bg-surface text-primary shadow-sm' : 'text-on-surface-variant hover:text-on-surface',
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <DocumentPreview documentType={previewType} company={identity} branding={branding} />
          </div>
        </SectionCard>
      </aside>

      <ConfirmDialog
        open={isDiscardOpen}
        title="Discard your changes?"
        message="The profile goes back to the last saved version."
        confirmLabel="Discard changes"
        onConfirm={() => {
          reset(toFormValues(profile))
          setIsDiscardOpen(false)
        }}
        onClose={() => setIsDiscardOpen(false)}
      />
    </form>
  )
}
