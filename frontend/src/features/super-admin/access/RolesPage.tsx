import { useCallback, useState } from 'react'
import { Link } from 'react-router'
import { Lock, Pencil, Plus, Save } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Alert } from '@/components/ui/Alert'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { ErrorState, LoadingState } from '@/components/ui/DataStates'
import { SectionCard } from '@/components/ui/SectionCard'
import { useAsync } from '@/hooks/useAsync'
import { usePermissions } from '@/hooks/usePermissions'
import { useToast } from '@/hooks/useToast'
import { PATHS } from '@/routes/paths'
import { getErrorMessage } from '@/services/api/apiError'
import { roleService } from '@/services/platform/roleService'
import type { PermissionMatrix } from '@/types/permissions'
import type { PlatformRole } from '@/types/platform'
import { cn } from '@/utils/cn'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { USER_STATUS } from '../platformOptions'
import { SUPER_ADMIN_CRUMB } from '../superAdminNav'
import { toggleMatrix } from '@/utils/permissionMatrix'
import { PermissionMatrixTable } from '@/components/permissions/PermissionMatrixTable'
import { RoleFormModal } from './RoleFormModal'

/**
 * Set 02, screen 10: platform roles, their permission matrix and who has each role.
 * Matrix edits are kept as a draft until "Save Matrix" is pressed.
 */
export function RolesPage() {
  const { can } = usePermissions()
  const toast = useToast()

  const loadRoles = useCallback(() => roleService.list(), [])
  const { data: roles, error, reload } = useAsync(loadRoles)

  const [chosenRoleId, setChosenRoleId] = useState<string | null>(null)
  // Draft matrix for the selected role; null = no unsaved changes.
  const [draft, setDraft] = useState<PermissionMatrix | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [pendingRoleId, setPendingRoleId] = useState<string | null>(null)
  const [form, setForm] = useState<{ open: boolean; role: PlatformRole | null }>({ open: false, role: null })

  const selectedRole = roles?.find((role) => role.id === chosenRoleId) ?? roles?.[0]
  const loadMembers = useCallback(
    () => (selectedRole ? roleService.listUsers(selectedRole.id) : Promise.resolve([])),
    [selectedRole],
  )
  const { data: members = [] } = useAsync(loadMembers)

  const canEditMatrix = Boolean(selectedRole && !selectedRole.isSystem && can('roles', 'update'))
  const matrix = draft ?? selectedRole?.permissions ?? {}

  function selectRole(roleId: string) {
    if (roleId === selectedRole?.id) return
    // Ask before throwing away unsaved matrix changes.
    if (draft) setPendingRoleId(roleId)
    else setChosenRoleId(roleId)
  }

  async function saveMatrix() {
    if (!selectedRole || !draft) return
    setIsSaving(true)
    try {
      await roleService.updatePermissions(selectedRole.id, draft)
      toast.success(`Permissions for "${selectedRole.name}" saved. They apply the next time its users sign in.`)
      setDraft(null)
      reload()
    } catch (saveError) {
      toast.error(getErrorMessage(saveError))
    } finally {
      setIsSaving(false)
    }
  }

  const header = (
    <PageHeader
      breadcrumbs={[SUPER_ADMIN_CRUMB, { label: 'Roles & Permissions' }]}
      title="Roles & Permissions"
      description="Decide which modules and actions each platform role can use, and see who has each role."
      actions={
        can('roles', 'create') && (
          <Button leftIcon={<Plus className="size-4" aria-hidden="true" />} onClick={() => setForm({ open: true, role: null })}>
            Create Role
          </Button>
        )
      }
    />
  )

  if (error && !roles) return <>{header}<ErrorState message={error} onRetry={reload} /></>
  if (!roles || !selectedRole) return <>{header}<LoadingState label="Loading roles…" /></>

  return (
    <>
      {header}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5" role="radiogroup" aria-label="Choose a role">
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
                {role.userCount} {role.userCount === 1 ? 'user' : 'users'}
              </span>
              <span className="text-body-sm text-on-surface-variant">{role.description}</span>
            </button>
          )
        })}
      </div>

      <SectionCard
        flush
        title={`Permission Matrix — ${selectedRole.name}`}
        description="View is needed before any other action on a module."
        action={
          <div className="flex flex-wrap gap-2">
            {canEditMatrix && (
              <Button size="sm" variant="secondary" leftIcon={<Pencil className="size-3.5" aria-hidden="true" />} onClick={() => setForm({ open: true, role: selectedRole })}>
                Edit Role
              </Button>
            )}
            {canEditMatrix && draft && (
              <Button size="sm" variant="ghost" onClick={() => setDraft(null)} disabled={isSaving}>
                Discard
              </Button>
            )}
            {canEditMatrix && (
              <Button size="sm" leftIcon={<Save className="size-3.5" aria-hidden="true" />} disabled={!draft} isLoading={isSaving} onClick={saveMatrix}>
                Save Matrix
              </Button>
            )}
          </div>
        }
      >
        {selectedRole.isSystem && (
          <div className="p-4 pb-0">
            <Alert variant="info" icon={Lock}>
              {selectedRole.name} is a built-in role with full access. It can't be changed, so the platform always has someone who can manage it.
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
          onToggle={canEditMatrix ? (module, action) => setDraft(toggleMatrix(matrix, module, action)) : undefined}
        />
      </SectionCard>

      <SectionCard
        title="Role Assignments"
        description={`Platform users who have the ${selectedRole.name} role.`}
        action={
          can('platform_users', 'view') && (
            <Link to={PATHS.superAdminUsers} className="text-label-lg text-primary hover:underline">
              Manage users
            </Link>
          )
        }
      >
        {members.length === 0 ? (
          <p className="text-body-sm text-on-surface-variant">Nobody has this role yet.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-outline-variant">
            {members.map((member) => (
              <li key={member.id} className="flex items-center justify-between gap-3 py-2">
                <div className="flex flex-col">
                  <span className="text-label-lg text-on-surface">{member.fullName}</span>
                  <span className="text-body-sm text-on-surface-variant">{member.email}</span>
                </div>
                <StatusBadge status={member.status} styles={USER_STATUS} />
              </li>
            ))}
          </ul>
        )}
      </SectionCard>

      <RoleFormModal
        open={form.open}
        role={form.role}
        roles={roles}
        onClose={() => setForm({ open: false, role: null })}
        onSaved={(saved) => {
          reload()
          if (!form.role) {
            setDraft(null)
            setChosenRoleId(saved.id)
          }
        }}
      />

      <ConfirmDialog
        open={pendingRoleId !== null}
        title="Discard unsaved changes?"
        message={`Your changes to "${selectedRole.name}" haven't been saved.`}
        confirmLabel="Discard changes"
        onConfirm={() => {
          setDraft(null)
          setChosenRoleId(pendingRoleId)
          setPendingRoleId(null)
        }}
        onClose={() => setPendingRoleId(null)}
      />
    </>
  )
}
