import { useCallback } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { FormField } from '@/components/form/FormField'
import { SelectInput } from '@/components/form/SelectInput'
import { TextInput } from '@/components/form/TextInput'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { PROVINCE_OPTIONS } from '@/config/pakistan'
import { useAsync } from '@/hooks/useAsync'
import { useToast } from '@/hooks/useToast'
import { useWorkspace } from '@/hooks/useWorkspace'
import { ApiError, getErrorMessage } from '@/services/api/apiError'
import { facilityService } from '@/services/company/facilityService'
import { staffService } from '@/services/company/staffService'
import type { Facility, FacilityKind } from '@/types/workspace'
import { BRANCH_TYPES, FACILITY_TYPE_LABELS, WAREHOUSE_TYPES } from '../companyOptions'
import { facilitySchema, type FacilityFormValues } from './facilitySchema'

/** Add or edit a warehouse or branch. The kind is chosen by the button that opened the form. */
interface FacilityFormModalProps {
  open: boolean
  kind: FacilityKind
  facility: Facility | null
  onClose: () => void
  onSaved: (facility: Facility) => void
}

export function FacilityFormModal({ open, kind, facility, onClose, onSaved }: FacilityFormModalProps) {
  const label = kind === 'warehouse' ? 'Warehouse' : 'Branch'
  return (
    <Modal open={open} onClose={onClose} size="lg" title={facility ? `Edit ${facility.name}` : `Add ${label}`}>
      <FacilityForm kind={kind} facility={facility} onClose={onClose} onSaved={onSaved} />
    </Modal>
  )
}

/** "Lahore" -> "LAH" (used to suggest a code such as WH-LAH-05). */
function suggestCode(kind: FacilityKind, city: string, count: number): string {
  const cityPart =
    city
      .replace(/[^A-Za-z]/g, '')
      .slice(0, 3)
      .toUpperCase() || 'NEW'
  return `${kind === 'warehouse' ? 'WH' : 'BR'}-${cityPart}-${String(count + 1).padStart(2, '0')}`
}

