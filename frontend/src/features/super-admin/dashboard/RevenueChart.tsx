import { useState } from 'react'
import type { MonthlyRevenue } from '@/types/platform'
import { cn } from '@/utils/cn'
import { formatCompact, formatCurrency } from '@/utils/format'

/**
 * Monthly revenue bar chart, built with plain HTML (no chart library needed).
 *
 * - One series, one colour (primary). Bars have rounded tops and a small gap.
 * - Hover or keyboard-focus a bar to see its exact value.
 * - "Show as table" gives the same numbers as a table (accessibility).
 */
interface RevenueChartProps {
  data: MonthlyRevenue[]
}

/** Round the top of the scale up to a tidy number, e.g. 183,000 -> 200,000. */
function niceMax(value: number): number {
  if (value <= 0) return 1
  const magnitude = 10 ** Math.floor(Math.log10(value))
  const steps = [1, 2, 2.5, 5, 10]
  const step = steps.find((candidate) => candidate * magnitude >= value) ?? 10
  return step * magnitude
}

export function RevenueChart({ data }: RevenueChartProps) {
  const [showTable, setShowTable] = useState(false)
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  const max = niceMax(Math.max(...data.map((item) => item.revenue)))
  const gridLines = [1, 0.75, 0.5, 0.25, 0]
  const lastIndex = data.length - 1

  return (
    <div className="flex flex-col gap-3">
      <div className="flex justify-end">
        <button type="button" onClick={() => setShowTable((value) => !value)} className="text-label-md text-primary hover:underline">
          {showTable ? 'Show as chart' : 'Show as table'}
        </button>
      </div>

      {showTable ? (
        <table className="w-full text-left text-body-md">
          <caption className="sr-only">Net revenue by month</caption>
          <thead>
            <tr className="border-b border-outline-variant text-label-md text-on-surface-variant">
              <th scope="col" className="py-2">Month</th>
              <th scope="col" className="py-2 text-right">Net revenue</th>
            </tr>
          </thead>
          <tbody>
            {data.map((item) => (
              <tr key={item.month} className="border-b border-outline-variant last:border-b-0">
                <td className="py-2">{item.label}</td>
                <td className="py-2 text-right font-mono text-mono-md">{formatCurrency(item.revenue)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="flex gap-3" role="group" aria-label="Net revenue by month, bar chart">
          {/* Y-axis labels */}
          <div className="flex h-56 flex-col justify-between text-right text-label-sm text-on-surface-variant" aria-hidden="true">
            {gridLines.map((line) => (
              <span key={line} className="-translate-y-1/2 leading-none first:translate-y-0 last:translate-y-0">
                {formatCompact(max * line)}
              </span>
            ))}
          </div>

          <div className="flex flex-1 flex-col gap-2">
            {/* Plot area with light grid lines behind the bars */}
            <div className="relative h-56">
              {gridLines.map((line) => (
                <div
                  key={line}
                  className={cn('absolute inset-x-0 border-t', line === 0 ? 'border-outline' : 'border-outline-variant/60')}
                  style={{ bottom: `${line * 100}%` }}
                  aria-hidden="true"
                />
              ))}
              <div className="absolute inset-0 flex items-end gap-[2px] px-1">
                {data.map((item, index) => {
                  const heightPercent = (item.revenue / max) * 100
                  const isActive = activeIndex === index
                  return (
                    <div key={item.month} className="relative flex h-full flex-1 items-end justify-center">
                      {/* Selective direct label: only the latest month shows its value. */}
                      {index === lastIndex && !isActive && item.revenue > 0 && (
                        <span
                          className="absolute text-label-sm whitespace-nowrap text-on-surface"
                          style={{ bottom: `calc(${heightPercent}% + 4px)` }}
                        >
                          {formatCompact(item.revenue)}
                        </span>
                      )}
                      {/* The hit area is the full column, bigger than the bar itself. */}
                      <button
                        type="button"
                        aria-label={`${item.label}: ${formatCurrency(item.revenue)}`}
                        onMouseEnter={() => setActiveIndex(index)}
                        onMouseLeave={() => setActiveIndex(null)}
                        onFocus={() => setActiveIndex(index)}
                        onBlur={() => setActiveIndex(null)}
                        className="group absolute inset-0 flex items-end justify-center focus-visible:outline-none"
                      >
                        <span
                          className={cn(
                            'block w-full max-w-10 rounded-t-[4px] bg-primary transition-colors',
                            isActive ? 'bg-primary-container' : 'group-focus-visible:ring-2 group-focus-visible:ring-primary/40',
                          )}
                          style={{ height: `${heightPercent}%` }}
                        />
                      </button>
                      {isActive && (
                        <div
                          role="tooltip"
                          className="pointer-events-none absolute z-10 rounded-md border border-outline-variant bg-surface px-3 py-2 whitespace-nowrap shadow-lg"
                          style={{ bottom: `calc(${heightPercent}% + 8px)` }}
                        >
                          <p className="text-label-sm text-on-surface-variant">{item.label}</p>
                          <p className="font-mono text-mono-md text-on-surface">{formatCurrency(item.revenue)}</p>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
            {/* X-axis labels */}
            <div className="flex gap-[2px] px-1 text-label-sm text-on-surface-variant" aria-hidden="true">
              {data.map((item) => (
                <span key={item.month} className="flex-1 truncate text-center">
                  {item.label.split(' ')[0]}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
