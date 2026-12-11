import { useCallback, useState } from 'react'
import { UserPlus, Users } from 'lucide-react'
import { SelectInput } from '@/components/form/SelectInput'
import { PageHeader } from '@/components/layout/PageHeader'
import { DataTable, type Column } from '@/components/table/DataTable'
import { Pagination } from '@/components/table/Pagination'
import { TableToolbar } from '@/components/table/TableToolbar'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { EmptyState, ErrorState } from '@/components/ui/DataStates'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { useAsync } from '@/hooks/useAsync'
import { useAuth } from '@/hooks/useAuth'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { usePermissions } from '@/hooks/usePermissions'
import { useToast } from '@/hooks/useToast'
import { useWorkspace } from '@/hooks/useWorkspace'
import { getErrorMessage } from '@/services/api/apiError'
import { companyRoleService } from '@/services/company/companyRoleService'
import { staffService } from '@/services/company/staffService'
import type { StaffRow, StaffStatus } from '@/types/workspace'
import { formatDateTime } from '@/utils/format'
import { toOptions } from '@/utils/options'
import { STAFF_STATUS } from '../companyOptions'
import { COMPANY_CRUMB } from '../companyNav'
import { StaffFormModal } from './StaffFormModal'

/**
 * Set 03, screen 9: the company's staff, their role and where they work.
 * The facility filter starts from the warehouse/branch picked in the top bar.
 */
const PAGE_SIZE = 10