function FacilityForm({ kind, facility, onClose, onSaved }: Omit<FacilityFormModalProps, 'open'>) {
  const toast = useToast()
  const { workspace, reloadWorkspace } = useWorkspace()
  const loadStaff = useCallback(() => staffService.listOptions(), [])
  const { data: staff = [] } = useAsync(loadStaff)

  const facilities = workspace?.facilities ?? []
  const activeWarehouses = facilities.filter((item) => item.kind === 'warehouse' && item.status === 'active' && item.id !== facility?.id)
  const types = kind === 'warehouse' ? WAREHOUSE_TYPES : BRANCH_TYPES

  const {
    register,
    handleSubmit,
    control,
    setValue,
    setError,
    getFieldState,
    formState: { errors, isSubmitting },
  } = useForm<FacilityFormValues>({
    resolver: zodResolver(facilitySchema),
    defaultValues: facility
      ? {
          ...facility,
          managerId: facility.managerId ?? '',
          supplyWarehouseId: facility.supplyWarehouseId ?? '',
        }
      : {
          kind,
          code: '',
          name: '',
          type: kind === 'warehouse' ? 'regional_warehouse' : 'sales_branch',
          address: '',
          city: '',
          province: 'Punjab',
          phone: '',
          managerId: '',
          openingHours: kind === 'warehouse' ? 'Mon–Sat, 08:00–20:00' : 'Mon–Sat, 09:00–21:00',
          supplyWarehouseId: activeWarehouses[0]?.id ?? '',
        },
  })
  const city = useWatch({ control, name: 'city' })

  async function onSubmit(values: FacilityFormValues) {
    const input = { ...values, managerId: values.managerId || null, supplyWarehouseId: values.supplyWarehouseId || null }
    try {
      const saved = facility ? await facilityService.update(facility.id, input) : await facilityService.create(input)
      toast.success(facility ? `${saved.name} was updated.` : `${saved.name} was added.`)
      reloadWorkspace() // the top-bar picker lists facilities
      onSaved(saved)
      onClose()
    } catch (saveError) {
      if (saveError instanceof ApiError && saveError.code === 'CODE_TAKEN') setError('code', { message: saveError.message })
      else toast.error(getErrorMessage(saveError))
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Name" htmlFor="fac-name" required error={errors.name?.message}>
          <TextInput
            id="fac-name"
            placeholder={kind === 'warehouse' ? 'Multan Regional Warehouse' : 'Gulberg Branch'}
            hasError={!!errors.name}
            {...register('name')}
          />
        </FormField>
        <FormField
          label="Type"
          htmlFor="fac-type"
          required
          hint={kind === 'warehouse' ? 'Only one primary warehouse: choosing it makes the current one regional.' : undefined}
          error={errors.type?.message}
        >
          <SelectInput
            id="fac-type"
            options={types.map((type) => ({ value: type, label: FACILITY_TYPE_LABELS[type] }))}
            hasError={!!errors.type}
            {...register('type')}
          />
        </FormField>
        <FormField label="City" htmlFor="fac-city" required error={errors.city?.message}>
          <TextInput
            id="fac-city"
            hasError={!!errors.city}
            {...register('city', {
              // Suggest a code from the city while the user hasn't typed their own.
              onChange: (event) => {
                if (!facility && !getFieldState('code').isDirty) {
                  setValue('code', suggestCode(kind, event.target.value, facilities.filter((item) => item.kind === kind).length))
                }
              },
            })}
          />
        </FormField>
        <FormField label="Code" htmlFor="fac-code" required hint="Printed on documents and labels." error={errors.code?.message}>
          <TextInput
            id="fac-code"
            mono
            placeholder={suggestCode(kind, city, facilities.length)}
            hasError={!!errors.code}
            {...register('code')}
          />
        </FormField>
        <div className="sm:col-span-2">
          <FormField label="Address" htmlFor="fac-address" required error={errors.address?.message}>
            <TextInput id="fac-address" hasError={!!errors.address} {...register('address')} />
          </FormField>
        </div>
        <FormField label="Province" htmlFor="fac-province" required error={errors.province?.message}>
          <SelectInput
            id="fac-province"
            options={PROVINCE_OPTIONS}
            placeholder="Select province"
            hasError={!!errors.province}
            {...register('province')}
          />
        </FormField>
        <FormField label="Phone" htmlFor="fac-phone" required error={errors.phone?.message}>
          <TextInput id="fac-phone" type="tel" placeholder="+92 61 4512345" hasError={!!errors.phone} {...register('phone')} />
        </FormField>
        <FormField label="Manager" htmlFor="fac-manager" hint="Optional. Active staff only.">
          <SelectInput
            id="fac-manager"
            placeholder="Not assigned"
            options={staff.map((member) => ({ value: member.id, label: `${member.fullName} – ${member.roleName}` }))}
            {...register('managerId')}
          />
        </FormField>
        <FormField label="Opening hours" htmlFor="fac-hours" error={errors.openingHours?.message}>
          <TextInput id="fac-hours" hasError={!!errors.openingHours} {...register('openingHours')} />
        </FormField>
        {kind === 'branch' && (
          <div className="sm:col-span-2">
            <FormField label="Supplied by warehouse" htmlFor="fac-supply" required error={errors.supplyWarehouseId?.message}>
              <SelectInput
                id="fac-supply"
                placeholder="Select warehouse"
                options={activeWarehouses.map((item) => ({ value: item.id, label: `${item.code} • ${item.name}` }))}
                hasError={!!errors.supplyWarehouseId}
                {...register('supplyWarehouseId')}
              />
            </FormField>
          </div>
        )}
      </div>
      <div className="flex justify-end gap-3 border-t border-outline-variant pt-4">
        <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          {facility ? 'Save Changes' : `Add ${kind === 'warehouse' ? 'Warehouse' : 'Branch'}`}
        </Button>
      </div>
    </form>
  )
}
