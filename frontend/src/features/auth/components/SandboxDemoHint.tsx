import { FlaskConical } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { useEnvironment } from '@/hooks/useEnvironment'

/**
 * In Sandbox only: shows that demo credentials exist and fills them in on click.
 * Never shown in Production.
 */
export function SandboxDemoHint({ onUseDemo }: { onUseDemo: () => void }) {
  const { environment } = useEnvironment()
  if (environment?.id !== 'sandbox') return null

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-secondary/20 bg-secondary-container p-3">
      <span className="flex items-center gap-2 text-body-sm text-on-secondary-container">
        <FlaskConical className="size-4 shrink-0" aria-hidden="true" />
        Sandbox demo account available
      </span>
      <Button variant="secondary" size="sm" onClick={onUseDemo}>
        Use demo login
      </Button>
    </div>
  )
}