export function StaffPage() {
  const { can } = usePermissions()
  const toast = useToast()
  const { user } = useAuth()
  const { workspace, selectedFacilityId } = useWorkspace()

  const [search, setSearch] = useState('')
  const [roleId, setRoleId] = useState('')
  const [facilityId, setFacilityId] = useState(selectedFacilityId === 'all' ? '' : selectedFacilityId)
  const [status, setStatus] = useState<StaffStatus | ''>('')
  const [page, setPage] = useState(1)
  const [form, setForm] = useState<{ open: boolean; member: StaffRow | null }>({ open: false, member: null })
  const [statusMember, setStatusMember] = useState<StaffRow | null>(null)
  const [isSavingStatus, setIsSavingStatus] = useState(false)

  const debouncedSearch = useDebouncedValue(search)
  const loadStaff = useCallback(
    () => staffService.list({ search: debouncedSearch, roleId, facilityId, status, page, pageSize: PAGE_SIZE }),
    [debouncedSearch, roleId, facilityId, status, page],
  )
  const { data, isLoading, error, reload } = useAsync(loadStaff)
  const loadRoles = useCallback(() => companyRoleService.list(), [])
  const { data: roles = [] } = useAsync(loadRoles)

  async function resendInvite(member: StaffRow) {
    try {
      await staffService.resendInvite(member.id)
      toast.success(`Invitation sent again to ${member.email}.`)
    } catch (resendError) {
      toast.error(getErrorMessage(resendError))
    }
  }

  async function changeStatus() {
    if (!statusMember) return
    const isDeactivating = statusMember.status !== 'deactivated'
    setIsSavingStatus(true)
    try {
      await staffService.setStatus(statusMember.id, isDeactivating ? 'deactivated' : 'active')
      toast.success(`${statusMember.fullName} has been ${isDeactivating ? 'deactivated' : 're-activated'}.`)
      setStatusMember(null)
      reload()
    } catch (statusError) {
      toast.error(getErrorMessage(statusError))
    } finally {
      setIsSavingStatus(false)
    }
  }

  function resetPage<T>(setter: (value: T) => void) {
    return (value: T) => {
      setter(value)
      setPage(1)
    }
  }

  const columns: Column<StaffRow>[] = [
    {
      header: 'Name',
      cell: (member) => (
        <div className="flex flex-col">
          <span className="text-label-lg text-on-surface">
            {member.fullName}
            {member.isOwner && (
              <Badge tone="primary" className="ml-2">
                Owner
              </Badge>
            )}
            {member.id === user?.id && <Badge className="ml-2">You</Badge>}
          </span>
          <span className="text-body-sm text-on-surface-variant">{member.email}</span>
        </div>
      ),
    },
    { header: 'Role', cell: (member) => member.roleName },
    { header: 'Works at', cell: (member) => <span className="text-body-sm">{member.facilityLabel}</span> },
    { header: 'Status', cell: (member) => <StatusBadge status={member.status} styles={STAFF_STATUS} /> },
    {
      header: 'Last Login',
      cell: (member) => (
        <span className="whitespace-nowrap text-body-sm">{member.lastLoginAt ? formatDateTime(member.lastLoginAt) : 'Never'}</span>
      ),
    },
    {
      header: 'Actions',
      hideHeader: true,
      className: 'text-right',
      cell: (member) =>
        can('staff', 'update') && (
          <div className="flex justify-end gap-1">
            <Button size="sm" variant="ghost" onClick={() => setForm({ open: true, member })}>
              Edit
            </Button>
            {member.status === 'invited' && (
              <Button size="sm" variant="ghost" onClick={() => resendInvite(member)}>
                Resend invite
              </Button>
            )}
            {member.status !== 'invited' && !member.isOwner && member.id !== user?.id && (
              <Button
                size="sm"
                variant="ghost"
                className={member.status === 'active' ? 'text-error hover:bg-error-container' : undefined}
                onClick={() => setStatusMember(member)}
              >
                {member.status === 'active' ? 'Deactivate' : 'Activate'}
              </Button>
            )}
          </div>
        ),
    },
  ]

  return (
    <>
      <PageHeader
        breadcrumbs={[COMPANY_CRUMB, { label: 'Staff' }]}
        title="Company Staff"
        description="Everyone who can sign in to your company, their role and where they work."
        actions={
          can('staff', 'create') && (
            <Button leftIcon={<UserPlus className="size-4" aria-hidden="true" />} onClick={() => setForm({ open: true, member: null })}>
              Invite Staff
            </Button>
          )
        }
      />

      <Card padding="none">
        <TableToolbar search={search} onSearchChange={resetPage(setSearch)} searchPlaceholder="Search by name, email or phone…">
          <SelectInput
            aria-label="Filter by role"
            placeholder="All roles"
            options={roles.map((role) => ({ value: role.id, label: role.name }))}
            value={roleId}
            onChange={(event) => resetPage(setRoleId)(event.target.value)}
          />
          <SelectInput
            aria-label="Filter by warehouse or branch"
            placeholder="All facilities"
            options={(workspace?.facilities ?? []).map((facility) => ({
              value: facility.id,
              label: `${facility.code} • ${facility.name}`,
            }))}
            value={facilityId}
            onChange={(event) => resetPage(setFacilityId)(event.target.value)}
          />
          <SelectInput
            aria-label="Filter by status"
            placeholder="All statuses"
            options={toOptions(STAFF_STATUS)}
            value={status}
            onChange={(event) => resetPage(setStatus)(event.target.value as StaffStatus | '')}
          />
        </TableToolbar>
        {error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : (
          <>
            <DataTable
              caption="Company staff"
              columns={columns}
              rows={data?.items ?? []}
              getRowId={(member) => member.id}
              isLoading={isLoading}
              emptyState={<EmptyState icon={Users} title="No staff found" message="Try a different search or clear the filters." />}
            />
            {data && data.total > 0 && (
              <Pagination page={page} pageSize={PAGE_SIZE} total={data.total} onPageChange={setPage} itemLabel="staff" />
            )}
          </>
        )}
      </Card>

      <StaffFormModal open={form.open} member={form.member} onClose={() => setForm({ open: false, member: null })} onSaved={reload} />
      <ConfirmDialog
        open={statusMember !== null}
        title={statusMember?.status === 'active' ? `Deactivate ${statusMember.fullName}?` : `Re-activate ${statusMember?.fullName}?`}
        message={
          statusMember?.status === 'active'
            ? 'They will be signed out and can no longer sign in. Their past activity is kept.'
            : 'They will be able to sign in again with their existing role.'
        }
        confirmLabel={statusMember?.status === 'active' ? 'Deactivate' : 'Re-activate'}
        tone={statusMember?.status === 'active' ? 'danger' : 'primary'}
        isLoading={isSavingStatus}
        onConfirm={changeStatus}
        onClose={() => setStatusMember(null)}
      />
    </>
  )
}
