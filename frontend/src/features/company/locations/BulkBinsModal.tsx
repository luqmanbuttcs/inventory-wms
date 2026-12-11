import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import type { z } from 'zod'
import { FormField } from '@/components/form/FormField'
import { SelectInput } from '@/components/form/SelectInput'
import { TextInput } from '@/components/form/TextInput'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { useToast } from '@/hooks/useToast'
import { getErrorMessage } from '@/services/api/apiError'
import { binCode, locationService, rackCode } from '@/services/company/locationService'
import type { RackRow, ZoneUsage } from '@/types/workspace'
import { formatNumber } from '@/utils/format'
import { toOptions } from '@/utils/options'
import { BIN_TYPE_LABELS } from '../companyOptions'
import { bulkBinSchema } from './locationSchemas'

/**
 * Create many bins at once: racks R{from}..R{to} with N bins each.
 * A live preview shows the first and last codes and how many bins will be made.
 * Codes that already exist are skipped, so running it twice is safe.
 */
interface BulkBinsModalProps {
  open: boolean
  zones: ZoneUsage[]
  racks: RackRow[]
  defaultZoneId: string
  onClose: () => void
  onSaved: () => void
}

type BulkInputValues = z.input<typeof bulkBinSchema>
type BulkValues = z.output<typeof bulkBinSchema>

export function BulkBinsModal(props: BulkBinsModalProps) {
  return (
    <Modal open={props.open} onClose={props.onClose} title="Bulk Create Bin Locations" size="lg">
      <BulkForm {...props} />
    </Modal>
  )
}

function nextRack(racks: RackRow[], zoneId: string) {
  const numbers = racks.filter((rack) => rack.zoneId === zoneId).map((rack) => Number(rack.code.slice(1)))
  return numbers.length ? Math.max(...numbers) + 1 : 1
}

function BulkForm({ zones, racks, defaultZoneId, onClose, onSaved }: Omit<BulkBinsModalProps, 'open'>) {
  const toast = useToast()
  const first = nextRack(racks, defaultZoneId)
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<BulkInputValues, unknown, BulkValues>({
    resolver: zodResolver(bulkBinSchema),
    defaultValues: {
      zoneId: defaultZoneId,
      rackFrom: first,
      rackTo: first + 3,
      binsPerRack: 10,
      levels: 4,
      type: 'storage',
      capacityUnits: 60,
    },
  })

  const watched = useWatch({ control })
  const zone = zones.find((item) => item.id === watched.zoneId)
  const rackFrom = Number(watched.rackFrom)
  const rackTo = Number(watched.rackTo)
  const binsPerRack = Number(watched.binsPerRack)
  const isValidRange = zone && rackFrom >= 1 && rackTo >= rackFrom && binsPerRack >= 1
  const total = isValidRange ? (rackTo - rackFrom + 1) * binsPerRack : 0

  async function onSubmit(values: BulkValues) {
    try {
      const result = await locationService.bulkCreate(values)
      const skippedText = result.skipped ? ` ${result.skipped} already existed and were skipped.` : ''
      toast.success(`${result.created} bin locations created.${skippedText}`)
      onSaved()
      onClose()
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <FormField label="Zone" htmlFor="bulk-zone" required error={errors.zoneId?.message}>
        <SelectInput
          id="bulk-zone"
          options={zones.map((item) => ({ value: item.id, label: `${item.code} – ${item.name}` }))}
          {...register('zoneId', {
            onChange: (event) => {
              const start = nextRack(racks, event.target.value)
              setValue('rackFrom', start)
              setValue('rackTo', start + 3)
            },
          })}
        />
      </FormField>
      <div className="grid gap-4 sm:grid-cols-4">
        <FormField label="First rack" htmlFor="bulk-from" required error={errors.rackFrom?.message}>
          <TextInput id="bulk-from" type="number" min={1} max={99} hasError={!!errors.rackFrom} {...register('rackFrom')} />
        </FormField>
        <FormField label="Last rack" htmlFor="bulk-to" required error={errors.rackTo?.message}>
          <TextInput id="bulk-to" type="number" min={1} max={99} hasError={!!errors.rackTo} {...register('rackTo')} />
        </FormField>
        <FormField label="Bins per rack" htmlFor="bulk-bins" required error={errors.binsPerRack?.message}>
          <TextInput id="bulk-bins" type="number" min={1} max={50} hasError={!!errors.binsPerRack} {...register('binsPerRack')} />
        </FormField>
        <FormField label="Shelf levels" htmlFor="bulk-levels" required hint="For new racks." error={errors.levels?.message}>
          <TextInput id="bulk-levels" type="number" min={1} max={12} hasError={!!errors.levels} {...register('levels')} />
        </FormField>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Bin type" htmlFor="bulk-type" required>
          <SelectInput id="bulk-type" options={toOptions(BIN_TYPE_LABELS)} {...register('type')} />
        </FormField>
        <FormField label="Capacity per bin (units)" htmlFor="bulk-capacity" required error={errors.capacityUnits?.message}>
          <TextInput id="bulk-capacity" type="number" min={1} hasError={!!errors.capacityUnits} {...register('capacityUnits')} />
        </FormField>
      </div>

      <Alert variant="info" title="Preview">
        {isValidRange && zone ? (
          <>
            <span className="font-mono">{binCode(zone.code, rackCode(rackFrom), 1)}</span> to{' '}
            <span className="font-mono">{binCode(zone.code, rackCode(rackTo), binsPerRack)}</span>: {formatNumber(total)} bins across{' '}
            {rackTo - rackFrom + 1} racks. Existing codes are skipped.
          </>
        ) : (
          'Fill in the range to see which codes will be created.'
        )}
      </Alert>

      <div className="flex justify-end gap-3 border-t border-outline-variant pt-4">
        <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          Create {total > 0 ? formatNumber(total) : ''} Bins
        </Button>
      </div>
    </form>
  )
}
