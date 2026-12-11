import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router'
import { ArrowRight, Globe, Mail, Phone } from 'lucide-react'
import { FormField } from '@/components/form/FormField'
import { SelectInput } from '@/components/form/SelectInput'
import { TextInput } from '@/components/form/TextInput'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { PATHS } from '@/routes/paths'
import { cn } from '@/utils/cn'
import { RegistrationLayout } from '../components/RegistrationLayout'
import { BUSINESS_TYPES, COUNTRY_OPTIONS } from '../registrationOptions'
import { companyProfileSchema, type CompanyProfileValues } from '../registrationSchemas'
import { useRegistration } from '../useRegistration'

/**
 * Screen 7 – Company Registration, Step 1 (Company profile)
 * Starts empty, or with the saved draft when the user comes back to edit.
 */
const EMPTY_PROFILE: CompanyProfileValues = {
  companyName: '',
  businessType: 'distributor',
  businessEmail: '',
  contactNumber: '',
  country: 'Pakistan',
  city: '',
  website: '',
}

export function CompanyProfileStepPage() {
  const navigate = useNavigate()
  const { draft, saveProfile } = useRegistration()

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<CompanyProfileValues>({
    resolver: zodResolver(companyProfileSchema),
    defaultValues: draft.profile ?? EMPTY_PROFILE,
  })

  // useWatch re-renders when the value changes, so the selected card is highlighted.
  const selectedType = useWatch({ control, name: 'businessType' })

  function onSubmit(values: CompanyProfileValues) {
    saveProfile(values)
    navigate(PATHS.registerOperations)
  }

  return (
    <RegistrationLayout
      currentStep={1}
      title="Register your company"
      description="Tell us your company's legal identity and main contact details to set up your workspace."
    >
      <Card>
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-6">
          <FormField
            label="Company legal name"
            htmlFor="companyName"
            required
            hint="Shown on purchase orders, invoices and your company portal."
            error={errors.companyName?.message}
          >
            <TextInput
              id="companyName"
              placeholder="e.g. Al-Noor Distributors (Pvt.) Ltd."
              autoComplete="organization"
              hasError={!!errors.companyName}
              {...register('companyName')}
            />
          </FormField>

          {/* Business type: radio buttons styled as selectable cards */}
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1 text-label-md text-on-surface">
              Primary business type <span className="text-error">*</span>
            </legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
              {BUSINESS_TYPES.map(({ value, label, icon: Icon }) => (
                <label
                  key={value}
                  className={cn(
                    'flex cursor-pointer flex-col items-center gap-2 rounded-md border p-4 text-center transition-colors',
                    'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary',
                    selectedType === value
                      ? 'border-primary bg-surface-container text-primary'
                      : 'border-outline-variant text-on-surface-variant hover:bg-surface-low',
                  )}
                >
                  <input type="radio" value={value} className="sr-only" {...register('businessType')} />
                  <Icon className="size-5" aria-hidden="true" />
                  <span className="text-label-md">{label}</span>
                </label>
              ))}
            </div>
            {errors.businessType && <p className="text-body-sm text-error">{errors.businessType.message}</p>}
          </fieldset>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <FormField
              label="Business email"
              htmlFor="businessEmail"
              required
              hint="Your official company email, used for verification."
              error={errors.businessEmail?.message}
            >
              <TextInput
                id="businessEmail"
                type="email"
                autoComplete="email"
                placeholder="operations@company.pk"
                leftIcon={Mail}
                hasError={!!errors.businessEmail}
                {...register('businessEmail')}
              />
            </FormField>

            <FormField
              label="Contact number"
              htmlFor="contactNumber"
              required
              hint="Include the country code for verification calls."
              error={errors.contactNumber?.message}
            >
              <TextInput
                id="contactNumber"
                type="tel"
                autoComplete="tel"
                placeholder="+92 300 1234567"
                leftIcon={Phone}
                hasError={!!errors.contactNumber}
                {...register('contactNumber')}
              />
            </FormField>

            <FormField label="Country" htmlFor="country" required error={errors.country?.message}>
              <SelectInput
                id="country"
                options={COUNTRY_OPTIONS}
                placeholder="Select country"
                hasError={!!errors.country}
                {...register('country')}
              />
            </FormField>

            <FormField label="City" htmlFor="city" required error={errors.city?.message}>
              <TextInput
                id="city"
                placeholder="e.g. Lahore"
                autoComplete="address-level2"
                hasError={!!errors.city}
                {...register('city')}
              />
            </FormField>
          </div>

          <FormField
            label="Company website or social media link"
            htmlFor="website"
            hint="Optional. Helps our team verify your business faster."
            error={errors.website?.message}
          >
            <TextInput
              id="website"
              type="url"
              placeholder="https://www.yourcompany.pk"
              leftIcon={Globe}
              hasError={!!errors.website}
              {...register('website')}
            />
          </FormField>

          <div className="flex flex-col-reverse items-stretch justify-between gap-4 border-t border-outline-variant pt-6 sm:flex-row sm:items-center">
            <Link to={PATHS.companyLogin} className="text-center text-label-md text-primary hover:underline">
              Already registered? Sign In
            </Link>
            <Button type="submit" size="lg" rightIcon={<ArrowRight className="size-4" aria-hidden="true" />}>
              Continue to Operational Details
            </Button>
          </div>
        </form>
      </Card>
    </RegistrationLayout>
  )
}
