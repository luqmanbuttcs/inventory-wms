import { Link } from 'react-router'
import { FlaskConical, ShieldCheck } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { useEnvironment } from '@/hooks/useEnvironment'
import { PATHS } from '@/routes/paths'

/**
 * Shows which environment is active ("Sandbox" in orange, "Production" in blue)
 * with an optional "Switch" link back to the environment selection screen.
 */
export function EnvironmentBadge({ showSwitch = true }: { showSwitch?: boolean }) {
  const { environment } = useEnvironment()
  if (!environment) return null

  const isSandbox = environment.id === 'sandbox'
  const Icon = isSandbox ? FlaskConical : ShieldCheck

  return (
    <div className="flex items-center gap-2">
      <span role="status">
        <Badge tone={isSandbox ? 'sandbox' : 'primary'} icon={<Icon className="size-3.5" aria-hidden="true" />}>
          <span className="hidden sm:inline">{environment.label} Environment</span>
          <span className="sm:hidden">{environment.label}</span>
        </Badge>
      </span>
      {showSwitch && (
        <Link to={PATHS.environment} className="text-label-md text-on-surface-variant hover:text-primary hover:underline">
          Switch
        </Link>
      )}
    </div>
  )
}

/** Thin orange strip across the top of every page while in Sandbox. */
export function SandboxStrip() {
  const { environment } = useEnvironment()
  if (environment?.id !== 'sandbox') return null

  return (
    <div className="bg-safety-orange px-4 py-1 text-center text-label-sm text-white">
      SANDBOX: demo data only. Nothing here affects live operations.
    </div>
  )
}
