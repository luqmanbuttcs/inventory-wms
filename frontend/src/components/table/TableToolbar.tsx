import type { ReactNode } from 'react'
import { Search, X } from 'lucide-react'
import { TextInput } from '@/components/form/TextInput'

/**
 * The row above a table: a search box on the left and filter drop-downs on the right.
 *
 *   <TableToolbar search={search} onSearchChange={setSearch} searchPlaceholder="Search companies...">
 *     <SelectInput aria-label="Filter by status" ... />
 *   </TableToolbar>
 */
interface TableToolbarProps {
  search: string
  onSearchChange: (value: string) => void
  searchPlaceholder: string
  /** Filter controls. */
  children?: ReactNode
}

export function TableToolbar({ search, onSearchChange, searchPlaceholder, children }: TableToolbarProps) {
  return (
    <div className="flex flex-col gap-3 border-b border-outline-variant p-4 lg:flex-row lg:items-center">
      <div className="w-full lg:max-w-sm">
        <TextInput
          type="search"
          aria-label={searchPlaceholder}
          placeholder={searchPlaceholder}
          leftIcon={Search}
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          rightSlot={
            search ? (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => onSearchChange('')}
                className="rounded p-1 text-on-surface-variant hover:bg-surface-low"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            ) : undefined
          }
        />
      </div>
      {children && <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap lg:ml-auto">{children}</div>}
    </div>
  )
}
