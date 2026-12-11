import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

/**
 * A simple, reusable table. Each column says what header to show and how to
 * draw its cell for one row:
 *
 *   const columns: Column<CompanyRow>[] = [
 *     { header: 'Company', cell: (company) => company.name },
 *     { header: 'City', cell: (company) => company.city },
 *   ]
 *   <DataTable columns={columns} rows={companies} getRowId={(c) => c.id} emptyState={<EmptyState ... />} />
 */
export interface Column<T> {
  header: string
  cell: (row: T) => ReactNode
  /** Extra classes for the cells of this column (e.g. 'text-right'). */
  className?: string
  /** Hide the header text visually (still read by screen readers), e.g. for an actions column. */
  hideHeader?: boolean
}

interface DataTableProps<T> {
  columns: Column<T>[]
  rows: T[]
  getRowId: (row: T) => string
  /** Describes the table for screen readers. */
  caption: string
  /** True while (re)loading: rows fade a little so the user sees something is happening. */
  isLoading?: boolean
  emptyState: ReactNode
  /** Makes rows clickable (also with Enter), e.g. to open a details drawer. */
  onRowClick?: (row: T) => void
  /** Highlights one row, e.g. the one open in a drawer. */
  selectedRowId?: string
}

export function DataTable<T>({
  columns,
  rows,
  getRowId,
  caption,
  isLoading = false,
  emptyState,
  onRowClick,
  selectedRowId,
}: DataTableProps<T>) {
  if (!isLoading && rows.length === 0) return <>{emptyState}</>

  return (
    <div className="overflow-x-auto" aria-busy={isLoading}>
      <table className={cn('w-full border-collapse text-left transition-opacity', isLoading && 'opacity-60')}>
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-outline-variant bg-surface-low">
            {columns.map((column) => (
              <th
                key={column.header}
                scope="col"
                className={cn('px-4 py-3 text-label-md whitespace-nowrap text-on-surface-variant', column.className)}
              >
                <span className={cn(column.hideHeader && 'sr-only')}>{column.header}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const id = getRowId(row)
            return (
              <tr
                key={id}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                onKeyDown={
                  onRowClick
                    ? (event) => {
                        if (event.key === 'Enter' && event.target === event.currentTarget) onRowClick(row)
                      }
                    : undefined
                }
                tabIndex={onRowClick ? 0 : undefined}
                aria-selected={onRowClick ? selectedRowId === id : undefined}
                className={cn(
                  'border-b border-outline-variant last:border-b-0',
                  onRowClick && 'cursor-pointer hover:bg-surface-low focus-visible:bg-surface-container focus-visible:outline-none',
                  selectedRowId === id && 'bg-surface-container',
                )}
              >
                {columns.map((column) => (
                  <td key={column.header} className={cn('px-4 py-3 align-middle text-body-md text-on-surface', column.className)}>
                    {column.cell(row)}
                  </td>
                ))}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
