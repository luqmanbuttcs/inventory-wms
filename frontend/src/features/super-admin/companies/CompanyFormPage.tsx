import { useCallback, useEffect, useState } from 'react'
import { useFieldArray, useForm, type FieldErrors } from 'react-hook-form'
import { useNavigate, useParams } from 'react-router'
import { zodResolver } from '@hookform/resolvers/zod'
import { Plus, Save, Trash2 } from 'lucide-react'
import { Checkbox } from '@/components/form/Checkbox'
import { FormField } from '@/components/form/FormField'
import { SelectInput } from '@/components/form/SelectInput'
import { TextInput } from '@/components/form/TextInput'
import { PageHeader } from '@/components/layout/PageHeader'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { ErrorState, LoadingState } from '@/components/ui/DataStates'
import { SectionCard } from '@/components/ui/SectionCard'
import { BUSINESS_TYPES, COUNTRY_OPTIONS } from '@/features/registration/registrationOptions'
import { useAsync } from '@/hooks/useAsync'
import { useToast } from '@/hooks/useToast'
import { PATHS, superAdminPaths } from '@/routes/paths'
import { ApiError, getErrorMessage } from '@/services/api/apiError'
import { companyService } from '@/services/platform/companyService'
import { planService } from '@/services/platform/planService'
import type { CompanyDetails } from '@/types/company'
import { formatCurrency } from '@/utils/format'
import { slugify } from '@/utils/slug'
import { toOptions } from '@/utils/options'
import { PROVINCE_OPTIONS } from '@/config/pakistan'
import { BILLING_CYCLE_LABELS } from '../platformOptions'
import { SUPER_ADMIN_CRUMB } from '../superAdminNav'
import { companyFormSchema, type CompanyFormInput, type CompanyFormValues } from './companySchema'

/**
 * Set 02, screen 4: one form for both "Add Company" (/companies/new)
 * and "Edit Company" (/companies/:companyId/edit).
 */

const EMPTY_FORM: CompanyFormInput = {
  name: '',
  slug: '',
  businessType: 'distributor',
  email: '',
  phone: '',
  website: '',
  address: '',
  city: '',
  province: 'Punjab',
  country: 'Pakistan',
  taxNumber: '',
  owner: { fullName: '', title: '', email: '', phone: '' },
  planId: '',
  billingCycle: 'monthly',
  branchCount: 1,
  staffCount: 1,
  productCount: 0,
  warehouses: [{ code: 'WH-01', name: 'Main Warehouse', city: '', type: 'primary', isActive: true }],
}

/** Turn a loaded company into form values. */
function toFormValues({ company, subscription }: CompanyDetails): CompanyFormInput {
  return {
    name: company.name,
    slug: company.slug,
    businessType: company.businessType,
    email: company.email,
    phone: company.phone,
    website: company.website,
    address: company.address,
    city: company.city,
    province: company.province,
    country: company.country,
    taxNumber: company.taxNumber,
    owner: { ...company.owner },
    planId: company.planId,
    billingCycle: subscription?.billingCycle ?? 'monthly',
    branchCount: company.branchCount,
    staffCount: company.staffCount,
    productCount: company.productCount,
    warehouses: company.warehouses.map((warehouse) => ({ ...warehouse })),
  }
}

