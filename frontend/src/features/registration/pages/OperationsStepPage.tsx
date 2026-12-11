import type { ReactNode } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Navigate, useNavigate } from 'react-router'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { FormField } from '@/components/form/FormField'
import { SelectInput } from '@/components/form/SelectInput'
import { TextArea } from '@/components/form/TextArea'
import { TextInput } from '@/components/form/TextInput'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { PATHS } from '@/routes/paths'
import type { OperationsStep } from '@/types/registration'
import { cn } from '@/utils/cn'
import { LogoUpload } from '@/components/form/LogoUpload'
import { RegistrationLayout } from '../components/RegistrationLayout'
import { INDUSTRY_OPTIONS, SKU_RANGE_OPTIONS, STAFF_RANGE_OPTIONS } from '../registrationOptions'
import { operationsSchema, type OperationsInput, type OperationsValues } from '../registrationSchemas'
import { useRegistration } from '../useRegistration'

/**
 * Screen 8 – Company Registration, Step 2
 * Address, logo, owner details, operational size, industries and tax number.
 */
const EMPTY_OPERATIONS: OperationsInput = {
  address: '',
  logoDataUrl: '',
  logoFileName: '',
  ownerName: '',
  ownerTitle: '',
  ownerEmail: '',
  warehouseCount: '',
  branchCount: '',
  staffRange: '',
  skuRange: '',
  industries: [],
  taxNumber: '',
}

/** Turn a saved draft back into form values (a count of 0 means "not filled in yet", so show it empty). */
function toFormValues(saved: OperationsStep | null): OperationsInput {
  if (!saved) return EMPTY_OPERATIONS
  return {
    ...saved,
    warehouseCount: saved.warehouseCount || '',
    branchCount: saved.branchCount || '',
  }
}

