/**
 * Company registration data. The form is split over two steps, then reviewed
 * and submitted as one application.
 */

export type BusinessType = 'wholesaler' | 'distributor' | 'retailer' | 'manufacturer' | 'logistics'

/** Step 1: Company profile. */
export interface CompanyProfileStep {
  companyName: string
  businessType: BusinessType
  businessEmail: string
  contactNumber: string
  country: string
  city: string
  website: string
}

/** Step 2: Operations, owner and compliance. */
export interface OperationsStep {
  address: string
  /** Logo stored as a data URL (base64) so it can be previewed and kept between steps. */
  logoDataUrl: string
  logoFileName: string
  ownerName: string
  ownerTitle: string
  ownerEmail: string
  warehouseCount: number
  branchCount: number
  staffRange: string
  skuRange: string
  industries: string[]
  /** Pakistan: NTN (National Tax Number). */
  taxNumber: string
}

/** Everything sent to the API on submit. */
export interface CompanyRegistrationRequest {
  profile: CompanyProfileStep
  operations: OperationsStep
  acceptedTerms: boolean
}

export type ApplicationStatus = 'pending_verification' | 'approved' | 'rejected'

/** What the API returns after a successful submission. */
export interface CompanyRegistrationResult {
  referenceNumber: string
  status: ApplicationStatus
  submittedAt: string
  companyName: string
  ownerEmail: string
  taxNumber: string
  warehouseCount: number
}
