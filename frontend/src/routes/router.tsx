import { createBrowserRouter, Outlet } from 'react-router'
import { ComingSoonModulePage } from '@/features/company/ComingSoonModulePage'
import { CompanyLayout } from '@/features/company/CompanyLayout'
import { COMPANY_CRUMB } from '@/features/company/companyNav'
import { CatalogSettingsPage } from '@/features/company/catalog/CatalogSettingsPage'
import { DocumentSettingsPage } from '@/features/company/documents/DocumentSettingsPage'
import { TestLabelPage } from '@/features/company/documents/TestLabelPage'
import { CompanyDashboardPage } from '@/features/company/dashboard/CompanyDashboardPage'
import { FacilitiesPage } from '@/features/company/facilities/FacilitiesPage'
import { FacilityDetailsPage } from '@/features/company/facilities/FacilityDetailsPage'
import { LocationLabelsPage } from '@/features/company/locations/LocationLabelsPage'
import { LocationsPage } from '@/features/company/locations/LocationsPage'
import { CompanyProfilePage } from '@/features/company/profile/CompanyProfilePage'
import { CompanyRolesPage } from '@/features/company/roles/CompanyRolesPage'
import { BusinessRulesPage } from '@/features/company/rules/BusinessRulesPage'
import { StaffPage } from '@/features/company/staff/StaffPage'
import { CompanyLoginPage } from '@/features/auth/pages/CompanyLoginPage'
import { ForgotPasswordPage } from '@/features/auth/pages/ForgotPasswordPage'
import { ResetPasswordPage } from '@/features/auth/pages/ResetPasswordPage'
import { SuperAdminLoginPage } from '@/features/auth/pages/SuperAdminLoginPage'
import { EnvironmentSelectionPage } from '@/features/environment/EnvironmentSelectionPage'
import { LandingPage } from '@/features/landing/LandingPage'
import { NotFoundPage } from '@/features/placeholder/NotFoundPage'
import { CompanyProfileStepPage } from '@/features/registration/pages/CompanyProfileStepPage'
import { OperationsStepPage } from '@/features/registration/pages/OperationsStepPage'
import { RegistrationReviewPage } from '@/features/registration/pages/RegistrationReviewPage'
import { RegistrationSuccessPage } from '@/features/registration/pages/RegistrationSuccessPage'
import { RegistrationProvider } from '@/features/registration/RegistrationProvider'
import { CompaniesPage } from '@/features/super-admin/companies/CompaniesPage'
import { CompanyDetailsPage } from '@/features/super-admin/companies/CompanyDetailsPage'
import { CompanyFormPage } from '@/features/super-admin/companies/CompanyFormPage'
import { PlatformUsersPage } from '@/features/super-admin/access/PlatformUsersPage'
import { RolesPage } from '@/features/super-admin/access/RolesPage'
import { InvoicePrintPage } from '@/features/super-admin/billing/InvoicePrintPage'
import { InvoicesPage } from '@/features/super-admin/billing/InvoicesPage'
import { NotificationsPage } from '@/features/notifications/NotificationsPage'
import { PlansPage } from '@/features/super-admin/plans/PlansPage'
import { SubscriptionsPage } from '@/features/super-admin/subscriptions/SubscriptionsPage'
import { TransactionsPage } from '@/features/super-admin/transactions/TransactionsPage'
import { SuperAdminDashboardPage } from '@/features/super-admin/dashboard/SuperAdminDashboardPage'
import { SuperAdminLayout } from '@/features/super-admin/SuperAdminLayout'
import { SUPER_ADMIN_CRUMB } from '@/features/super-admin/superAdminNav'
import { companyNotificationService } from '@/services/company/companyNotificationService'
import { notificationService } from '@/services/platform/notificationService'
import { RequireEnvironment, RequirePermission, RequireRole } from './guards'
import { COMING_SOON_MODULES } from './comingSoonModules'
import { PATHS } from './paths'

/**
 * All application routes.
 *
 * Expected Set 01 flow:
 *   Landing -> Environment -> Login or Registration (Step 1 -> Step 2 -> Review -> Submitted)
 * Set 02: Super Admin portal under /super-admin/... (SuperAdminLayout + permission guards).
 * Set 03: Company Admin portal under /app/... (CompanyLayout + company permission guards).
 */
