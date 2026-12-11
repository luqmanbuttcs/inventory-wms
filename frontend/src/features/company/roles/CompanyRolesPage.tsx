import { useCallback, useState } from 'react'
import { Link } from 'react-router'
import { Lock, Pencil, Plus, Save, Trash2 } from 'lucide-react'
import { PermissionMatrixTable } from '@/components/permissions/PermissionMatrixTable'
import { PageHeader } from '@/components/layout/PageHeader'
import { Alert } from '@/components/ui/Alert'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { ErrorState, LoadingState } from '@/components/ui/DataStates'
import { SectionCard } from '@/components/ui/SectionCard'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { useAsync } from '@/hooks/useAsync'
import { usePermissions } from '@/hooks/usePermissions'
import { useToast } from '@/hooks/useToast'
import { PATHS } from '@/routes/paths'
import { getErrorMessage } from '@/services/api/apiError'
import { companyRoleService } from '@/services/company/companyRoleService'
import { COMPANY_MODULES, COMPANY_PERMISSION_ACTIONS, type PermissionMatrix } from '@/types/permissions'
import type { CompanyRole } from '@/types/workspace'
import { cn } from '@/utils/cn'
import { toggleMatrix } from '@/utils/permissionMatrix'
import { STAFF_STATUS, WAREHOUSE_SCOPE_LABELS } from '../companyOptions'
import { COMPANY_CRUMB } from '../companyNav'
import { CompanyRoleFormModal } from './CompanyRoleFormModal'

/**
 * Set 03, screen 10: company roles, their module × action permissions and who has each role.
 * Matrix edits are a draft until "Save Permissions". The backend checks these permissions on every request.
 */
