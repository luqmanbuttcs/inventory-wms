import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import type { z } from 'zod'
import { FormField } from '@/components/form/FormField'
import { SelectInput } from '@/components/form/SelectInput'
import { TextInput } from '@/components/form/TextInput'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { useToast } from '@/hooks/useToast'
import { getErrorMessage } from '@/services/api/apiError'
import { binCode, locationService } from '@/services/company/locationService'
import type { BinRow, RackRow, ZoneUsage } from '@/types/workspace'
import { toOptions } from '@/utils/options'
import { BIN_TYPE_LABELS } from '../companyOptions'
import { binSchema } from './locationSchemas'

/**
 * Add one bin to a rack, or change an existing bin's type and capacity.
 * The full code (e.g. A-R02-B08) is shown before saving because it is printed on the label.
 */
interface BinFormModalProps {
  open: boolean
  bin: BinRow | null
  zones: ZoneUsage[]
  racks: RackRow[]
  onClose: () => void
  onSaved: () => void
}

type BinInputValues = z.input<typeof binSchema>
type BinValues = z.output<typeof binSchema>

export function BinFormModal(props: BinFormModalProps) {
  return (
    <Modal open={props.open} onClose={props.onClose} title={props.bin ? `Edit Bin ${props.bin.code}` : 'Add Bin'} size="sm">
      <BinForm {...props} />
    </Modal>
  )
}

function BinForm({ bin, zones, racks, onClose, onSaved }: Omit<BinFormModalProps, 'open'>) {
  const toast = useToast()
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<BinInputValues, unknown, BinValues>({
    resolver: zodResolver(binSchema),
    defaultValues: bin
      ? { rackId: bin.rackId, binNumber: Number(bin.code.split('-B')[1]), type: bin.type, capacityUnits: bin.capacityUnits }
      : { rackId: racks[0]?.id ?? '', binNumber: 1, type: 'storage', capacityUnits: 60 },
  })
  const rackId = useWatch({ control, name: 'rackId' })
  const binNumber = Number(useWatch({ control, name: 'binNumber' }))
  const rack = racks.find((item) => item.id === rackId)
  const previewCode = rack && binNumber > 0 ? binCode(rack.zoneCode, rack.code, binNumber) : '—'

  async function onSubmit(values: BinValues) {
    try {
      if (bin) await locationService.updateBin(bin.id, { type: values.type, capacityUnits: values.capacityUnits })
      else await locationService.createBin(values)
      toast.success(bin ? `Bin ${bin.code} updated.` : `Bin ${previewCode} added.`)
      onSaved()
      onClose()
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  const zoneName = (zoneId: string) => zones.find((zone) => zone.id === zoneId)?.name ?? ''

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <FormField label="Rack" htmlFor="bin-rack" required error={errors.rackId?.message}>
        <SelectInput
          id="bin-rack"
          disabled={!!bin}
          placeholder="Select rack"
          options={racks.map((item) => ({ value: item.id, label: `${item.zoneCode}-${item.code} (${zoneName(item.zoneId)})` }))}
          {...register('rackId')}
        />
      </FormField>
      <div className="grid grid-cols-2 gap-4">
        <FormField label="Bin number" htmlFor="bin-number" required error={errors.binNumber?.message}>
          <TextInput
            id="bin-number"
            type="number"
            min={1}
            max={99}
            readOnly={!!bin}
            hasError={!!errors.binNumber}
            {...register('binNumber')}
          />
        </FormField>
        <FormField label="Capacity (units)" htmlFor="bin-capacity" required error={errors.capacityUnits?.message}>
          <TextInput id="bin-capacity" type="number" min={1} hasError={!!errors.capacityUnits} {...register('capacityUnits')} />
        </FormField>
      </div>
      <FormField label="Bin type" htmlFor="bin-type" required>
        <SelectInput id="bin-type" options={toOptions(BIN_TYPE_LABELS)} {...register('type')} />
      </FormField>
      <p className="rounded-md bg-surface-low px-3 py-2 text-body-sm">
        Location code: <span className="font-mono font-semibold">{bin?.code ?? previewCode}</span>
      </p>
      <div className="flex justify-end gap-3 border-t border-outline-variant pt-4">
        <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          {bin ? 'Save Changes' : 'Add Bin'}
        </Button>
      </div>
    </form>
  )
}
