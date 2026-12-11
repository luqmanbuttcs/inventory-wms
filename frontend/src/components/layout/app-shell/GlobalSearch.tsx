import { useCallback, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { Search, type LucideIcon } from 'lucide-react'
import { TextInput } from '@/components/form/TextInput'
import { useAsync } from '@/hooks/useAsync'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { useDismiss } from '@/hooks/useDismiss'
import type { SearchResult } from '@/types/common'

/**
 * Top-bar search. Each portal passes its own search function and an icon per result kind:
 *
 *   <GlobalSearch search={searchService.search} icons={{ company: Building2 }} label="Search companies" />
 */
interface GlobalSearchProps {
  search: (term: string) => Promise<SearchResult[]>
  icons: Record<string, LucideIcon>
  /** Read by screen readers. */
  label: string
  placeholder: string
}

export function GlobalSearch({ search, icons, label, placeholder }: GlobalSearchProps) {
  const navigate = useNavigate()
  const [term, setTerm] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const boxRef = useRef<HTMLDivElement>(null)
  const close = useCallback(() => setIsOpen(false), [])
  useDismiss(boxRef, isOpen, close)

  const debouncedTerm = useDebouncedValue(term.trim(), 250)
  const loadResults = useCallback(
    () => (debouncedTerm.length >= 2 ? search(debouncedTerm) : Promise.resolve<SearchResult[]>([])),
    [debouncedTerm, search],
  )
  const { data: results = [], isLoading } = useAsync(loadResults)

  function openResult(result: SearchResult) {
    setIsOpen(false)
    setTerm('')
    navigate(result.link)
  }

  const showPanel = isOpen && debouncedTerm.length >= 2

  return (
    <div ref={boxRef} className="relative w-full max-w-md">
      <TextInput
        type="search"
        role="combobox"
        aria-expanded={showPanel}
        aria-controls="global-search-results"
        aria-label={label}
        placeholder={placeholder}
        leftIcon={Search}
        value={term}
        onChange={(event) => {
          setTerm(event.target.value)
          setIsOpen(true)
        }}
        onFocus={() => setIsOpen(true)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && results[0]) openResult(results[0])
        }}
      />
      {showPanel && (
        <ul
          id="global-search-results"
          role="listbox"
          className="absolute z-30 mt-2 max-h-96 w-full overflow-y-auto rounded-lg border border-outline-variant bg-surface py-1 shadow-lg"
        >
          {!isLoading && results.length === 0 && (
            <li className="px-4 py-3 text-body-sm text-on-surface-variant">No matches for "{debouncedTerm}".</li>
          )}
          {results.map((result) => {
            const Icon = icons[result.kind] ?? Search
            return (
              <li key={`${result.kind}-${result.id}`} role="option" aria-selected="false">
                <button
                  type="button"
                  onClick={() => openResult(result)}
                  className="flex w-full items-center gap-3 px-4 py-2 text-left hover:bg-surface-low"
                >
                  <Icon className="size-4 shrink-0 text-on-surface-variant" aria-hidden="true" />
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-label-lg text-on-surface">{result.title}</span>
                    <span className="truncate text-body-sm text-on-surface-variant">{result.subtitle}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
