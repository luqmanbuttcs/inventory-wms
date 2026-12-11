import type { ReactNode } from 'react'

/** Label/value pairs in a responsive two-column grid (a <dl> for screen readers). */
export function DetailList({ items }: { items: Array<{ label: string; value: ReactNode }> }) {
  return (
    <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
      {items.map((item) => (
        <div key={item.label} className="flex flex-col gap-0.5">
          <dt className="text-label-md text-on-surface-variant">{item.label}</dt>
          <dd className="text-body-md break-words text-on-surface">{item.value}</dd>
        </div>
      ))}
    </dl>
  )
}
