import { createBrowserRouter, Outlet } from 'react-router'
import { CompanyLoginPage } from '@/features/auth/pages/CompanyLoginPage'
import { ForgotPasswordPage } from '@/features/auth/pages/ForgotPasswordPage'
import { ResetPasswordPage } from '@/features/auth/pages/ResetPasswordPage'
import { SuperAdminLoginPage } from '@/features/auth/pages/SuperAdminLoginPage'
import { EnvironmentSelectionPage } from '@/features/environment/EnvironmentSelectionPage'
import { LandingPage } from '@/features/landing/LandingPage'
import { ComingSoonDashboardPage } from '@/features/placeholder/ComingSoonDashboardPage'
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
import { NotificationsPage } from '@/features/super-admin/NotificationsPage'
import { PlansPage } from '@/features/super-admin/plans/PlansPage'
import { SubscriptionsPage } from '@/features/super-admin/subscriptions/SubscriptionsPage'
import { TransactionsPage } from '@/features/super-admin/transactions/TransactionsPage'
import { SuperAdminDashboardPage } from '@/features/super-admin/dashboard/SuperAdminDashboardPage'
import { SuperAdminLayout } from '@/features/super-admin/SuperAdminLayout'
import { RequireEnvironment, RequirePermission, RequireRole } from './guards'
import { PATHS } from './paths'

/**
 * All application routes.
 *
 * Expected Set 01 flow:
 *   Landing -> Environment -> Login or Registration (Step 1 -> Step 2 -> Review -> Submitted)
 * Set 02: Super Admin portal under /super-admin/... (SuperAdminLayout + permission guards).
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
              { path: PATHS.superAdminNotifications, element: <NotificationsPage /> },
            ],
          },
        ],
      },

      // Company workspace (placeholder until Set 03).
      {
        element: <RequireRole roles={['company_admin']} />,
        children: [
          {
            path: PATHS.companyDashboard,
            element: <ComingSoonDashboardPage area="Company Workspace" nextSet="Set 03" />,
          },
        ],
      },
    ],
  },

  { path: '*', element: <NotFoundPage /> },
])
