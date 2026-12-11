import { USE_MOCK_API } from '@/config/app'
import { currentActorName, matchesSearch, paginate, requirePermission, simulateNetworkDelay } from '@/mocks/mockServer'
import { COMPANY_ADMIN_ROLE_ID } from '@/mocks/data/workspaceSeed'
import { currentStaff, facilityLabel, visibleStaff } from '@/mocks/workspaceQueries'
import { logCompanyActivity, requireWorkspace, syncCompanySummary, type WorkspaceData } from '@/mocks/workspaceStore'
import type { PagedResult } from '@/types/api'
import type { CompanyStaff, StaffInput, StaffListQuery, StaffRow } from '@/types/workspace'
import { ApiError } from '../api/apiError'
import { http } from '../api/httpClient'
import { toQueryString } from '../api/queryString'

/**
 * Company staff accounts (Set 03, screen 9).
 * Safety rules (checked here, like the backend must):
 * - nobody can deactivate themselves or change their own role;
 * - the owner always stays an active Company Admin;
 * - there is always at least one active Company Admin.
 */

function toRow(workspace: WorkspaceData, member: CompanyStaff): StaffRow {
  return {
    ...member,
    roleName: workspace.roles.find((role) => role.id === member.roleId)?.name ?? 'No role',
    facilityLabel: facilityLabel(workspace, member.facilityIds),
  }
}

function findMember(workspace: WorkspaceData, staffId: string): CompanyStaff {
  // Staff outside the user's facilities are reported as "not found", never revealed.
  const member = visibleStaff(workspace).find((item) => item.id === staffId)
  if (!member) throw new ApiError('Staff member not found.', 404, 'NOT_FOUND')
  return member
}

function validate(workspace: WorkspaceData, input: StaffInput, ignoreId?: string): void {
  const email = input.email.trim().toLowerCase()
  if (workspace.staff.some((member) => member.id !== ignoreId && member.email.toLowerCase() === email)) {
    throw new ApiError('Someone in your company already uses this email address.', 409, 'EMAIL_TAKEN')
  }
  if (!workspace.roles.some((role) => role.id === input.roleId)) throw new ApiError('Choose a role.', 400, 'INVALID_ROLE')
  const unknown = input.facilityIds.filter((id) => !workspace.facilities.some((facility) => facility.id === id))
  if (unknown.length) throw new ApiError('One of the chosen facilities no longer exists.', 400, 'INVALID_FACILITY')
}

const activeAdmins = (workspace: WorkspaceData) =>
  workspace.staff.filter((member) => member.roleId === COMPANY_ADMIN_ROLE_ID && member.status === 'active')

