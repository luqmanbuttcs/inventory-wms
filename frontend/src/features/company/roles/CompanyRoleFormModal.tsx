import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { FormField } from '@/components/form/FormField'
import { SelectInput } from '@/components/form/SelectInput'
import { TextInput } from '@/components/form/TextInput'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { useToast } from '@/hooks/useToast'
import { ApiError, getErrorMessage } from '@/services/api/apiError'
import { companyRoleService } from '@/services/company/companyRoleService'
import type { CompanyRole, CompanyRoleWithCount } from '@/types/workspace'
import { toOptions } from '@/utils/options'
import { WAREHOUSE_SCOPE_LABELS } from '../companyOptions'

/** Create a role (optionally copying another role's permissions) or rename/re-describe one. */
const roleSchema = z.object({
  name: z.string().trim().min(3, 'Role name is required.').max(40, 'Keep the name under 40 characters.'),
  description: z.string().trim().max(160, 'Keep it under 160 characters.'),
  warehouseScope: z.enum(['assigned', 'all']),
  copyFromRoleId: z.string(),
})
type RoleFormValues = z.infer<typeof roleSchema>

interface CompanyRoleFormModalProps {
  open: boolean
  role: CompanyRole | null
  roles: CompanyRoleWithCount[]
  onClose: () => void
  onSaved: (role: CompanyRole) => void
}

export function CompanyRoleFormModal(props: CompanyRoleFormModalProps) {
  return (
    <Modal open={props.open} onClose={props.onClose} title={props.role ? `Edit ${props.role.name}` : 'Create Role'}>
      <RoleForm {...props} />
    </Modal>
  )
}

function RoleForm({ role, roles, onClose, onSaved }: Omit<CompanyRoleFormModalProps, 'open'>) {
  const toast = useToast()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RoleFormValues>({
    resolver: zodResolver(roleSchema),
    defaultValues: role ? { ...role, copyFromRoleId: '' } : { name: '', description: '', warehouseScope: 'assigned', copyFromRoleId: '' },
  })

  async function onSubmit(values: RoleFormValues) {
    try {
      const saved = role
        ? await companyRoleService.update(role.id, {
            name: values.name,
            description: values.description,
            warehouseScope: values.warehouseScope,
          })
        : await companyRoleService.create({ ...values, copyFromRoleId: values.copyFromRoleId || undefined })
      toast.success(role ? `${saved.name} updated.` : `${saved.name} created. Now choose its permissions.`)
      onSaved(saved)
      onClose()
    } catch (error) {
      if (error instanceof ApiError && error.code === 'NAME_TAKEN') setError('name', { message: error.message })
      else toast.error(getErrorMessage(error))
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <FormField label="Role name" htmlFor="role-name" required error={errors.name?.message}>
        <TextInput id="role-name" placeholder="Inventory Controller" hasError={!!errors.name} {...register('name')} />
      </FormField>
      <FormField label="Description" htmlFor="role-description" error={errors.description?.message}>
        <TextInput
          id="role-description"
          placeholder="What people with this role do"
          hasError={!!errors.description}
          {...register('description')}
        />
      </FormField>
      <FormField label="Can see" htmlFor="role-scope" hint="Which warehouses and branches people with this role can see.">
        <SelectInput id="role-scope" options={toOptions(WAREHOUSE_SCOPE_LABELS)} {...register('warehouseScope')} />
      </FormField>
      {!role && (
        <FormField label="Start with permissions from" htmlFor="role-copy" hint="Optional. You can change every permission afterwards.">
          <SelectInput
            id="role-copy"
            options={[
              { value: '', label: 'Nothing (view products and inventory only)' },
              ...roles.map((item) => ({ value: item.id, label: item.name })),
            ]}
            {...register('copyFromRoleId')}
          />
        </FormField>
      )}
      <div className="flex justify-end gap-3 border-t border-outline-variant pt-4">
        <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          {role ? 'Save Changes' : 'Create Role'}
        </Button>
      </div>
    </form>
  )
}
