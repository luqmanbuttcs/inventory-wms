import { useState } from 'react'
import { FolderTree, Plus } from 'lucide-react'
import { DataTable, type Column } from '@/components/table/DataTable'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/DataStates'
import { SectionCard } from '@/components/ui/SectionCard'
import { catalogSettingsService } from '@/services/company/catalogSettingsService'
import type { Brand, Category } from '@/types/workspace'
import { formatNumber } from '@/utils/format'
import { ArchiveDialog, type ArchiveTarget } from './ArchiveDialog'
import { CategoryFormModal } from './CategoryFormModal'

/** Product categories and the brands in each. Used to group products, stock and reports. */
interface CategoriesSectionProps {
  categories: Category[]
  brands: Brand[]
  canEdit: boolean
  onChanged: () => void
}

export function CategoriesSection({ categories, brands, canEdit, onChanged }: CategoriesSectionProps) {
  const [form, setForm] = useState<{ open: boolean; category: Category | null }>({ open: false, category: null })
  const [archiveTarget, setArchiveTarget] = useState<ArchiveTarget | null>(null)
  const brandName = (brandId: string) => brands.find((brand) => brand.id === brandId)?.name

  const columns: Column<Category>[] = [
    {
      header: 'Category',
      cell: (category) => (
        <div className="flex flex-col">
          <span className="text-label-lg">{category.name}</span>
          <span className="font-mono text-mono-sm text-on-surface-variant">{category.code}</span>
        </div>
      ),
    },
    {
      header: 'Brands',
      cell: (category) => (
        <span className="text-body-sm">
          {category.brandIds.map(brandName).filter(Boolean).join(', ') || <span className="text-on-surface-variant">None</span>}
        </span>
      ),
    },
    { header: 'Products', cell: (category) => formatNumber(category.productCount), className: 'text-right' },
    {
      header: 'Status',
      cell: (category) => (category.isActive ? <Badge tone="success">Active</Badge> : <Badge tone="neutral">Archived</Badge>),
    },
    {
      header: 'Actions',
      hideHeader: true,
      className: 'text-right',
      cell: (category) =>
        canEdit && (
          <div className="flex justify-end gap-1">
            <Button size="sm" variant="ghost" onClick={() => setForm({ open: true, category })}>
              Edit
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() =>
                setArchiveTarget({
                  name: category.name,
                  isActive: category.isActive,
                  run: () => catalogSettingsService.setCategoryActive(category.id, !category.isActive),
                })
              }
            >
              {category.isActive ? 'Archive' : 'Restore'}
            </Button>
          </div>
        ),
    },
  ]

  return (
    <SectionCard
      flush
      title="Categories & Brands"
      description={`${categories.length} categories • ${brands.length} brands`}
      action={
        canEdit && (
          <Button
            size="sm"
            leftIcon={<Plus className="size-3.5" aria-hidden="true" />}
            onClick={() => setForm({ open: true, category: null })}
          >
            Add Category
          </Button>
        )
      }
    >
      <DataTable
        caption="Product categories"
        columns={columns}
        rows={categories}
        getRowId={(category) => category.id}
        emptyState={<EmptyState icon={FolderTree} title="No categories yet" message="Add categories to group your products." />}
      />
      <CategoryFormModal
        open={form.open}
        category={form.category}
        brands={brands}
        onClose={() => setForm({ open: false, category: null })}
        onSaved={onChanged}
      />
      <ArchiveDialog target={archiveTarget} onClose={() => setArchiveTarget(null)} onDone={onChanged} />
    </SectionCard>
  )
}
