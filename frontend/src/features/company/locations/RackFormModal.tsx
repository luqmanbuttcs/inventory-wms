import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import type { z } from 'zod'
import { FormField } from '@/components/form/FormField'
import { SelectInput } from '@/components/form/SelectInput'
import { TextInput } from '@/components/form/TextInput'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { useToast } from '@/hooks/useToast'
import { getErrorMessage } from '@/services/api/apiError'
import { locationService, rackCode } from '@/services/company/locationService'
import type { RackRow, ZoneUsage } from '@/types/workspace'
import { rackSchema } from './locationSchemas'

/** Add a rack to a zone. The next free rack number is suggested. */
interface RackFormModalProps {
  open: boolean
  zones: ZoneUsage[]
  racks: RackRow[]
  defaultZoneId: string
  onClose: () => void
  onSaved: () => void
}

type RackInputValues = z.input<typeof rackSchema>
type RackValues = z.output<typeof rackSchema>

export function RackFormModal(props: RackFormModalProps) {
  return (
    <Modal open={props.open} onClose={props.onClose} title="Add Rack" size="sm">
      <RackForm {...props} />
    </Modal>
  )
}

function nextRackNumber(racks: RackRow[], zoneId: string): number {
  const numbers = racks.filter((rack) => rack.zoneId === zoneId).map((rack) => Number(rack.code.slice(1)))
  return numbers.length ? Math.max(...numbers) + 1 : 1
}

function RackForm({ zones, racks, defaultZoneId, onClose, onSaved }: Omit<RackFormModalProps, 'open'>) {
  const toast = useToast()
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<RackInputValues, unknown, RackValues>({
    resolver: zodResolver(rackSchema),
    defaultValues: { zoneId: defaultZoneId, rackNumber: nextRackNumber(racks, defaultZoneId), levels: 4 },
  })

  async function onSubmit(values: RackValues) {
    try {
      const rack = await locationService.createRack({ zoneId: values.zoneId, code: rackCode(values.rackNumber), levels: values.levels })
      toast.success(`Rack ${rack.code} added. Add bins to it next.`)
      onSaved()
      onClose()
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <FormField label="Zone" htmlFor="rack-zone" required error={errors.zoneId?.message}>
        <SelectInput
          id="rack-zone"
          options={zones.map((zone) => ({ value: zone.id, label: `${zone.code} – ${zone.name}` }))}
          {...register('zoneId', { onChange: (event) => setValue('rackNumber', nextRackNumber(racks, event.target.value)) })}
        />
      </FormField>
      <div className="grid grid-cols-2 gap-4">
        <FormField label="Rack number" htmlFor="rack-number" required hint="Becomes R01, R02…" error={errors.rackNumber?.message}>
          <TextInput id="rack-number" type="number" min={1} max={99} hasError={!!errors.rackNumber} {...register('rackNumber')} />
        </FormField>
        <FormField label="Shelf levels" htmlFor="rack-levels" required error={errors.levels?.message}>
          <TextInput id="rack-levels" type="number" min={1} max={12} hasError={!!errors.levels} {...register('levels')} />
        </FormField>
      </div>
      <div className="flex justify-end gap-3 border-t border-outline-variant pt-4">
        <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          Add Rack
        </Button>
      </div>
    </form>
  )
}
