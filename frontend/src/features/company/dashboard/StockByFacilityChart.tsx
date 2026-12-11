import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import type { WarehouseComparisonRow } from '@/types/workspace'
import { cn } from '@/utils/cn'
import { formatCurrency } from '@/utils/format'

/**
 * Horizontal bar list: stock value per facility (one series, one colour).
 * Each row shows its value and share as text, so nothing depends on reading the bar length.
 * The selected facility is marked with a "Selected" tag and bold text, not a different colour.
 * Small facilities beyond the first MAX_BARS are combined into "Others".
 */
const MAX_BARS = 7

interface StockByFacilityChartProps {
  rows: WarehouseComparisonRow[]
  selectedFacilityId: string
}

export function StockByFacilityChart({ rows, selectedFacilityId }: StockByFacilityChartProps) {
  const [showTable, setShowTable] = useState(false)
  const total = rows.reduce((sum, row) => sum + row.stockValue, 0)

  const sorted = [...rows].sort((a, b) => b.stockValue - a.stockValue)
  const visible = sorted.slice(0, MAX_BARS)
  const rest = sorted.slice(MAX_BARS)
  const bars = rest.length
    ? [
        ...visible,
        { id: 'others', code: '', name: `Others (${rest.length})`, stockValue: rest.reduce((sum, row) => sum + row.stockValue, 0) },
      ]
    : visible
  const largest = Math.max(...bars.map((bar) => bar.stockValue), 1)

  if (total === 0) return <p className="py-6 text-center text-body-sm text-on-surface-variant">No stock recorded yet.</p>

  return (
    <div className="flex flex-col gap-3">
      {showTable ? (
        <table className="w-full text-left text-body-sm">
          <caption className="sr-only">Stock value by facility</caption>
          <thead>
            <tr className="border-b border-outline-variant text-label-md text-on-surface-variant">
              <th scope="col" className="py-2">
                Facility
              </th>
              <th scope="col" className="py-2 text-right">
                Stock value
              </th>
              <th scope="col" className="py-2 text-right">
                Share
              </th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((row) => (
              <tr key={row.id} className="border-b border-outline-variant last:border-b-0">
                <td className="py-2">
                  {row.code} • {row.name}
                </td>
                <td className="py-2 text-right font-mono">{formatCurrency(row.stockValue)}</td>
                <td className="py-2 text-right">{((row.stockValue / total) * 100).toFixed(1)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <ul className="flex flex-col gap-3" aria-label="Stock value by facility">
          {bars.map((bar) => {
            const isSelected = bar.id === selectedFacilityId
            const share = (bar.stockValue / total) * 100
            return (
              <li key={bar.id} className="flex flex-col gap-1">
                <div className="flex items-baseline justify-between gap-3 text-body-sm">
                  <span className={cn('truncate text-on-surface', isSelected && 'font-semibold')}>
                    {bar.code ? `${bar.code} • ${bar.name}` : bar.name}
                    {isSelected && <span className="ml-2 rounded-full bg-surface-container px-2 text-label-sm text-primary">Selected</span>}
                  </span>
                  <span className="shrink-0 text-on-surface-variant">
                    <span className="font-mono text-on-surface">{formatCurrency(bar.stockValue)}</span> ({share.toFixed(0)}%)
                  </span>
                </div>
                {/* The bar itself is decoration: the numbers above carry the meaning. */}
                <div className="h-2 rounded-full bg-surface-low" aria-hidden="true">
                  <div className="h-2 rounded-full bg-primary" style={{ width: `${Math.max((bar.stockValue / largest) * 100, 1)}%` }} />
                </div>
              </li>
            )
          })}
        </ul>
      )}
      <Button size="sm" variant="ghost" className="self-start" onClick={() => setShowTable((value) => !value)}>
        {showTable ? 'Show as bars' : 'Show as table'}
      </Button>
    </div>
  )
}
