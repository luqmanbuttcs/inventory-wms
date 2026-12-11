import { useCallback } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Checkbox } from '@/components/form/Checkbox'
import { FormField } from '@/components/form/FormField'
import { SelectInput } from '@/components/form/SelectInput'
import { TextInput } from '@/components/form/TextInput'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { companyProfileSchema } from '@/features/registration/registrationSchemas'
import { useAsync } from '@/hooks/useAsync'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/hooks/useToast'
import { useWorkspace } from '@/hooks/useWorkspace'
import { ApiError, getErrorMessage } from '@/services/api/apiError'
import { companyRoleService } from '@/services/company/companyRoleService'
import { staffService } from '@/services/company/staffService'
import type { StaffRow } from '@/types/workspace'
import { WAREHOUSE_SCOPE_LABELS } from '../companyOptions'

/**
 * Invite a staff member or edit one: name, contact, role and which warehouses/branches they work in.
 * "All facilities" is stored as an empty list.
 */
const staffSchema = z
  .object({
    fullName: z.string().trim().min(3, 'Full name is required.').max(60, 'Keep the name under 60 characters.'),
    email: z.string().trim().min(1, 'Email is required.').pipe(z.email('Enter a valid email address.')),
    phone: companyProfileSchema.shape.contactNumber,
    roleId: z.string().min(1, 'Choose a role.'),
    access: z.enum(['all', 'selected']),
    facilityIds: z.array(z.string()),
  })
  .refine((values) => values.access === 'all' || values.facilityIds.length > 0, {
    path: ['facilityIds'],
    message: 'Pick at least one warehouse or branch.',
  })
type StaffFormValues = z.infer<typeof staffSchema>

interface StaffFormModalProps {
  open: boolean
  member: StaffRow | null
  onClose: () => void
  onSaved: () => void
}

export function StaffFormModal(props: StaffFormModalProps) {
  return (
    <Modal
      open={props.open}
      onClose={props.onClose}
      size="lg"
      title={props.member ? `Edit ${props.member.fullName}` : 'Invite Staff Member'}
    >
      <StaffForm {...props} />
    </Modal>
  )
}

