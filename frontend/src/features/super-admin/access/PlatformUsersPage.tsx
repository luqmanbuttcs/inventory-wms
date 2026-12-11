import { useCallback, useState } from 'react'
import { Pencil, ShieldCheck, UserPlus, Users } from 'lucide-react'
import { SelectInput } from '@/components/form/SelectInput'
import { PageHeader } from '@/components/layout/PageHeader'
import { DataTable, type Column } from '@/components/table/DataTable'
import { Pagination } from '@/components/table/Pagination'
import { TableToolbar } from '@/components/table/TableToolbar'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { EmptyState, ErrorState } from '@/components/ui/DataStates'
import { Drawer } from '@/components/ui/Modal'
import { useAsync } from '@/hooks/useAsync'
import { useAuth } from '@/hooks/useAuth'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { usePermissions } from '@/hooks/usePermissions'
import { useToast } from '@/hooks/useToast'
import { getErrorMessage } from '@/services/api/apiError'
import { platformUserService } from '@/services/platform/platformUserService'
import { roleService } from '@/services/platform/roleService'
import type { PlatformUserRow, PlatformUserStatus } from '@/types/platform'
import { formatDateTime, initialsOf } from '@/utils/format'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { USER_STATUS } from '../platformOptions'
import { SUPER_ADMIN_CRUMB } from '../superAdminNav'
import { PermissionMatrixTable } from '@/components/permissions/PermissionMatrixTable'
import { toOptions } from '@/utils/options'
import { PlatformUserFormModal } from './PlatformUserFormModal'

/** Set 02, screen 9: StockPulse staff accounts and their roles. */

const PAGE_SIZE = 8

