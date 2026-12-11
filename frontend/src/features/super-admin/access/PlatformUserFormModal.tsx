import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { FormField } from '@/components/form/FormField'
import { SelectInput } from '@/components/form/SelectInput'
import { TextInput } from '@/components/form/TextInput'
import { companyProfileSchema } from '@/features/registration/registrationSchemas'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/hooks/useToast'
import { getErrorMessage } from '@/services/api/apiError'
import { platformUserService } from '@/services/platform/platformUserService'
import type { PlatformRole, PlatformUser } from '@/types/platform'

/** Add a platform user (sends an invitation) or edit an existing one. */

const userSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required.'),
  email: companyProfileSchema.shape.businessEmail,
  phone: companyProfileSchema.shape.contactNumber,
  roleId: z.string().min(1, 'Select a role.'),
})
type UserFormValues = z.infer<typeof userSchema>

interface PlatformUserFormModalProps {
  open: boolean
  user: PlatformUser | null
  roles: PlatformRole[]
  onClose: () => void
  onSaved: () => void
}

export function PlatformUserFormModal({ open, user, roles, onClose, onSaved }: PlatformUserFormModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={user ? `Edit ${user.fullName}` : 'Add Platform User'}
      description={user ? undefined : 'They will receive an email invitation to set their password.'}
    >
      <UserForm user={user} roles={roles} onClose={onClose} onSaved={onSaved} />
    </Modal>
  )
}

function UserForm({ user, roles, onClose, onSaved }: Omit<PlatformUserFormModalProps, 'open'>) {
  const toast = useToast()
  const { user: currentUser } = useAuth()
  const isSelf = user?.id === currentUser?.id

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<UserFormValues>({
    resolver: zodResolver(userSchema),
    defaultValues: user
      ? { fullName: user.fullName, email: user.email, phone: user.phone, roleId: user.roleId }
      : { fullName: '', email: '', phone: '', roleId: '' },
  })

  async function onSubmit(values: UserFormValues) {
    try {
      if (user) await platformUserService.update(user.id, values)
      else await platformUserService.create(values)
      toast.success(user ? `${values.fullName}'s account was updated.` : `Invitation sent to ${values.email}.`)
      onSaved()
      onClose()
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <FormField label="Full name" htmlFor="pu-name" required error={errors.fullName?.message}>
        <TextInput id="pu-name" hasError={!!errors.fullName} {...register('fullName')} />
      </FormField>
      <FormField label="Work email" htmlFor="pu-email" required error={errors.email?.message}>
        <TextInput id="pu-email" type="email" placeholder="name@stockpulse.pk" hasError={!!errors.email} {...register('email')} />
      </FormField>
      <FormField label="Phone" htmlFor="pu-phone" required error={errors.phone?.message}>
        <TextInput id="pu-phone" type="tel" placeholder="+92 300 1234567" hasError={!!errors.phone} {...register('phone')} />
      </FormField>
      <FormField
        label="Platform role"
        htmlFor="pu-role"
        required
        error={errors.roleId?.message}
        hint={isSelf ? "You can't change your own role." : 'Decides what this user can see and do.'}
      >
        {isSelf ? (
          <>
            {/* Shown read-only; the hidden input still sends the (unchanged) role. */}
            <TextInput id="pu-role" readOnly value={roles.find((role) => role.id === user?.roleId)?.name ?? ''} />
            <input type="hidden" {...register('roleId')} />
          </>
        ) : (
          <SelectInput
            id="pu-role"
            placeholder="Select role"
            options={roles.map((role) => ({ value: role.id, label: role.name }))}
            hasError={!!errors.roleId}
            {...register('roleId')}
          />
        )}
      </FormField>
      <div className="flex justify-end gap-3 border-t border-outline-variant pt-4">
        <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          {user ? 'Save Changes' : 'Send Invitation'}
        </Button>
      </div>
    </form>
  )
}
