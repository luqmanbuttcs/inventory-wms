import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { FormField } from '@/components/form/FormField'
import { SelectInput } from '@/components/form/SelectInput'
import { TextArea } from '@/components/form/TextArea'
import { TextInput } from '@/components/form/TextInput'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { useToast } from '@/hooks/useToast'
import { getErrorMessage } from '@/services/api/apiError'
import { roleService } from '@/services/platform/roleService'
import type { PlatformRole } from '@/types/platform'

/** Create a role (optionally copying another role's permissions) or rename an existing one. */

const roleSchema = z.object({
  name: z.string().trim().min(3, 'Role name must be at least 3 characters.').max(40, 'Keep the name under 40 characters.'),
  description: z.string().trim().min(5, 'Describe what this role is for.').max(160, 'Keep it under 160 characters.'),
  copyFromRoleId: z.string(),
})
type RoleFormValues = z.infer<typeof roleSchema>

interface RoleFormModalProps {
  open: boolean
  role: PlatformRole | null
  roles: PlatformRole[]
  onClose: () => void
  onSaved: (role: PlatformRole) => void
}

export function RoleFormModal({ open, role, roles, onClose, onSaved }: RoleFormModalProps) {
  return (
    <Modal open={open} onClose={onClose} title={role ? `Edit ${role.name}` : 'Create Role'}>
      <RoleForm role={role} roles={roles} onClose={onClose} onSaved={onSaved} />
    </Modal>
  )
}

function RoleForm({ role, roles, onClose, onSaved }: Omit<RoleFormModalProps, 'open'>) {
  const toast = useToast()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RoleFormValues>({
    resolver: zodResolver(roleSchema),
    defaultValues: { name: role?.name ?? '', description: role?.description ?? '', copyFromRoleId: '' },
  })

  async function onSubmit(values: RoleFormValues) {
    try {
      const saved = role
        ? await roleService.update(role.id, { name: values.name, description: values.description })
        : await roleService.create({ ...values, copyFromRoleId: values.copyFromRoleId || undefined })
      toast.success(`Role "${saved.name}" has been ${role ? 'updated' : 'created'}.`)
      onSaved(saved)
      onClose()
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <FormField label="Role name" htmlFor="role-name" required error={errors.name?.message}>
        <TextInput id="role-name" hasError={!!errors.name} {...register('name')} />
      </FormField>
      <FormField label="Description" htmlFor="role-description" required error={errors.description?.message}>
        <TextArea id="role-description" rows={2} hasError={!!errors.description} {...register('description')} />
      </FormField>
      {!role && (
        <FormField label="Start with permissions from" htmlFor="role-copy" hint="Optional. You can change every permission afterwards.">
          <SelectInput
            id="role-copy"
            placeholder="Nothing (view companies only)"
            options={roles.map((item) => ({ value: item.id, label: item.name }))}
            {...register('copyFromRoleId')}
          />
        </FormField>
      )}
      <div className="flex justify-end gap-3 border-t border-outline-variant pt-4">
        <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          {role ? 'Save Role' : 'Create Role'}
        </Button>
      </div>
    </form>
  )
}
