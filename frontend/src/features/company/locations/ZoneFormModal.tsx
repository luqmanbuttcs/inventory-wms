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
import { locationService } from '@/services/company/locationService'
import type { Zone } from '@/types/workspace'
import { toOptions } from '@/utils/options'
import { ZONE_TYPE_LABELS } from '../companyOptions'

/** Add a zone to a warehouse, or rename / re-type an existing one. The zone code can't change (it is printed on labels). */
const zoneSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^[A-Za-z]{1,2}$/, 'Use 1–2 letters, e.g. A or CS.')
    .transform((value) => value.toUpperCase()),
  name: z.string().trim().min(3, 'Name is required.').max(40, 'Keep the name under 40 characters.'),
  type: z.enum(['ambient', 'cold', 'bulk', 'receiving', 'dispatch', 'quarantine']),
})

interface ZoneFormModalProps {
  open: boolean
  warehouseId: string
  zone: Zone | null
  onClose: () => void
  onSaved: () => void
}

export function ZoneFormModal({ open, warehouseId, zone, onClose, onSaved }: ZoneFormModalProps) {
  return (
    <Modal open={open} onClose={onClose} title={zone ? `Edit Zone ${zone.code}` : 'Add Zone'}>
      <ZoneForm warehouseId={warehouseId} zone={zone} onClose={onClose} onSaved={onSaved} />
    </Modal>
  )
}

function ZoneForm({ warehouseId, zone, onClose, onSaved }: Omit<ZoneFormModalProps, 'open'>) {
  const toast = useToast()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<z.input<typeof zoneSchema>, unknown, z.output<typeof zoneSchema>>({
    resolver: zodResolver(zoneSchema),
    defaultValues: zone ?? { code: '', name: '', type: 'ambient' },
  })

  async function onSubmit(values: z.output<typeof zoneSchema>) {
    try {
      if (zone) await locationService.updateZone(zone.id, { name: values.name, type: values.type })
      else await locationService.createZone(warehouseId, values)
      toast.success(zone ? `Zone ${zone.code} updated.` : `Zone ${values.code} added.`)
      onSaved()
      onClose()
    } catch (error) {
      if (error instanceof ApiError && error.code === 'CODE_TAKEN') setError('code', { message: error.message })
      else toast.error(getErrorMessage(error))
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <FormField label="Code" htmlFor="zone-code" required error={errors.code?.message} hint={zone ? 'Codes cannot change.' : undefined}>
          <TextInput id="zone-code" mono maxLength={2} placeholder="E" readOnly={!!zone} hasError={!!errors.code} {...register('code')} />
        </FormField>
        <div className="sm:col-span-2">
          <FormField label="Name" htmlFor="zone-name" required error={errors.name?.message}>
            <TextInput id="zone-name" placeholder="Fast-moving FMCG" hasError={!!errors.name} {...register('name')} />
          </FormField>
        </div>
      </div>
      <FormField label="Zone type" htmlFor="zone-type" required>
        <SelectInput id="zone-type" options={toOptions(ZONE_TYPE_LABELS)} {...register('type')} />
      </FormField>
      <div className="flex justify-end gap-3 border-t border-outline-variant pt-4">
        <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          {zone ? 'Save Changes' : 'Add Zone'}
        </Button>
      </div>
    </form>
  )
}
