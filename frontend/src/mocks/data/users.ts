import type { AuthUser } from '@/types/auth'
import type { EnvironmentId } from '@/types/environment'

/**
 * Mock sign-in accounts for local development only.
 * Platform staff profiles (role, status) live in platformUsers.ts; this file only
 * holds the test passwords.
 * These passwords are fake test values; real passwords are checked by the backend.
 *
 * Demo logins (also shown on the login screens in Sandbox):
 *   Super Admin    sysadmin@stockpulse.pk          / Admin@123456!
 *   Billing Ops    billing@stockpulse.pk           / Billing@123456!  (limited permissions)
 *   Onboarding     onboarding@stockpulse.pk        / Onboard@123456!  (limited permissions)
 *   Company Admin  demo-traders + owner@demotraders.pk / Demo@123456!   (Sandbox)
 *   Company Admin  al-noor-distributors + owner@alnoor.pk / Owner@123456! (Production)
 *   Warehouse Mgr  al-noor-distributors + amna.tariq@alnoor.pk / Manager@123456! (Production;
 *                  limited role, sees only WH-LHE-01 – for testing company permissions)
 *
 * Company staff sign in with these accounts, but their role, warehouses and status
 * come from the company's staff list (Set 03 → Staff), not from this file.
 */
export interface MockUser extends AuthUser {
  password: string
  /** Environments in which this account exists. */
  environments: EnvironmentId[]
  /** Company slug used on the company login screen. */
  companySlug?: string
}

export const mockUsers: MockUser[] = [
  {
    id: 'usr-sa-001',
    fullName: 'Ayesha Siddiqui',
    email: 'sysadmin@stockpulse.pk',
    password: 'Admin@123456!',
    role: 'super_admin',
    environments: ['sandbox', 'production'],
  },
  {
    id: 'usr-sa-002',
    fullName: 'Usman Tariq',
    email: 'billing@stockpulse.pk',
    password: 'Billing@123456!',
    role: 'super_admin',
    environments: ['sandbox', 'production'],
  },
  {
    id: 'usr-sa-003',
    fullName: 'Fatima Malik',
    email: 'onboarding@stockpulse.pk',
    password: 'Onboard@123456!',
    role: 'super_admin',
    environments: ['sandbox', 'production'],
  },
  {
    id: 'usr-ca-001',
    fullName: 'Bilal Ahmed',
    email: 'owner@alnoor.pk',
    password: 'Owner@123456!',
    role: 'company_admin',
    companyId: 'cmp-001',
    companyName: 'Al-Noor Distributors (Pvt.) Ltd.',
    companySlug: 'al-noor-distributors',
    environments: ['production'],
  },
  {
    id: 'usr-ca-001-wm',
    fullName: 'Amna Tariq',
    email: 'amna.tariq@alnoor.pk',
    password: 'Manager@123456!',
    role: 'company_admin',
    companyId: 'cmp-001',
    companyName: 'Al-Noor Distributors (Pvt.) Ltd.',
    companySlug: 'al-noor-distributors',
    environments: ['production'],
  },
  {
    id: 'usr-ca-002',
    fullName: 'Hamza Qureshi',
    email: 'owner@indus-pharma.pk',
    password: 'Owner@123456!',
    role: 'company_admin',
    companyId: 'cmp-002',
    companyName: 'Indus Pharma Traders',
    companySlug: 'indus-pharma',
    environments: ['production'],
  },
  {
    id: 'usr-ca-demo',
    fullName: 'Sara Khan',
    email: 'owner@demotraders.pk',
    password: 'Demo@123456!',
    role: 'company_admin',
    companyId: 'cmp-demo',
    companyName: 'Demo Traders (Sandbox)',
    companySlug: 'demo-traders',
    environments: ['sandbox'],
  },
]

/** Credentials shown as a hint on the login screens, but only in Sandbox. */
export const SANDBOX_DEMO_CREDENTIALS = {
  superAdmin: { email: 'sysadmin@stockpulse.pk', password: 'Admin@123456!' },
  companyAdmin: {
    companyIdentifier: 'demo-traders',
    email: 'owner@demotraders.pk',
    password: 'Demo@123456!',
  },
}
