import { useRef, type KeyboardEvent } from 'react'
import { cn } from '@/utils/cn'

/**
 * A row of tabs. The parent keeps which tab is active (so it can also be saved in the URL).
 * Left/Right arrow keys move between tabs, as screen-reader users expect.
 *
 * The matching content should be wrapped in:
 *   <div role="tabpanel" id={`${idPrefix}-panel-${tab.id}`} aria-labelledby={`${idPrefix}-tab-${tab.id}`}>
 */
export interface TabItem {
  id: string
  label: string
  /** Optional number shown after the label, e.g. Users (18). */
  count?: number
}

interface TabsProps {
  tabs: TabItem[]
  activeId: string
  onChange: (id: string) => void
  idPrefix: string
  label: string
}

export function Tabs({ tabs, activeId, onChange, idPrefix, label }: TabsProps) {
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([])

  function handleKeyDown(event: KeyboardEvent, index: number) {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
    const step = event.key === 'ArrowRight' ? 1 : -1
    const nextIndex = (index + step + tabs.length) % tabs.length
    onChange(tabs[nextIndex].id)
    buttonRefs.current[nextIndex]?.focus()
  }

  return (
    <div role="tablist" aria-label={label} className="flex gap-1 overflow-x-auto border-b border-outline-variant">
      {tabs.map((tab, index) => {
        const isActive = tab.id === activeId
        return (
          <button
            key={tab.id}
            ref={(element) => {
              buttonRefs.current[index] = element
            }}
            type="button"
            role="tab"
            id={`${idPrefix}-tab-${tab.id}`}
            aria-selected={isActive}
            aria-controls={`${idPrefix}-panel-${tab.id}`}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={cn(
              '-mb-px border-b-2 px-4 py-3 text-label-lg whitespace-nowrap transition-colors',
              isActive
                ? 'border-primary text-primary'
                : 'border-transparent text-on-surface-variant hover:border-outline-variant hover:text-on-surface',
            )}
          >
            {tab.label}
            {tab.count !== undefined && <span className="ml-1 text-on-surface-variant">({tab.count})</span>}
          </button>
        )
      })}
    </div>
  )
}