export const staffService = {
  /** GET /company/staff?search=&roleId=&facilityId=&status=&page=&pageSize= */
  async list(query: StaffListQuery): Promise<PagedResult<StaffRow>> {
    if (!USE_MOCK_API) return http.get(`/company/staff${toQueryString(query)}`)

    await simulateNetworkDelay(350)
    requirePermission('staff', 'view')
    const { workspace } = requireWorkspace()
    const rows = visibleStaff(workspace)
      .filter((member) => matchesSearch(query.search, member.fullName, member.email))
      .filter((member) => !query.roleId || member.roleId === query.roleId)
      .filter((member) => !query.facilityId || member.facilityIds.includes(query.facilityId))
      .filter((member) => !query.status || member.status === query.status)
      .map((member) => toRow(workspace, member))
    return paginate(rows, query.page, query.pageSize)
  },

  /** All active staff (for "manager" drop-downs). GET /company/staff/options */
  async listOptions(): Promise<Array<{ id: string; fullName: string; roleName: string }>> {
    if (!USE_MOCK_API) return http.get('/company/staff/options')

    await simulateNetworkDelay(200)
    const { workspace } = requireWorkspace()
    return workspace.staff
      .filter((member) => member.status === 'active')
      .map((member) => ({ id: member.id, fullName: member.fullName, roleName: toRow(workspace, member).roleName }))
      .sort((a, b) => a.fullName.localeCompare(b.fullName))
  },

  /** POST /company/staff – sends an invitation email (the account is "invited" until accepted). */
  async invite(input: StaffInput): Promise<CompanyStaff> {
    if (!USE_MOCK_API) return http.post('/company/staff', input)

    await simulateNetworkDelay()
    requirePermission('staff', 'create')
    const { company, workspace, save } = requireWorkspace()
    validate(workspace, input)
    const member: CompanyStaff = {
      id: `${company.id}-stf-${Date.now()}`,
      fullName: input.fullName.trim(),
      email: input.email.trim().toLowerCase(),
      phone: input.phone.trim(),
      roleId: input.roleId,
      facilityIds: input.facilityIds,
      status: 'invited',
      isOwner: false,
      invitedAt: new Date().toISOString(),
      lastLoginAt: null,
    }
    workspace.staff.unshift(member)
    logCompanyActivity(workspace, {
      kind: 'staff',
      message: `${member.fullName} was invited as ${toRow(workspace, member).roleName}`,
      actor: currentActorName(),
      facilityId: null,
    })
    syncCompanySummary(company, workspace)
    save()
    return member
  },

  /** PUT /company/staff/:id */
  async update(staffId: string, input: StaffInput): Promise<CompanyStaff> {
    if (!USE_MOCK_API) return http.put(`/company/staff/${staffId}`, input)

    await simulateNetworkDelay()
    requirePermission('staff', 'update')
    const { workspace, save } = requireWorkspace()
    const member = findMember(workspace, staffId)
    validate(workspace, input, staffId)

    if (input.roleId !== member.roleId) {
      if (member.id === currentStaff(workspace)?.id) throw new ApiError("You can't change your own role.", 400, 'SELF_ROLE_CHANGE')
      if (member.isOwner) throw new ApiError('The company owner always keeps the Company Admin role.', 400, 'OWNER_ROLE')
      if (member.roleId === COMPANY_ADMIN_ROLE_ID && member.status === 'active' && activeAdmins(workspace).length === 1) {
        throw new ApiError('Your company needs at least one active Company Admin.', 400, 'LAST_ADMIN')
      }
    }

    Object.assign(member, { ...input, fullName: input.fullName.trim(), email: input.email.trim().toLowerCase(), phone: input.phone.trim() })
    logCompanyActivity(workspace, {
      kind: 'staff',
      message: `${member.fullName}'s account was updated`,
      actor: currentActorName(),
      facilityId: null,
    })
    save()
    return member
  },

  /** POST /company/staff/:id/status  { status: 'active' | 'deactivated' } */
  async setStatus(staffId: string, status: 'active' | 'deactivated'): Promise<CompanyStaff> {
    if (!USE_MOCK_API) return http.post(`/company/staff/${staffId}/status`, { status })

    await simulateNetworkDelay()
    requirePermission('staff', 'update')
    const { company, workspace, save } = requireWorkspace()
    const member = findMember(workspace, staffId)

    if (status === 'deactivated') {
      if (member.id === currentStaff(workspace)?.id) throw new ApiError("You can't deactivate your own account.", 400, 'SELF_DEACTIVATE')
      if (member.isOwner) throw new ApiError("The company owner's account can't be deactivated.", 400, 'OWNER_ACCOUNT')
      // A deactivated person can't manage a facility any more.
      for (const facility of workspace.facilities.filter((item) => item.managerId === member.id)) facility.managerId = null
    } else if (member.status === 'invited') {
      throw new ApiError('This person has not accepted their invitation yet. Resend it instead.', 400, 'STILL_INVITED')
    }

    member.status = status
    logCompanyActivity(workspace, {
      kind: 'staff',
      message: `${member.fullName}'s account was ${status === 'active' ? 're-activated' : 'deactivated'}`,
      actor: currentActorName(),
      facilityId: null,
    })
    syncCompanySummary(company, workspace)
    save()
    return member
  },

  /** POST /company/staff/:id/resend-invite */
  async resendInvite(staffId: string): Promise<void> {
    if (!USE_MOCK_API) return http.post(`/company/staff/${staffId}/resend-invite`)

    await simulateNetworkDelay()
    requirePermission('staff', 'create')
    const { workspace, save } = requireWorkspace()
    const member = findMember(workspace, staffId)
    if (member.status !== 'invited') throw new ApiError('Only pending invitations can be resent.', 400, 'NOT_INVITED')
    member.invitedAt = new Date().toISOString()
    save()
  },
}
