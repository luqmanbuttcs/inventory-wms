import { useWorkspace } from '@/hooks/useWorkspace'

/** Company logo (or initials) and name at the start of the company top bar. */
export function CompanyBadge() {
  const { workspace } = useWorkspace()
  if (!workspace) return <span className="hidden h-9 w-40 animate-pulse rounded-md bg-surface-low 2xl:block" aria-hidden="true" />
  const { company } = workspace
  return (
    <div className="hidden min-w-0 items-center gap-2 2xl:flex">
      <span className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-md border border-outline-variant bg-surface-container text-label-md text-primary">
        {company.logoDataUrl ? <img src={company.logoDataUrl} alt="" className="size-full object-contain" /> : company.initials}
      </span>
      <span className="max-w-44 truncate text-label-lg text-on-surface" title={company.name}>
        {company.name}
      </span>
    </div>
  )
}