export function CompanyFormPage() {
  const { companyId } = useParams()
  const isEdit = Boolean(companyId)
  const navigate = useNavigate()
  const toast = useToast()
  const [isLeaveDialogOpen, setIsLeaveDialogOpen] = useState(false)

  const loadCompany = useCallback(
    () => (companyId ? companyService.get(companyId) : Promise.resolve(null)),
    [companyId],
  )
  const { data: details, error: loadError } = useAsync(loadCompany)
  const loadPlans = useCallback(() => planService.list(), [])
  const { data: plans = [] } = useAsync(loadPlans)

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    setError,
    getFieldState,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<CompanyFormInput, unknown, CompanyFormValues>({
    resolver: zodResolver(companyFormSchema),
    defaultValues: EMPTY_FORM,
  })
  const { fields, append, remove } = useFieldArray({ control, name: 'warehouses' })

  // When editing, fill the form once the company has loaded.
  useEffect(() => {
    if (details) reset(toFormValues(details))
  }, [details, reset])

  // Only active plans can be chosen, but keep the company's current plan in the list.
  const planOptions = plans
    .filter((plan) => plan.isActive || plan.id === details?.company.planId)
    .map((plan) => ({
      value: plan.id,
      label: `${plan.name} (${plan.monthlyPrice ? `${formatCurrency(plan.monthlyPrice)}/mo` : 'Free'})${plan.isActive ? '' : ' – inactive'}`,
    }))

  async function onSubmit(values: CompanyFormValues) {
    try {
      const saved = companyId ? await companyService.update(companyId, values) : await companyService.create(values)
      toast.success(`${saved.name} has been ${isEdit ? 'updated' : 'created'}.`)
      navigate(superAdminPaths.companyDetails(saved.id))
    } catch (error) {
      // Show "already taken" errors next to the field they belong to.
      if (error instanceof ApiError && error.code === 'SLUG_TAKEN') setError('slug', { message: error.message })
      else if (error instanceof ApiError && error.code === 'NAME_TAKEN') setError('name', { message: error.message })
      else toast.error(getErrorMessage(error))
    }
  }

  function onInvalid(formErrors: FieldErrors<CompanyFormInput>) {
    toast.error(`Please fix ${Object.keys(formErrors).length > 1 ? 'the highlighted fields' : 'the highlighted field'} before saving.`)
  }

  function handleCancel() {
    if (isDirty) setIsLeaveDialogOpen(true)
    else leave()
  }

  function leave() {
    navigate(companyId ? superAdminPaths.companyDetails(companyId) : PATHS.superAdminCompanies)
  }

  const title = isEdit ? `Edit ${details?.company.name ?? 'Company'}` : 'Add Company'
  const breadcrumbs = [
    SUPER_ADMIN_CRUMB,
    { label: 'Companies', to: PATHS.superAdminCompanies },
    ...(isEdit && details ? [{ label: details.company.code, to: superAdminPaths.companyDetails(details.company.id) }] : []),
    { label: isEdit ? 'Edit' : 'Add Company' },
  ]

  if (loadError) return <ErrorState message={loadError} />
  if (isEdit && !details) return <LoadingState label="Loading company…" />

  const warehouseListError = errors.warehouses?.root?.message ?? errors.warehouses?.message

  return (
    <>
      <PageHeader
        breadcrumbs={breadcrumbs}
        title={title}
        description="Company identity, administrator, plan and warehouse set-up. Fields marked * are required."
        actions={
          <>
            <Button variant="secondary" onClick={handleCancel} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" form="company-form" isLoading={isSubmitting} leftIcon={<Save className="size-4" aria-hidden="true" />}>
              {isEdit ? 'Save Changes' : 'Create Company'}
            </Button>
          </>
        }
      />

      <form id="company-form" noValidate onSubmit={handleSubmit(onSubmit, onInvalid)} className="flex flex-col gap-6">
        <SectionCard title="Company Identity & Contact">
          <div className="grid gap-4 md:grid-cols-2">
            <FormField label="Company legal name" htmlFor="name" required error={errors.name?.message}>
              <TextInput
                id="name"
                hasError={!!errors.name}
                {...register('name', {
                  // Suggest a workspace name from the company name, until the user types their own.
                  onChange: (event) => {
                    if (!isEdit && !getFieldState('slug').isDirty) setValue('slug', slugify(event.target.value))
                  },
                })}
              />
            </FormField>
            <FormField
              label="Workspace name"
              htmlFor="slug"
              required
              error={errors.slug?.message}
              hint="Used to sign in. Changing it changes the company's login address."
            >
              <TextInput id="slug" mono hasError={!!errors.slug} rightSlot={<span className="pr-2 text-body-sm text-on-surface-variant">.stockpulse.pk</span>} className="pr-32" {...register('slug')} />
            </FormField>
            <FormField label="Business email" htmlFor="email" required error={errors.email?.message}>
              <TextInput id="email" type="email" hasError={!!errors.email} {...register('email')} />
            </FormField>
            <FormField label="Contact phone" htmlFor="phone" required error={errors.phone?.message}>
              <TextInput id="phone" type="tel" placeholder="+92 42 35761234" hasError={!!errors.phone} {...register('phone')} />
            </FormField>
            <FormField label="Website" htmlFor="website" error={errors.website?.message}>
              <TextInput id="website" type="url" placeholder="https://www.company.pk" hasError={!!errors.website} {...register('website')} />
            </FormField>
            <FormField label="NTN (tax number)" htmlFor="taxNumber" required error={errors.taxNumber?.message}>
              <TextInput id="taxNumber" mono placeholder="4219876-3" hasError={!!errors.taxNumber} {...register('taxNumber')} />
            </FormField>
          </div>
        </SectionCard>

        <SectionCard title="Address & Location">
          <div className="grid gap-4 md:grid-cols-2">
            <FormField label="Street address" htmlFor="address" required error={errors.address?.message} className="md:col-span-2">
              <TextInput id="address" hasError={!!errors.address} {...register('address')} />
            </FormField>
            <FormField label="City" htmlFor="city" required error={errors.city?.message}>
              <TextInput id="city" hasError={!!errors.city} {...register('city')} />
            </FormField>
            <FormField label="Province / territory" htmlFor="province">
              <SelectInput id="province" options={PROVINCE_OPTIONS} placeholder="Select province" {...register('province')} />
            </FormField>
            <FormField label="Country" htmlFor="country" required error={errors.country?.message}>
              <SelectInput id="country" options={COUNTRY_OPTIONS} hasError={!!errors.country} {...register('country')} />
            </FormField>
          </div>
        </SectionCard>

        <SectionCard title="Owner & Administrator" description="This person becomes the Company Admin and receives the sign-in invitation.">
          <div className="grid gap-4 md:grid-cols-2">
            <FormField label="Full name" htmlFor="owner.fullName" required error={errors.owner?.fullName?.message}>
              <TextInput id="owner.fullName" hasError={!!errors.owner?.fullName} {...register('owner.fullName')} />
            </FormField>
            <FormField label="Role / title" htmlFor="owner.title" required error={errors.owner?.title?.message}>
              <TextInput id="owner.title" placeholder="e.g. Chief Executive" hasError={!!errors.owner?.title} {...register('owner.title')} />
            </FormField>
            <FormField label="Admin email" htmlFor="owner.email" required error={errors.owner?.email?.message}>
              <TextInput id="owner.email" type="email" hasError={!!errors.owner?.email} {...register('owner.email')} />
            </FormField>
            <FormField label="Admin phone" htmlFor="owner.phone" required error={errors.owner?.phone?.message}>
              <TextInput id="owner.phone" type="tel" placeholder="+92 300 1234567" hasError={!!errors.owner?.phone} {...register('owner.phone')} />
            </FormField>
          </div>
        </SectionCard>

        <SectionCard title="Classification, Size & Plan">
          <div className="grid gap-4 md:grid-cols-3">
            <FormField label="Business type" htmlFor="businessType" required error={errors.businessType?.message}>
              <SelectInput id="businessType" options={BUSINESS_TYPES.map(({ value, label }) => ({ value, label }))} {...register('businessType')} />
            </FormField>
            <FormField label="Subscription plan" htmlFor="planId" required error={errors.planId?.message}>
              <SelectInput id="planId" placeholder="Select plan" options={planOptions} hasError={!!errors.planId} {...register('planId')} />
            </FormField>
            <FormField label="Billing cycle" htmlFor="billingCycle" required>
              <SelectInput id="billingCycle" options={toOptions(BILLING_CYCLE_LABELS)} {...register('billingCycle')} />
            </FormField>
            <FormField label="Branches" htmlFor="branchCount" required error={errors.branchCount?.message}>
              <TextInput id="branchCount" type="number" min={1} hasError={!!errors.branchCount} {...register('branchCount')} />
            </FormField>
            <FormField label="Staff users" htmlFor="staffCount" required error={errors.staffCount?.message}>
              <TextInput id="staffCount" type="number" min={1} hasError={!!errors.staffCount} {...register('staffCount')} />
            </FormField>
            <FormField label="Approx. products (SKUs)" htmlFor="productCount" required error={errors.productCount?.message}>
              <TextInput id="productCount" type="number" min={0} hasError={!!errors.productCount} {...register('productCount')} />
            </FormField>
          </div>
          {isEdit && (
            <Alert variant="info" className="mt-4">
              Changing the plan or billing cycle updates the price from the company's next renewal. Past invoices are not changed.
            </Alert>
          )}
        </SectionCard>

        <SectionCard
          title="Warehouses"
          description="Stock locations for this company. Exactly one must be the primary warehouse."
          action={
            <Button
              size="sm"
              variant="secondary"
              leftIcon={<Plus className="size-4" aria-hidden="true" />}
              onClick={() =>
                append({ code: `WH-${String(fields.length + 1).padStart(2, '0')}`, name: '', city: '', type: 'regional', isActive: true })
              }
            >
              Add Warehouse
            </Button>
          }
        >
          {warehouseListError && (
            <Alert variant="error" className="mb-4">
              {warehouseListError}
            </Alert>
          )}
          <ul className="flex flex-col gap-4">
            {fields.map((field, index) => {
              const fieldErrors = errors.warehouses?.[index]
              return (
                <li key={field.id} className="grid gap-3 rounded-md border border-outline-variant p-4 md:grid-cols-[8rem_1fr_1fr_9rem_auto] md:items-start">
                  <FormField label="Code" htmlFor={`warehouses.${index}.code`} required error={fieldErrors?.code?.message}>
                    <TextInput id={`warehouses.${index}.code`} mono hasError={!!fieldErrors?.code} {...register(`warehouses.${index}.code`)} />
                  </FormField>
                  <FormField label="Name" htmlFor={`warehouses.${index}.name`} required error={fieldErrors?.name?.message}>
                    <TextInput id={`warehouses.${index}.name`} hasError={!!fieldErrors?.name} {...register(`warehouses.${index}.name`)} />
                  </FormField>
                  <FormField label="City" htmlFor={`warehouses.${index}.city`} required error={fieldErrors?.city?.message}>
                    <TextInput id={`warehouses.${index}.city`} hasError={!!fieldErrors?.city} {...register(`warehouses.${index}.city`)} />
                  </FormField>
                  <FormField label="Type" htmlFor={`warehouses.${index}.type`}>
                    <SelectInput
                      id={`warehouses.${index}.type`}
                      options={[
                        { value: 'primary', label: 'Primary' },
                        { value: 'regional', label: 'Regional' },
                      ]}
                      {...register(`warehouses.${index}.type`)}
                    />
                  </FormField>
                  <div className="flex items-center gap-3 md:pt-7">
                    <Checkbox label="Active" {...register(`warehouses.${index}.isActive`)} />
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label={`Remove warehouse ${index + 1}`}
                      disabled={fields.length === 1}
                      onClick={() => remove(index)}
                      className="text-error hover:bg-error-container"
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </Button>
                  </div>
                </li>
              )
            })}
          </ul>
        </SectionCard>

        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={handleCancel} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting} leftIcon={<Save className="size-4" aria-hidden="true" />}>
            {isEdit ? 'Save Changes' : 'Create Company'}
          </Button>
        </div>
      </form>

      <ConfirmDialog
        open={isLeaveDialogOpen}
        title="Discard changes?"
        message="You have unsaved changes. If you leave now, they will be lost."
        confirmLabel="Discard changes"
        onConfirm={leave}
        onClose={() => setIsLeaveDialogOpen(false)}
      />
    </>
  )
}