export function CompanyRolesPage() {
  const { can } = usePermissions()
  const toast = useToast()

  const loadRoles = useCallback(() => companyRoleService.list(), [])
  const { data: roles, error, reload } = useAsync(loadRoles)

  const [chosenRoleId, setChosenRoleId] = useState<string | null>(null)
  const [draft, setDraft] = useState<PermissionMatrix | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [pendingRoleId, setPendingRoleId] = useState<string | null>(null)
  const [form, setForm] = useState<{ open: boolean; role: CompanyRole | null }>({ open: false, role: null })
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const selectedRole = roles?.find((role) => role.id === chosenRoleId) ?? roles?.[0]
  const loadMembers = useCallback(
    () => (selectedRole ? companyRoleService.listStaff(selectedRole.id) : Promise.resolve([])),
    [selectedRole],
  )
  const { data: members = [] } = useAsync(loadMembers)

  const canEditRole = Boolean(selectedRole && !selectedRole.isSystem && can('staff', 'update'))
  const matrix = draft ?? selectedRole?.permissions ?? {}

  function selectRole(roleId: string) {
    if (roleId === selectedRole?.id) return
    if (draft)
      setPendingRoleId(roleId) // ask before throwing away unsaved changes
    else setChosenRoleId(roleId)
  }

  async function savePermissions() {
    if (!selectedRole || !draft) return
    setIsSaving(true)
    try {
      await companyRoleService.updatePermissions(selectedRole.id, draft)
      toast.success(`Permissions for ${selectedRole.name} saved. They apply the next time its staff sign in.`)
      setDraft(null)
      reload()
    } catch (saveError) {
      toast.error(getErrorMessage(saveError))
    } finally {
      setIsSaving(false)
    }
  }

  async function deleteRole() {
    if (!selectedRole) return
    setIsDeleting(true)
    try {
      await companyRoleService.remove(selectedRole.id)
      toast.success(`${selectedRole.name} was deleted.`)
      setIsDeleteOpen(false)
      setChosenRoleId(null)
      setDraft(null)
      reload()
    } catch (deleteError) {
      toast.error(getErrorMessage(deleteError))
      setIsDeleteOpen(false)
    } finally {
      setIsDeleting(false)
    }
  }

  const header = (
    <PageHeader
      breadcrumbs={[COMPANY_CRUMB, { label: 'Roles & Permissions' }]}
      title="Roles & Permissions"
      description="Decide which modules and actions each role can use, and which warehouses its staff can see."
      actions={
        can('staff', 'create') && (
          <Button leftIcon={<Plus className="size-4" aria-hidden="true" />} onClick={() => setForm({ open: true, role: null })}>
            Create Role
          </Button>
        )
      }
    />
  )

  if (error && !roles)
    return (
      <>
        {header}
        <ErrorState message={error} onRetry={reload} />
      </>
    )
  if (!roles || !selectedRole)
    return (
      <>
        {header}
        <LoadingState label="Loading roles…" />
      </>
    )

  return (
    <>
      {header}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6" role="radiogroup" aria-label="Choose a role">
        {roles.map((role) => {
          const isSelected = role.id === selectedRole.id
          return (
            <button
              key={role.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => selectRole(role.id)}
              className={cn(
                'flex flex-col gap-1 rounded-lg border bg-surface p-4 text-left shadow-card transition-colors hover:border-primary',
                isSelected ? 'border-primary ring-2 ring-primary/20' : 'border-outline-variant',
              )}
            >
              <span className="flex items-center justify-between gap-2">
                <span className="text-title-md text-on-surface">{role.name}</span>
                {role.isSystem && <Badge tone="primary">Built-in</Badge>}
              </span>
              <span className="text-label-md text-on-surface-variant">
                {role.staffCount} {role.staffCount === 1 ? 'person' : 'people'} •{' '}
                {role.warehouseScope === 'all' ? 'All facilities' : 'Assigned facilities'}
              </span>
              <span className="line-clamp-2 text-body-sm text-on-surface-variant">{role.description}</span>
            </button>
          )
        })}
      </div>

      <SectionCard
        flush
        title={`Permissions — ${selectedRole.name}`}
        description={`${WAREHOUSE_SCOPE_LABELS[selectedRole.warehouseScope]}. "View" is needed before any other action on a module.`}
        action={
          canEditRole && (
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="ghost"
                className="text-error hover:bg-error-container"
                leftIcon={<Trash2 className="size-3.5" aria-hidden="true" />}
                onClick={() => setIsDeleteOpen(true)}
              >
                Delete
              </Button>
              <Button
                size="sm"
                variant="secondary"
                leftIcon={<Pencil className="size-3.5" aria-hidden="true" />}
                onClick={() => setForm({ open: true, role: selectedRole })}
              >
                Edit Role
              </Button>
              {draft && (
                <Button size="sm" variant="ghost" onClick={() => setDraft(null)} disabled={isSaving}>
                  Discard
                </Button>
              )}
              <Button
                size="sm"
                leftIcon={<Save className="size-3.5" aria-hidden="true" />}
                disabled={!draft}
                isLoading={isSaving}
                onClick={savePermissions}
              >
                Save Permissions
              </Button>
            </div>
          )
        }
      >
        {selectedRole.isSystem && (
          <div className="p-4 pb-0">
            <Alert variant="info" icon={Lock}>
              {selectedRole.name} is a built-in role with full access to everything. It can't be changed, so your company always has someone
              who can manage it.
            </Alert>
          </div>
        )}
        {draft && (
          <div className="p-4 pb-0">
            <Alert variant="warning">You have unsaved changes to this role's permissions.</Alert>
          </div>
        )}
        <PermissionMatrixTable
          matrix={matrix}
          caption={`Permissions of ${selectedRole.name}`}
          modules={COMPANY_MODULES}
          actions={COMPANY_PERMISSION_ACTIONS}
          moduleHeading="Module"
          onToggle={canEditRole ? (module, action) => setDraft(toggleMatrix(matrix, module, action)) : undefined}
        />
      </SectionCard>

      <SectionCard
        title="Staff with this Role"
        action={
          <Link to={PATHS.companyStaff} className="text-label-lg text-primary hover:underline">
            Manage staff
          </Link>
        }
      >
        {members.length === 0 ? (
          <p className="text-body-sm text-on-surface-variant">Nobody has this role yet.</p>
        ) : (
          <ul className="grid gap-x-6 divide-y divide-outline-variant md:grid-cols-2 md:divide-y-0">
            {members.map((member) => (
              <li key={member.id} className="flex items-center justify-between gap-3 border-outline-variant py-2 md:border-b">
                <div className="flex flex-col">
                  <span className="text-label-lg text-on-surface">{member.fullName}</span>
                  <span className="text-body-sm text-on-surface-variant">{member.email}</span>
                </div>
                <StatusBadge status={member.status} styles={STAFF_STATUS} />
              </li>
            ))}
          </ul>
        )}
      </SectionCard>

      <CompanyRoleFormModal
        open={form.open}
        role={form.role}
        roles={roles}
        onClose={() => setForm({ open: false, role: null })}
        onSaved={(saved) => {
          setChosenRoleId(saved.id)
          setDraft(null)
          reload()
        }}
      />
      <ConfirmDialog
        open={pendingRoleId !== null}
        title="Discard unsaved permission changes?"
        message={`Your changes to ${selectedRole.name} haven't been saved.`}
        confirmLabel="Discard and switch"
        onConfirm={() => {
          setDraft(null)
          setChosenRoleId(pendingRoleId)
          setPendingRoleId(null)
        }}
        onClose={() => setPendingRoleId(null)}
      />
      <ConfirmDialog
        open={isDeleteOpen}
        title={`Delete the ${selectedRole.name} role?`}
        message={
          selectedRole.staffCount > 0
            ? `${selectedRole.staffCount} staff member(s) still have this role. Give them another role first.`
            : 'This cannot be undone.'
        }
        confirmLabel="Delete role"
        tone="danger"
        isLoading={isDeleting}
        onConfirm={deleteRole}
        onClose={() => setIsDeleteOpen(false)}
      />
    </>
  )
}
