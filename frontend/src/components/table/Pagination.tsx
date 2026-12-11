import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/utils/cn'

/**
 * "Showing 11–20 of 42" plus Previous / page numbers / Next.
 * Shows at most 5 page numbers around the current page.
 */
interface PaginationProps {
  page: number
  pageSize: number
  total: number
  onPageChange: (page: number) => void
  /** e.g. "companies" -> "Showing 1–10 of 14 companies" */
  itemLabel?: string
}

export function Pagination({ page, pageSize, total, onPageChange, itemLabel = 'results' }: PaginationProps) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const first = total === 0 ? 0 : (page - 1) * pageSize + 1
  const last = Math.min(page * pageSize, total)

  // A window of up to 5 page numbers, kept inside 1..pageCount.
  const windowStart = Math.max(1, Math.min(page - 2, pageCount - 4))
  const pages = Array.from({ length: Math.min(5, pageCount) }, (_, index) => windowStart + index)

  const buttonClass =
    'inline-flex min-w-9 items-center justify-center gap-1 rounded-md border border-outline-variant px-2 py-1.5 text-label-md disabled:cursor-not-allowed disabled:opacity-50'

  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-3 border-t border-outline-variant px-4 py-3">
      <p className="text-body-sm text-on-surface-variant">
        Showing {first}–{last} of {total} {itemLabel}
      </p>
      <div className="flex items-center gap-1">
        <button type="button" className={cn(buttonClass, 'hover:bg-surface-low')} disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
          <ChevronLeft className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">Previous</span>
        </button>
        {pages.map((number) => (
          <button
            key={number}
            type="button"
            aria-current={number === page ? 'page' : undefined}
            onClick={() => onPageChange(number)}
            className={cn(buttonClass, number === page ? 'border-primary bg-primary text-on-primary' : 'hover:bg-surface-low')}
          >
            {number}
          </button>
        ))}
        <button
          type="button"
          className={cn(buttonClass, 'hover:bg-surface-low')}
          disabled={page >= pageCount}
          onClick={() => onPageChange(page + 1)}
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="size-4" aria-hidden="true" />
        </button>
      </div>
    </nav>
  )
}