function StaffForm({ member, onClose, onSaved }: Omit<StaffFormModalProps, 'open'>) {
  const toast = useToast()
  const { user } = useAuth()
  const { workspace } = useWorkspace()
  const loadRoles = useCallback(() => companyRoleService.list(), [])
  const { data: roles = [] } = useAsync(loadRoles)

  const facilities = (workspace?.facilities ?? []).filter(
    (facility) => facility.status === 'active' || member?.facilityIds.includes(facility.id),
  )
  const isSelf = member?.id === user?.id
  const isRoleLocked = Boolean(member && (member.isOwner || isSelf))

  const {
    register,
    handleSubmit,
    control,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<StaffFormValues>({
    resolver: zodResolver(staffSchema),
    defaultValues: member
      ? {
          fullName: member.fullName,
          email: member.email,
          phone: member.phone,
          roleId: member.roleId,
          access: member.facilityIds.length ? 'selected' : 'all',
          facilityIds: member.facilityIds,
        }
      : { fullName: '', email: '', phone: '', roleId: '', access: 'selected', facilityIds: [] },
  })
  const access = useWatch({ control, name: 'access' })
  const facilityIds = useWatch({ control, name: 'facilityIds' })
  const roleId = useWatch({ control, name: 'roleId' })
  const role = roles.find((item) => item.id === roleId)

  function toggleFacility(facilityId: string) {
    setValue(
      'facilityIds',
      facilityIds.includes(facilityId) ? facilityIds.filter((id) => id !== facilityId) : [...facilityIds, facilityId],
      {
        shouldDirty: true,
        shouldValidate: !!errors.facilityIds,
      },
    )
  }

  async function onSubmit(values: StaffFormValues) {
    const input = {
      fullName: values.fullName,
      email: values.email,
      phone: values.phone,
      roleId: values.roleId,
      facilityIds: values.access === 'all' ? [] : values.facilityIds,
    }
    try {
      if (member) {
        await staffService.update(member.id, input)
        toast.success(`${values.fullName} was updated.`)
      } else {
        await staffService.invite(input)
        toast.success(`Invitation sent to ${values.email}.`)
      }
      onSaved()
      onClose()
    } catch (error) {
      if (error instanceof ApiError && error.code === 'EMAIL_TAKEN') setError('email', { message: error.message })
      else toast.error(getErrorMessage(error))
    }
  }

  const warehouses = facilities.filter((facility) => facility.kind === 'warehouse')
  const branches = facilities.filter((facility) => facility.kind === 'branch')

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Full name" htmlFor="stf-name" required error={errors.fullName?.message}>
          <TextInput id="stf-name" hasError={!!errors.fullName} {...register('fullName')} />
        </FormField>
        <FormField label="Phone" htmlFor="stf-phone" required error={errors.phone?.message}>
          <TextInput id="stf-phone" type="tel" placeholder="+92 300 1234567" hasError={!!errors.phone} {...register('phone')} />
        </FormField>
        <FormField
          label="Work email"
          htmlFor="stf-email"
          required
          hint={member ? undefined : 'The invitation is sent here.'}
          error={errors.email?.message}
        >
          <TextInput id="stf-email" type="email" hasError={!!errors.email} {...register('email')} />
        </FormField>
        <FormField
          label="Role"
          htmlFor="stf-role"
          required
          hint={
            isRoleLocked
              ? member?.isOwner
                ? 'The owner always keeps Company Admin.'
                : "You can't change your own role."
              : role
                ? WAREHOUSE_SCOPE_LABELS[role.warehouseScope]
                : undefined
          }
          error={errors.roleId?.message}
        >
          <SelectInput
            id="stf-role"
            disabled={isRoleLocked}
            placeholder="Choose a role"
            options={roles.map((item) => ({ value: item.id, label: item.name }))}
            hasError={!!errors.roleId}
            {...register('roleId')}
          />
        </FormField>
      </div>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-2 text-label-md">Works at</legend>
        <div className="flex flex-wrap gap-4">
          <label className="flex items-center gap-2 text-body-md">
            <input type="radio" value="all" className="accent-primary" {...register('access')} /> All warehouses and branches
          </label>
          <label className="flex items-center gap-2 text-body-md">
            <input type="radio" value="selected" className="accent-primary" {...register('access')} /> Selected ones only
          </label>
        </div>
        {access === 'selected' && (
          <div
            className="grid gap-4 rounded-md border border-outline-variant p-3 sm:grid-cols-2"
            aria-describedby={errors.facilityIds ? 'stf-facilities-error' : undefined}
          >
            {[
              { label: 'Warehouses', items: warehouses },
              { label: 'Branches', items: branches },
            ].map((group) => (
              <div key={group.label} className="flex flex-col gap-2">
                <p className="text-label-md text-on-surface-variant">{group.label}</p>
                {group.items.length === 0 && <p className="text-body-sm text-on-surface-variant">None</p>}
                {group.items.map((facility) => (
                  <Checkbox
                    key={facility.id}
                    label={
                      <span>
                        <span className="font-mono text-mono-sm">{facility.code}</span> {facility.name}
                      </span>
                    }
                    checked={facilityIds.includes(facility.id)}
                    onChange={() => toggleFacility(facility.id)}
                  />
                ))}
              </div>
            ))}
          </div>
        )}
        {errors.facilityIds && (
          <p id="stf-facilities-error" className="text-body-sm text-error">
            {errors.facilityIds.message}
          </p>
        )}
        {role?.warehouseScope === 'all' && access === 'selected' && (
          <p className="text-body-sm text-on-surface-variant">
            Note: the {role.name} role can see every facility; the selection is used for scheduling and contact lists.
          </p>
        )}
      </fieldset>

      <div className="flex justify-end gap-3 border-t border-outline-variant pt-4">
        <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          {member ? 'Save Changes' : 'Send Invitation'}
        </Button>
      </div>
    </form>
  )
}
