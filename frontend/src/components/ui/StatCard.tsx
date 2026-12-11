import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Card } from './Card'

/** A headline number with a label, e.g. "Total Companies 14". */
interface StatCardProps {
  label: string
  value: ReactNode
  /** Small line under the value, e.g. "+3 in the last 30 days". */
  hint?: ReactNode
  icon?: LucideIcon
}

export function StatCard({ label, value, hint, icon: Icon }: StatCardProps) {
  return (
    <Card padding="md" className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-label-md text-on-surface-variant">{label}</span>
        {Icon && <Icon className="size-4 text-on-surface-variant" aria-hidden="true" />}
      </div>
      <span className="font-display text-headline-md text-on-surface">{value}</span>
      {hint && <span className="text-body-sm text-on-surface-variant">{hint}</span>}
    </Card>
  )
}