export function PlatformUsersPage() {
  const { can } = usePermissions()
  const { user: currentUser } = useAuth()
  const toast = useToast()

  const [search, setSearch] = useState('')
  const [roleId, setRoleId] = useState('')
  const [status, setStatus] = useState<PlatformUserStatus | ''>('')
  const [page, setPage] = useState(1)

  const [form, setForm] = useState<{ open: boolean; user: PlatformUserRow | null }>({ open: false, user: null })
  const [permissionsUser, setPermissionsUser] = useState<PlatformUserRow | null>(null)
  const [statusUser, setStatusUser] = useState<PlatformUserRow | null>(null)
  const [isSavingStatus, setIsSavingStatus] = useState(false)

  const debouncedSearch = useDebouncedValue(search)
  const loadUsers = useCallback(
    () => platformUserService.list({ search: debouncedSearch, roleId, status, page, pageSize: PAGE_SIZE }),
    [debouncedSearch, roleId, status, page],
  )
  const { data, isLoading, error, reload } = useAsync(loadUsers)
  const loadRoles = useCallback(() => roleService.list(), [])
  const { data: roles = [] } = useAsync(loadRoles)

  const isDeactivating = statusUser?.status !== 'deactivated'

  async function handleStatusChange() {
    if (!statusUser) return
    setIsSavingStatus(true)
    try {
      await platformUserService.setActive(statusUser.id, !isDeactivating)
      toast.success(`${statusUser.fullName}'s account has been ${isDeactivating ? 'deactivated' : 're-activated'}.`)
      setStatusUser(null)
      reload()
    } catch (statusError) {
      toast.error(getErrorMessage(statusError))
    } finally {
      setIsSavingStatus(false)
    }
  }

  const columns: Column<PlatformUserRow>[] = [
    {
      header: 'User',
      cell: (user) => (
        <div className="flex items-center gap-3">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-surface-container text-label-md text-primary">
            {initialsOf(user.fullName)}
          </span>
          <div className="flex flex-col">
            <span className="text-label-lg">
              {user.fullName}
              {user.id === currentUser?.id && <span className="ml-1 text-label-sm text-on-surface-variant">(you)</span>}
            </span>
            <span className="text-body-sm text-on-surface-variant">{user.email}</span>
          </div>
        </div>
      ),
    },
    { header: 'Platform Role', cell: (user) => user.roleName },
    { header: 'Access Status', cell: (user) => <StatusBadge status={user.status} styles={USER_STATUS} /> },
    { header: 'Last Login', cell: (user) => <span className="whitespace-nowrap">{formatDateTime(user.lastLoginAt)}</span> },
    {
      header: 'Actions',
      hideHeader: true,
      className: 'text-right',
      cell: (user) => (
        <div className="flex justify-end gap-1">
          <Button size="sm" variant="ghost" leftIcon={<ShieldCheck className="size-3.5" aria-hidden="true" />} onClick={() => setPermissionsUser(user)}>
            Permissions
          </Button>
          {can('platform_users', 'update') && (
            <Button size="sm" variant="ghost" leftIcon={<Pencil className="size-3.5" aria-hidden="true" />} onClick={() => setForm({ open: true, user })}>
              Edit
            </Button>
          )}
          {can('platform_users', 'manage') && user.id !== currentUser?.id && (
            <Button
              size="sm"
              variant="ghost"
              className={user.status !== 'deactivated' ? 'text-error hover:bg-error-container' : undefined}
              onClick={() => setStatusUser(user)}
            >
              {user.status === 'deactivated' ? 'Reactivate' : 'Deactivate'}
            </Button>
          )}
        </div>
      ),
    },
  ]

  const permissionsRole = roles.find((role) => role.id === permissionsUser?.roleId)

  return (
    <>
      <PageHeader
        breadcrumbs={[SUPER_ADMIN_CRUMB, { label: 'Platform Users' }]}
        title="Platform Users"
        description="StockPulse staff: Super Admins, billing operators, onboarding specialists and support agents."
        actions={
          can('platform_users', 'create') && (
            <Button leftIcon={<UserPlus className="size-4" aria-hidden="true" />} onClick={() => setForm({ open: true, user: null })}>
              Add Platform User
            </Button>
          )
        }
      />

      <Card padding="none">
        <TableToolbar
          search={search}
          onSearchChange={(value) => {
            setSearch(value)
            setPage(1)
          }}
          searchPlaceholder="Search name or email…"
        >
          <SelectInput
            aria-label="Filter by role"
            placeholder="All roles"
            options={roles.map((role) => ({ value: role.id, label: role.name }))}
            value={roleId}
            onChange={(event) => {
              setRoleId(event.target.value)
              setPage(1)
            }}
          />
          <SelectInput
            aria-label="Filter by status"
            placeholder="All statuses"
            options={toOptions(USER_STATUS)}
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as PlatformUserStatus | '')
              setPage(1)
            }}
          />
        </TableToolbar>
        {error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : (
          <>
            <DataTable
              caption="Platform users"
              columns={columns}
              rows={data?.items ?? []}
              getRowId={(user) => user.id}
              isLoading={isLoading}
              emptyState={<EmptyState icon={Users} title="No users found" message="Try a different search or clear the filters." />}
            />
            {data && data.total > 0 && (
              <Pagination page={page} pageSize={PAGE_SIZE} total={data.total} onPageChange={setPage} itemLabel="users" />
            )}
          </>
        )}
      </Card>

      <PlatformUserFormModal
        open={form.open}
        user={form.user}
        roles={roles}
        onClose={() => setForm({ open: false, user: null })}
        onSaved={reload}
      />

      <Drawer
        open={permissionsUser !== null}
        onClose={() => setPermissionsUser(null)}
        title={`${permissionsUser?.fullName ?? ''}'s Permissions`}
        description={permissionsRole ? `${permissionsRole.name}: ${permissionsRole.description}` : undefined}
      >
        {permissionsRole && (
          <div className="flex flex-col gap-3">
            <p className="text-body-sm text-on-surface-variant">
              Permissions come from the user's role. To change them, edit the role on the Roles & Permissions page.
            </p>
            <div className="rounded-md border border-outline-variant">
              <PermissionMatrixTable matrix={permissionsRole.permissions} caption={`Permissions of ${permissionsRole.name}`} />
            </div>
          </div>
        )}
      </Drawer>

      <ConfirmDialog
        open={statusUser !== null}
        title={isDeactivating ? `Deactivate ${statusUser?.fullName}?` : `Reactivate ${statusUser?.fullName}?`}
        message={
          isDeactivating
            ? "They won't be able to sign in to the Super Admin portal. Their activity history is kept."
            : 'They will be able to sign in again with their current role.'
        }
        confirmLabel={isDeactivating ? 'Deactivate user' : 'Reactivate user'}
        tone={isDeactivating ? 'danger' : 'primary'}
        isLoading={isSavingStatus}
        onConfirm={handleStatusChange}
        onClose={() => setStatusUser(null)}
      />
    </>
  )
}
