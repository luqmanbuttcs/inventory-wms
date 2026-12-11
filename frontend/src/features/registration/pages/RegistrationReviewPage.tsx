import { useState, type ReactNode } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { ArrowLeft, Building2, CheckCircle2, Pencil, Warehouse, type LucideIcon } from 'lucide-react'
import { Checkbox } from '@/components/form/Checkbox'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { useEnvironment } from '@/hooks/useEnvironment'
import { useToast } from '@/hooks/useToast'
import { PATHS } from '@/routes/paths'
import { getErrorMessage } from '@/services/api/apiError'
import { registrationService } from '@/services/registrationService'
import { RegistrationLayout } from '../components/RegistrationLayout'
import { businessTypeLabel, labelFor, SKU_RANGE_OPTIONS, STAFF_RANGE_OPTIONS } from '../registrationOptions'
import { companyProfileSchema, operationsSchema } from '../registrationSchemas'
import { useRegistration } from '../useRegistration'

/**
 * Screen 9 – Registration Review
 * Shows everything entered in steps 1 and 2. Each section has an Edit button
 * that goes back to that step (answers are kept). Terms must be accepted to submit.
 */
export function RegistrationReviewPage() {
  const navigate = useNavigate()
  const toast = useToast()
  const { environment } = useEnvironment()
  const { draft, result, completeRegistration } = useRegistration()
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [showTermsError, setShowTermsError] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const { profile, operations } = draft

  // Just submitted: the draft has been cleared, so show the confirmation screen.
  if (!profile && result) {
    return <Navigate to={PATHS.registerSuccess} replace />
  }

  // Both steps must be complete and valid; otherwise send the user to the step that needs work.
  if (!profile || !companyProfileSchema.safeParse(profile).success) {
    return <Navigate to={PATHS.registerProfile} replace />
  }
  if (!operations || !operationsSchema.safeParse(operations).success) {
    return <Navigate to={PATHS.registerOperations} replace />
  }

  async function handleSubmit() {
    if (!acceptedTerms) {
      setShowTermsError(true)
      return
    }
    if (!environment || !profile || !operations) return

    setIsSubmitting(true)
    setSubmitError(null)
    try {
      const result = await registrationService.submitCompanyRegistration(
        { profile, operations, acceptedTerms },
        environment.id,
      )
      completeRegistration(result)
      toast.success('Your application has been submitted for review.', 'Registration submitted')
      navigate(PATHS.registerSuccess, { replace: true })
    } catch (error) {
      setSubmitError(getErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <RegistrationLayout
      currentStep={3}
      title="Review company application"
      description={`Check all details before submitting your company for ${environment?.label ?? ''} verification.`}
    >
      <ReviewSection icon={Building2} title="Company Profile" editPath={PATHS.registerProfile}>
        <ReviewItem label="Company legal name" value={profile.companyName} />
        <ReviewItem label="Business type" value={businessTypeLabel(profile.businessType)} />
        <ReviewItem label="Business email" value={profile.businessEmail} />
        <ReviewItem label="Contact number" value={profile.contactNumber} mono />
        <ReviewItem label="Location" value={`${profile.city}, ${profile.country}`} />
        <ReviewItem label="Website" value={profile.website || 'Not provided'} />
      </ReviewSection>

      <ReviewSection icon={Warehouse} title="Operations, Owner & Compliance" editPath={PATHS.registerOperations}>
        <ReviewItem label="Headquarters address" value={operations.address} wide />
        <ReviewItem label="Tax registration (NTN)" value={operations.taxNumber} mono />
        <ReviewItem label="Primary account owner" value={`${operations.ownerName} (${operations.ownerTitle})`} />
        <ReviewItem label="Owner email" value={operations.ownerEmail} />
        <ReviewItem label="Industries served" value={operations.industries.join(', ')} />
        <ReviewItem
          label="Warehouses & branches"
          value={`${operations.warehouseCount} warehouses, ${operations.branchCount} branches`}
        />
        <ReviewItem label="Staff count" value={labelFor(STAFF_RANGE_OPTIONS, operations.staffRange)} />
        <ReviewItem label="Estimated SKU volume" value={labelFor(SKU_RANGE_OPTIONS, operations.skuRange)} />
        <div className="flex flex-col gap-1">
          <dt className="text-label-md text-on-surface-variant">Company logo</dt>
          <dd>
            {operations.logoDataUrl ? (
              <img
                src={operations.logoDataUrl}
                alt="Company logo"
                className="size-14 rounded-md border border-outline-variant object-contain"
              />
            ) : (
              <span className="text-body-md text-on-surface">Not uploaded</span>
            )}
          </dd>
        </div>
      </ReviewSection>

      <Card className="flex flex-col gap-6">
        {submitError && <Alert variant="error">{submitError}</Alert>}

        <div className="flex flex-col gap-1">
          <Checkbox
            checked={acceptedTerms}
            onChange={(event) => {
              setAcceptedTerms(event.target.checked)
              if (event.target.checked) setShowTermsError(false)
            }}
            label={
              <>
                I confirm that I am authorised to register <strong>{profile.companyName}</strong> and agree to the{' '}
                <a href="#terms" className="text-primary underline">
                  Terms of Service
                </a>
                ,{' '}
                <a href="#privacy" className="text-primary underline">
                  Data Processing Agreement
                </a>{' '}
                and{' '}
                <a href="#environments" className="text-primary underline">
                  Environment Policy
                </a>
                .
              </>
            }
          />
          {showTermsError && (
            <p role="alert" className="pl-6 text-body-sm text-error">
              Please accept the terms to submit your application.
            </p>
          )}
        </div>

        <div className="flex flex-col-reverse items-stretch justify-between gap-4 border-t border-outline-variant pt-6 sm:flex-row sm:items-center">
          <Button
            variant="secondary"
            size="lg"
            onClick={() => navigate(PATHS.registerOperations)}
            leftIcon={<ArrowLeft className="size-4" aria-hidden="true" />}
          >
            Back to Step 2
          </Button>
          <Button
            size="lg"
            onClick={handleSubmit}
            isLoading={isSubmitting}
            leftIcon={<CheckCircle2 className="size-4" aria-hidden="true" />}
          >
            {isSubmitting ? 'Submitting...' : 'Submit Company Registration'}
          </Button>
        </div>
      </Card>
    </RegistrationLayout>
  )
}

/** A card with a title, an Edit link and a list of label/value pairs. */
function ReviewSection({
  icon: Icon,
  title,
  editPath,
  children,
}: {
  icon: LucideIcon
  title: string
  editPath: string
  children: ReactNode
}) {
  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4 border-b border-outline-variant pb-4">
        <h2 className="flex items-center gap-2 font-display text-title-lg text-on-surface">
          <Icon className="size-5 text-primary" aria-hidden="true" />
          {title}
        </h2>
        <Link
          to={editPath}
          className="inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-label-md text-primary hover:bg-surface-container"
        >
          <Pencil className="size-3.5" aria-hidden="true" />
          Edit
        </Link>
      </div>
      <dl className="grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2">{children}</dl>
    </Card>
  )
}

function ReviewItem({ label, value, mono, wide }: { label: string; value: string; mono?: boolean; wide?: boolean }) {
  return (
    <div className={`flex flex-col gap-1 ${wide ? 'sm:col-span-2' : ''}`}>
      <dt className="text-label-md text-on-surface-variant">{label}</dt>
      <dd className={`break-words text-on-surface ${mono ? 'font-mono text-mono-md' : 'text-body-md'}`}>{value}</dd>
    </div>
  )
}