export const router = createBrowserRouter([
  { path: PATHS.home, element: <LandingPage /> },
  { path: PATHS.environment, element: <EnvironmentSelectionPage /> },

  // Opened from an email link, possibly in a new tab, so it doesn't require a chosen environment.
  { path: PATHS.resetPassword, element: <ResetPasswordPage /> },

  // Pages that need an environment to be selected first.
  {
    element: <RequireEnvironment />,
    children: [
      { path: PATHS.superAdminLogin, element: <SuperAdminLoginPage /> },
      { path: PATHS.companyLogin, element: <CompanyLoginPage /> },
      { path: PATHS.forgotPassword, element: <ForgotPasswordPage /> },
      {
        // One provider for all registration steps, so answers are shared between them.
        element: (
          <RegistrationProvider>
            <Outlet />
          </RegistrationProvider>
        ),
        children: [
          { path: PATHS.registerProfile, element: <CompanyProfileStepPage /> },
          { path: PATHS.registerOperations, element: <OperationsStepPage /> },
          { path: PATHS.registerReview, element: <RegistrationReviewPage /> },
          { path: PATHS.registerSuccess, element: <RegistrationSuccessPage /> },
        ],
      },

      // Set 02 – Super Admin portal. Every page shares the same sidebar/top bar (SuperAdminLayout).
      // RequirePermission hides pages the user's platform role doesn't include.
      {
        element: <RequireRole roles={['super_admin']} />,
        children: [
          {
            element: <SuperAdminLayout />,
            children: [
              { path: PATHS.superAdminDashboard, element: <SuperAdminDashboardPage /> },
              {
                element: <RequirePermission module="companies" />,
                children: [
                  { path: PATHS.superAdminCompanies, element: <CompaniesPage /> },
                  { path: PATHS.superAdminCompanyDetails, element: <CompanyDetailsPage /> },
                ],
              },
              {
                element: <RequirePermission module="companies" action="create" />,
                children: [{ path: PATHS.superAdminCompanyNew, element: <CompanyFormPage /> }],
              },
              {
                element: <RequirePermission module="companies" action="update" />,
                children: [{ path: PATHS.superAdminCompanyEdit, element: <CompanyFormPage /> }],
              },
              {
                element: <RequirePermission module="subscriptions" />,
                children: [{ path: PATHS.superAdminSubscriptions, element: <SubscriptionsPage /> }],
              },
              {
                element: <RequirePermission module="plans" />,
                children: [{ path: PATHS.superAdminPlans, element: <PlansPage /> }],
              },
              {
                element: <RequirePermission module="billing" />,
                children: [
                  { path: PATHS.superAdminBilling, element: <InvoicesPage /> },
                  { path: PATHS.superAdminInvoicePrint, element: <InvoicePrintPage /> },
                ],
              },
              {
                element: <RequirePermission module="transactions" />,
                children: [{ path: PATHS.superAdminTransactions, element: <TransactionsPage /> }],
              },
              {
                element: <RequirePermission module="platform_users" />,
                children: [{ path: PATHS.superAdminUsers, element: <PlatformUsersPage /> }],
              },
              {
                element: <RequirePermission module="roles" />,
                children: [{ path: PATHS.superAdminRoles, element: <RolesPage /> }],
              },
              {
                path: PATHS.superAdminNotifications,
                element: <NotificationsPage source={notificationService} homeCrumb={SUPER_ADMIN_CRUMB} />,
              },
            ],
          },
        ],
      },

      // Set 03 – Company Admin portal. Every page works on the signed-in user's own company only
      // (the backend takes the company from the login token). RequirePermission checks the user's company role.
      {
        element: <RequireRole roles={['company_admin']} />,
        children: [
          {
            element: <CompanyLayout />,
            children: [
              { path: PATHS.companyDashboard, element: <CompanyDashboardPage /> },
              {
                element: <RequirePermission module="settings" />,
                children: [
                  { path: PATHS.companyProfile, element: <CompanyProfilePage /> },
                  { path: PATHS.companyCatalogSettings, element: <CatalogSettingsPage /> },
                  { path: PATHS.companyRules, element: <BusinessRulesPage /> },
                  { path: PATHS.companyDocumentSettings, element: <DocumentSettingsPage /> },
                  { path: PATHS.companyTestLabel, element: <TestLabelPage /> },
                ],
              },
              {
                element: <RequirePermission module="warehouses" />,
                children: [
                  { path: PATHS.companyFacilities, element: <FacilitiesPage /> },
                  { path: PATHS.companyFacilityDetails, element: <FacilityDetailsPage /> },
                  { path: PATHS.companyLocations, element: <LocationsPage /> },
                  { path: PATHS.companyLocationLabels, element: <LocationLabelsPage /> },
                ],
              },
              {
                element: <RequirePermission module="staff" />,
                children: [
                  { path: PATHS.companyStaff, element: <StaffPage /> },
                  { path: PATHS.companyRoles, element: <CompanyRolesPage /> },
                ],
              },
              {
                path: PATHS.companyNotifications,
                element: <NotificationsPage source={companyNotificationService} homeCrumb={COMPANY_CRUMB} />,
              },

              // Modules built in later sets.
              ...COMING_SOON_MODULES.map((module) => ({
                element: <RequirePermission module={module.module} />,
                children: [
                  {
                    path: module.path,
                    element: <ComingSoonModulePage title={module.title} set={module.set} description={module.description} />,
                  },
                ],
              })),
            ],
          },
        ],
      },
    ],
  },

  { path: '*', element: <NotFoundPage /> },
])
