import type { PlatformUser } from '@/types/platform'

/**
 * StockPulse's own staff. Their sign-in passwords live in users.ts (mock only);
 * a newly added user is "invited" and has no password until they accept the invite.
 */
export const seedPlatformUsers: PlatformUser[] = [
  {
    id: 'usr-sa-001',
    fullName: 'Ayesha Siddiqui',
    email: 'sysadmin@stockpulse.pk',
    phone: '+92 300 1112233',
    roleId: 'role-super-admin',
    status: 'active',
    lastLoginAt: '2026-12-11T09:14:00+05:00',
    createdAt: '2024-11-01T10:00:00+05:00',
  },
  {
    id: 'usr-sa-006',
    fullName: 'Omar Farooq',
    email: 'omar.farooq@stockpulse.pk',
    phone: '+92 321 4455667',
    roleId: 'role-super-admin',
    status: 'active',
    lastLoginAt: '2026-12-10T18:02:00+05:00',
    createdAt: '2024-11-01T10:05:00+05:00',
  },
  {
    id: 'usr-sa-002',
    fullName: 'Usman Tariq',
    email: 'billing@stockpulse.pk',
    phone: '+92 333 7788990',
    roleId: 'role-billing',
    status: 'active',
    lastLoginAt: '2026-12-11T08:40:00+05:00',
    createdAt: '2025-01-15T09:30:00+05:00',
  },
  {
    id: 'usr-sa-003',
    fullName: 'Fatima Malik',
    email: 'onboarding@stockpulse.pk',
    phone: '+92 345 2233445',
    roleId: 'role-onboarding',
    status: 'active',
    lastLoginAt: '2026-12-10T17:05:00+05:00',
    createdAt: '2025-02-01T11:00:00+05:00',
  },
  {
    id: 'usr-sa-005',
    fullName: 'Zainab Ali',
    email: 'support@stockpulse.pk',
    phone: '+92 312 9988776',
    roleId: 'role-support',
    status: 'active',
    lastLoginAt: '2026-12-09T12:20:00+05:00',
    createdAt: '2025-06-20T10:00:00+05:00',
  },
  {
    id: 'usr-sa-004',
    fullName: 'Hassan Raza',
    email: 'auditor@stockpulse.pk',
    phone: '+92 301 5566778',
    roleId: 'role-auditor',
    status: 'deactivated',
    lastLoginAt: '2026-11-19T11:30:00+05:00',
    createdAt: '2025-04-10T09:00:00+05:00',
  },
]
