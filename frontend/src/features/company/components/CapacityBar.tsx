import { cn } from '@/utils/cn'

/**
 * "78.4%" with a small bar. Above 85% the text turns to the warning colour
 * and says "nearly full", so the warning isn't shown by colour alone.
 */
export function CapacityBar({ percent }: { percent: number | null }) {
  if (percent === null) return <span className="text-body-sm text-on-surface-variant">No bins</span>
  const isHigh = percent >= 85
  return (
    <div className="flex min-w-32 items-center gap-2">
      <div className="h-1.5 flex-1 rounded-full bg-surface-low" aria-hidden="true">
        <div className={cn('h-1.5 rounded-full', isHigh ? 'bg-warning' : 'bg-primary')} style={{ width: `${Math.min(percent, 100)}%` }} />
      </div>
      <span className={cn('text-body-sm whitespace-nowrap', isHigh ? 'text-on-warning-container' : 'text-on-surface')}>
        {percent.toFixed(1)}%{isHigh && <span className="sr-only"> (nearly full)</span>}
      </span>
    </div>
  )
}