export function OperationsStepPage() {
  const navigate = useNavigate()
  const { draft, saveOperations } = useRegistration()

  // OperationsInput = what the inputs hold (numbers as text); OperationsValues = validated result.
  const {
    register,
    handleSubmit,
    control,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<OperationsInput, unknown, OperationsValues>({
    resolver: zodResolver(operationsSchema),
    defaultValues: toFormValues(draft.operations),
  })

  // Values the screen needs to show while the user edits (logo preview, selected chips).
  const logoDataUrl = useWatch({ control, name: 'logoDataUrl' })
  const logoFileName = useWatch({ control, name: 'logoFileName' })
  const selectedIndustries = useWatch({ control, name: 'industries' })

  // Step 1 must be done first (e.g. if someone opens this URL directly).
  if (!draft.profile) return <Navigate to={PATHS.registerProfile} replace />

  function onSubmit(values: OperationsValues) {
    saveOperations(values)
    navigate(PATHS.registerReview)
  }

  /** Going back keeps whatever was typed, even if it isn't complete yet. */
  function handleBack() {
    const values = getValues()
    const unchecked: OperationsStep = {
      ...values,
      warehouseCount: Number(values.warehouseCount) || 0,
      branchCount: Number(values.branchCount) || 0,
    }
    saveOperations(unchecked)
    navigate(PATHS.registerProfile)
  }

  return (
    <RegistrationLayout
      currentStep={2}
      title="Operational scale & owner details"
      description="Tell us about your warehouses, the main account owner and your tax registration."
    >
      <Card>
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-8">
          {/* Section 1: Headquarters & logo */}
          <FormSection title="Headquarters & Branding">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <FormField
                label="Registered company address"
                htmlFor="address"
                required
                hint="Street address used for tax and billing verification."
                error={errors.address?.message}
              >
                <TextArea
                  id="address"
                  placeholder="e.g. Plot 42, Sundar Industrial Estate, Raiwind Road, Lahore"
                  hasError={!!errors.address}
                  {...register('address')}
                />
              </FormField>
              <LogoUpload
                dataUrl={logoDataUrl}
                fileName={logoFileName}
                onChange={(dataUrl, fileName) => {
                  setValue('logoDataUrl', dataUrl)
                  setValue('logoFileName', fileName)
                }}
              />
            </div>
          </FormSection>

          {/* Section 2: Owner */}
          <FormSection title="Primary Account Owner">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              <FormField label="Owner full name" htmlFor="ownerName" required error={errors.ownerName?.message}>
                <TextInput id="ownerName" autoComplete="name" hasError={!!errors.ownerName} {...register('ownerName')} />
              </FormField>
              <FormField label="Role / title" htmlFor="ownerTitle" required error={errors.ownerTitle?.message}>
                <TextInput
                  id="ownerTitle"
                  placeholder="e.g. CEO, Director Operations"
                  hasError={!!errors.ownerTitle}
                  {...register('ownerTitle')}
                />
              </FormField>
              <FormField
                label="Owner email"
                htmlFor="ownerEmail"
                required
                hint="The admin activation link is sent here."
                error={errors.ownerEmail?.message}
              >
                <TextInput
                  id="ownerEmail"
                  type="email"
                  autoComplete="email"
                  hasError={!!errors.ownerEmail}
                  {...register('ownerEmail')}
                />
              </FormField>
            </div>
          </FormSection>

          {/* Section 3: Size & compliance */}
          <FormSection title="Warehouse Capacity & Compliance">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              <FormField label="Warehouses" htmlFor="warehouseCount" required error={errors.warehouseCount?.message}>
                <TextInput
                  id="warehouseCount"
                  type="number"
                  min={1}
                  inputMode="numeric"
                  hasError={!!errors.warehouseCount}
                  {...register('warehouseCount')}
                />
              </FormField>
              <FormField label="Branches" htmlFor="branchCount" required error={errors.branchCount?.message}>
                <TextInput
                  id="branchCount"
                  type="number"
                  min={1}
                  inputMode="numeric"
                  hasError={!!errors.branchCount}
                  {...register('branchCount')}
                />
              </FormField>
              <FormField label="Total staff" htmlFor="staffRange" required error={errors.staffRange?.message}>
                <SelectInput
                  id="staffRange"
                  options={STAFF_RANGE_OPTIONS}
                  placeholder="Select"
                  hasError={!!errors.staffRange}
                  {...register('staffRange')}
                />
              </FormField>
              <FormField label="Approx. products (SKUs)" htmlFor="skuRange" required error={errors.skuRange?.message}>
                <SelectInput
                  id="skuRange"
                  options={SKU_RANGE_OPTIONS}
                  placeholder="Select"
                  hasError={!!errors.skuRange}
                  {...register('skuRange')}
                />
              </FormField>
            </div>

            {/* Industries: several can be chosen */}
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-1 text-label-md text-on-surface">
                Industries served <span className="text-error">*</span>
              </legend>
              <div className="flex flex-wrap gap-2">
                {INDUSTRY_OPTIONS.map((industry) => {
                  const isSelected = selectedIndustries.includes(industry)
                  return (
                    <label
                      key={industry}
                      className={cn(
                        'inline-flex cursor-pointer items-center gap-1 rounded-full border px-3 py-1.5 text-label-md transition-colors',
                        'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary',
                        isSelected
                          ? 'border-primary bg-surface-container text-primary'
                          : 'border-outline-variant text-on-surface-variant hover:bg-surface-low',
                      )}
                    >
                      <input type="checkbox" value={industry} className="sr-only" {...register('industries')} />
                      {isSelected && <Check className="size-3.5" aria-hidden="true" />}
                      {industry}
                    </label>
                  )
                })}
              </div>
              {errors.industries && <p className="text-body-sm text-error">{errors.industries.message}</p>}
            </fieldset>

            <FormField
              label="Tax registration number (NTN)"
              htmlFor="taxNumber"
              required
              hint="Your FBR National Tax Number, used for verification and tax-compliant invoices."
              error={errors.taxNumber?.message}
              className="md:max-w-sm"
            >
              <TextInput
                id="taxNumber"
                placeholder="e.g. 4219876-3"
                mono
                hasError={!!errors.taxNumber}
                {...register('taxNumber')}
              />
            </FormField>
          </FormSection>

          <div className="flex flex-col-reverse items-stretch justify-between gap-4 border-t border-outline-variant pt-6 sm:flex-row sm:items-center">
            <Button variant="secondary" size="lg" onClick={handleBack} leftIcon={<ArrowLeft className="size-4" aria-hidden="true" />}>
              Back to Step 1
            </Button>
            <Button type="submit" size="lg" rightIcon={<ArrowRight className="size-4" aria-hidden="true" />}>
              Review Registration
            </Button>
          </div>
        </form>
      </Card>
    </RegistrationLayout>
  )
}

/** A titled group of fields inside the step 2 form. */
function FormSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="border-b border-outline-variant pb-2 font-display text-title-lg text-on-surface">{title}</h2>
      {children}
    </section>
  )
}
