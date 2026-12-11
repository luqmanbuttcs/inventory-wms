import { USE_MOCK_API } from '@/config/app'
import { simulateNetworkDelay } from '@/mocks/mockServer'
import { getPlatformStore, logActivity, nextCompanyCode, saveStore } from '@/mocks/platformStore'
import type { EnvironmentId } from '@/types/environment'
import type { CompanyRegistrationRequest, CompanyRegistrationResult } from '@/types/registration'
import { slugify } from '@/utils/slug'
import { ApiError } from './api/apiError'
import { http } from './api/httpClient'

/**
 * Company registration service (Set 01, screens 7-10).
 * A submitted application waits for Super Admin approval (Set 02).
 */

/** Builds a reference like "APP-2026-48213-PRD" (PRD = Production, SBX = Sandbox). */
function createReferenceNumber(environment: EnvironmentId): string {
  const year = new Date().getFullYear()
  const random = Math.floor(10000 + Math.random() * 90000)
  const suffix = environment === 'production' ? 'PRD' : 'SBX'
  return `APP-${year}-${random}-${suffix}`
}

export const registrationService = {
  async submitCompanyRegistration(
    request: CompanyRegistrationRequest,
    environment: EnvironmentId,
  ): Promise<CompanyRegistrationResult> {
    if (!USE_MOCK_API) {
      return http.post<CompanyRegistrationResult>('/registrations', request)
    }

    await simulateNetworkDelay(900)

    if (!request.acceptedTerms) {
      throw new ApiError('You must accept the terms before submitting.', 400, 'TERMS_NOT_ACCEPTED')
    }

    // Example server-side check: company names must be unique in an environment.
    const store = getPlatformStore(environment)
    const nameTaken = store.companies.some(
      (company) => company.name.toLowerCase() === request.profile.companyName.trim().toLowerCase(),
    )
    if (nameTaken) {
      throw new ApiError('A company with this name is already registered. Please sign in instead.', 409, 'DUPLICATE')
    }

    // The application appears in the Super Admin's company list as "pending" (Set 02).
    const referenceNumber = createReferenceNumber(environment)
    const { profile, operations } = request
    const companyId = `cmp-${Date.now()}`
    let slug = slugify(profile.companyName) || 'company'
    if (store.companies.some((company) => company.slug === slug)) slug = `${slug}-${companyId.slice(-4)}`

    store.companies.unshift({
      id: companyId,
      code: nextCompanyCode(store),
      slug,
      name: profile.companyName.trim(),
      businessType: profile.businessType,
      status: 'pending',
      environment,
      email: profile.businessEmail,
      phone: profile.contactNumber,
      website: profile.website,
      address: operations.address,
      city: profile.city,
      province: '',
      country: profile.country,
      taxNumber: operations.taxNumber,
      owner: { fullName: operations.ownerName, title: operations.ownerTitle, email: operations.ownerEmail, phone: profile.contactNumber },
      planId: 'plan-free',
      branchCount: operations.branchCount,
      staffCount: 1,
      productCount: 0,
      warehouses: [],
      registeredAt: new Date().toISOString(),
      applicationReference: referenceNumber,
    })
    store.subscriptions.push({
      id: `sub-${companyId}`,
      companyId,
      planId: 'plan-free',
      billingCycle: 'monthly',
      amount: 0,
      startDate: new Date().toISOString(),
      renewalDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'trial',
      autoRenew: false,
    })
    logActivity(store, {
      companyId,
      message: `${profile.companyName} submitted a registration (${referenceNumber})`,
      actor: 'Self-service registration',
      kind: 'company',
    })
    store.notifications.unshift({
      id: `ntf-reg-${companyId}`,
      title: 'Registration awaiting verification',
      message: `${profile.companyName} (${profile.city}) needs NTN and document review.`,
      createdAt: new Date().toISOString(),
      isRead: false,
      link: `/super-admin/companies/${companyId}`,
    })
    saveStore(environment)

    return {
      referenceNumber,
      status: 'pending_verification',
      submittedAt: new Date().toISOString(),
      companyName: request.profile.companyName,
      ownerEmail: request.operations.ownerEmail,
      taxNumber: request.operations.taxNumber,
      warehouseCount: request.operations.warehouseCount,
    }
  },
}
