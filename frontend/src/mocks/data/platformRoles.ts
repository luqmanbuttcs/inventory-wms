import { fullAccessMatrix } from '@/types/permissions'
import type { PlatformRole } from '@/types/platform'

/** Built-in and example roles for StockPulse's own staff. */
export const seedPlatformRoles: PlatformRole[] = [
  {
    id: 'role-super-admin',
    name: 'Super Admin',
    description: 'Full platform authority across all modules and settings.',
    isSystem: true,
    permissions: fullAccessMatrix(),
  },
  {
    id: 'role-billing',
    name: 'Billing Operations',
    description: 'Subscriptions, invoices, refunds and financial exports.',
    isSystem: false,
    permissions: {
      companies: ['view'],
      subscriptions: ['view', 'export'],
      plans: ['view'],
      billing: ['view', 'create', 'update', 'export', 'manage'],
      transactions: ['view', 'export', 'manage'],
    },
  },
  {
    id: 'role-onboarding',
    name: 'Onboarding Specialist',
    description: 'Company verification, approvals and tenant set-up.',
    isSystem: false,
    permissions: {
      companies: ['view', 'create', 'update', 'approve', 'manage'],
      subscriptions: ['view'],
      plans: ['view'],
    },
  },
  {
    id: 'role-auditor',
    name: 'Security Auditor',
    description: 'Read-only access to users, roles and financial records.',
    isSystem: false,
    permissions: {
      companies: ['view'],
      subscriptions: ['view'],
      plans: ['view'],
      billing: ['view', 'export'],
      transactions: ['view', 'export'],
      platform_users: ['view'],
      roles: ['view'],
    },
  },
  {
    id: 'role-support',
    name: 'Support Agent',
    description: 'Looks up companies and subscriptions to answer tenant questions.',
    isSystem: false,
    permissions: {
      companies: ['view'],
      subscriptions: ['view'],
    },
  },
]
