import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Checkbox } from '@/components/form/Checkbox'
import { FormField } from '@/components/form/FormField'
import { TextInput } from '@/components/form/TextInput'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { useToast } from '@/hooks/useToast'
import { ApiError, getErrorMessage } from '@/services/api/apiError'
import { catalogSettingsService } from '@/services/company/catalogSettingsService'
import type { Brand, Category } from '@/types/workspace'

/** Add or edit a product category and choose the brands sold in it. A new brand can be added right here. */
const categorySchema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^[A-Za-z]{2,4}$/, 'Use 2–4 letters, e.g. TEA.')
    .transform((value) => value.toUpperCase()),
  name: z.string().trim().min(2, 'Name is required.').max(40, 'Keep the name under 40 characters.'),
  description: z.string().trim().max(160, 'Keep it under 160 characters.'),
  brandIds: z.array(z.string()),
})
type CategoryInputValues = z.input<typeof categorySchema>
type CategoryValues = z.output<typeof categorySchema>

interface CategoryFormModalProps {
  open: boolean
  category: Category | null
  brands: Brand[]
  onClose: () => void
  onSaved: () => void
}

export function CategoryFormModal(props: CategoryFormModalProps) {
  return (
    <Modal open={props.open} onClose={props.onClose} size="lg" title={props.category ? `Edit ${props.category.name}` : 'Add Category'}>
      <CategoryForm {...props} />
    </Modal>
  )
}

function CategoryForm({ category, brands, onClose, onSaved }: Omit<CategoryFormModalProps, 'open'>) {
  const toast = useToast()
  const [newBrand, setNewBrand] = useState('')
  const [isAddingBrand, setIsAddingBrand] = useState(false)
  const {
    register,
    handleSubmit,
    control,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CategoryInputValues, unknown, CategoryValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: category ?? { code: '', name: '', description: '', brandIds: [] },
  })
  const brandIds = useWatch({ control, name: 'brandIds' }) ?? []

  function toggleBrand(brandId: string) {
    setValue('brandIds', brandIds.includes(brandId) ? brandIds.filter((id) => id !== brandId) : [...brandIds, brandId], {
      shouldDirty: true,
    })
  }

  async function addBrand() {
    if (newBrand.trim().length < 2) {
      toast.error('Enter a brand name of at least 2 characters.')
      return
    }
    setIsAddingBrand(true)
    try {
      const brand = await catalogSettingsService.createBrand(newBrand)
      setValue('brandIds', [...brandIds, brand.id], { shouldDirty: true })
      setNewBrand('')
      toast.success(`Brand ${brand.name} added.`)
      onSaved() // reload so the new brand appears in the list
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setIsAddingBrand(false)
    }
  }

  async function onSubmit(values: CategoryValues) {
    try {
      await catalogSettingsService.saveCategory(values, category?.id)
      toast.success(category ? `${values.name} updated.` : `${values.name} added.`)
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
        <FormField label="Code" htmlFor="cat-code" required error={errors.code?.message}>
          <TextInput id="cat-code" mono maxLength={4} placeholder="TEA" hasError={!!errors.code} {...register('code')} />
        </FormField>
        <div className="sm:col-span-2">
          <FormField label="Name" htmlFor="cat-name" required error={errors.name?.message}>
            <TextInput id="cat-name" placeholder="Tea & Beverages" hasError={!!errors.name} {...register('name')} />
          </FormField>
        </div>
      </div>
      <FormField label="Description" htmlFor="cat-description" error={errors.description?.message}>
        <TextInput id="cat-description" hasError={!!errors.description} {...register('description')} />
      </FormField>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-2 text-label-md text-on-surface">Brands in this category</legend>
        <div className="grid max-h-48 gap-2 overflow-y-auto rounded-md border border-outline-variant p-3 sm:grid-cols-3">
          {brands
            .filter((brand) => brand.isActive)
            .map((brand) => (
              <Checkbox key={brand.id} label={brand.name} checked={brandIds.includes(brand.id)} onChange={() => toggleBrand(brand.id)} />
            ))}
        </div>
        <div className="flex gap-2">
          <TextInput
            aria-label="New brand name"
            placeholder="New brand, e.g. Lipton"
            value={newBrand}
            onChange={(event) => setNewBrand(event.target.value)}
            onKeyDown={(event) => {
              // Enter adds the brand instead of submitting the whole form.
              if (event.key === 'Enter') {
                event.preventDefault()
                addBrand()
              }
            }}
          />
          <Button variant="secondary" isLoading={isAddingBrand} onClick={addBrand}>
            Add Brand
          </Button>
        </div>
      </fieldset>

      <div className="flex justify-end gap-3 border-t border-outline-variant pt-4">
        <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          {category ? 'Save Changes' : 'Add Category'}
        </Button>
      </div>
    </form>
  )
}
