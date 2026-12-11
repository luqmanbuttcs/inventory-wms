import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

/**
 * A card with a heading row (title, optional description and action on the right)
 * and content underneath. Pass `flush` when the content (like a table) should touch the edges.
 */
interface SectionCardProps {
  title: string
  description?: ReactNode
  action?: ReactNode
  children: ReactNode
  flush?: boolean
  className?: string
}

export function SectionCard({ title, description, action, children, flush = false, className }: SectionCardProps) {
  return (
    <section className={cn('flex flex-col rounded-lg border border-outline-variant bg-surface shadow-card', className)}>
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-outline-variant px-5 py-4">
        <div className="flex flex-col gap-0.5">
          <h2 className="font-display text-title-lg text-on-surface">{title}</h2>
          {description && <p className="text-body-sm text-on-surface-variant">{description}</p>}
        </div>
        {action}
      </header>
      <div className={cn('flex-1', !flush && 'p-5')}>{children}</div>
    </section>
  )
}
